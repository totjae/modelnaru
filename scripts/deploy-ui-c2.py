#!/usr/bin/env python3
"""One-off approved UI-C2 Web-only deployment; preserve API, DB and settings."""
import argparse
import importlib.util
import json
from pathlib import Path
import re
import subprocess

spec = importlib.util.spec_from_file_location('ui_deploy', Path(__file__).with_name('deploy-ui.py'))
d = importlib.util.module_from_spec(spec)
spec.loader.exec_module(d)
d.BASE = '1a97c3553e21cdc8219907e7b3af5ecd194ba93f'
d.WORK = d.ROOT / 'tmp/ui-c2-deploy-20261128'
d.STATE = d.WORK / 'state.json'
d.BUILDER = 'modelnaru-ui-c2-builder-20261128'
d.WORK.mkdir(mode=0o700, parents=True, exist_ok=True)
ROLLBACK = 'modelnaru-ui-c2-rollback-web:20261128'


def container(service):
    return d.run(['docker', 'inspect', '--format', '{{.Id}}', 'modelnaru-git-' + service + '-1'])


def assert_unchanged(state, all_tables=True):
    activity = state.get('observedConcurrentActivity') if not all_tables else None
    if activity:
        verify_concurrent_activity(activity)
        # Keep strict whole-table hashes for the other protected tables.
        state = {**state, 'original': {**state['original'], 'columns': {
            key: value for key, value in state['original']['columns'].items()
            if key not in ('conversations', 'conversation_branches', 'messages')
        }}}
    d.assert_original(state, all_tables=all_tables)
    assert container('api') == state['apiContainer'], 'API container changed'
    assert d.backup.inventory()['migrations'] == state['migrationsBefore'], 'Migrations changed'


def verify_concurrent_activity(activity):
    """Check original rows against restored backup; allow only observed live chat."""
    evidence = json.loads((d.WORK / 'preservation-diagnosis.json').read_text())
    conversation = activity['conversationId']
    assert re.fullmatch('[0-9a-f-]{36}', conversation)
    created = evidence['backupCreatedAt']
    assert re.fullmatch('[0-9T:+.Z-]+', created)
    summary = {}
    for table in ('conversations', 'conversation_branches', 'messages'):
        before = evidence[table]['originalColumns']
        query = "SELECT coalesce(json_agg(x),'[]'::json) FROM (SELECT id::text, (SELECT json_object_agg(key,md5(value::text)) FROM jsonb_each(to_jsonb(t))) AS columns FROM " + table + ' t) x'
        after = {r['id']: r['columns'] for r in json.loads(d.backup.sql(query))}
        assert before.keys() <= after.keys(), 'Original rows removed: ' + table
        for key, columns in before.items():
            allowed = {'updated_at', 'active_branch_id', 'settings_revision'} if table == 'conversations' and key == conversation else set()
            assert columns.keys() == after[key].keys()
            assert all(value == after[key][col] for col, value in columns.items() if col not in allowed), 'Original row modified: ' + table
        added = after.keys() - before.keys()
        if table == 'conversations':
            assert not added, 'Unreviewed new conversation'
            assert int(d.backup.sql("SELECT count(*) FROM conversations c JOIN conversation_branches b ON b.id=c.active_branch_id AND b.conversation_id=c.id WHERE c.id='" + conversation + "' AND c.updated_at>'" + created + "'::timestamptz")) == 1
        elif added:
            assert all(re.fullmatch('[0-9a-f-]{36}', key) for key in added)
            ids = ','.join("'" + key + "'" for key in added)
            count = int(d.backup.sql('SELECT count(*) FROM ' + table + ' WHERE id IN (' + ids + ") AND conversation_id='" + conversation + "' AND created_at>'" + created + "'::timestamptz"))
            assert count == len(added), 'Unreviewed added rows: ' + table
        summary[table] = {'originalRowsPreserved': len(before), 'newLiveRows': len(added)}
    (d.WORK / 'concurrent-activity-verification.json').write_text(json.dumps(summary, indent=2))


def build(release):
    assert not d.STATE.exists(), 'Inspect previous state before resuming'
    assert d.run(['git', 'rev-parse', 'HEAD']) == d.BASE
    assert not d.run(['git', 'status', '--porcelain', '--untracked-files=no'])
    assert d.healthy()
    d.run(['git', 'fetch', str(d.SOURCE.parent / 'release.bundle'), release])
    d.run(['git', 'merge-base', '--is-ancestor', d.BASE, release])
    changed = set(d.run(['git', 'diff', '--name-only', d.BASE, release, '--',
                        'apps/web/app', 'apps/api', 'packages', 'tools', 'Dockerfile',
                        'compose.yaml', 'deploy', 'package.json', 'pnpm-lock.yaml',
                        'pnpm-workspace.yaml']).splitlines())
    assert changed == {
        'apps/web/app/chat-comparison.tsx',
        'apps/web/app/chat-model-picker.tsx',
        'apps/web/app/chat-reasoning-control.tsx',
        'apps/web/app/chat-template-picker.tsx',
        'apps/web/app/composer-tools.tsx',
        'apps/web/app/styles.css',
    }, 'Unexpected product change scope'
    state = {'base': d.BASE, 'release': release, 'built': False,
             'postgresContainer': container('postgres'), 'apiContainer': container('api'),
             'protectedBefore': d.protected_files(),
             'migrationsBefore': d.backup.inventory()['migrations'],
             'webImage': d.run(['docker', 'inspect', '--format', '{{.Image}}', 'modelnaru-git-web-1'])}
    assert len(state['migrationsBefore']) == 28
    d.run(['docker', 'tag', state['webImage'], ROLLBACK])
    d.save(state)
    d.run(['docker', 'buildx', 'create', '--name', d.BUILDER, '--driver', 'docker-container',
           '--driver-opt', 'memory=3g,cpu-period=100000,cpu-quota=150000'])
    try:
        d.announce('Building Linux Web image; production remains running')
        with (d.WORK / 'build-web.log').open('w') as log:
            result = subprocess.run(['docker', 'buildx', 'build', '--builder', d.BUILDER,
                                     '--target', 'web', '--tag', 'modelnaru-ui-c2-web:' + release[:12],
                                     '--load', str(d.SOURCE)], stdout=log, stderr=subprocess.STDOUT, timeout=3600)
        assert result.returncode == 0, 'Build failed; inspect private build-web.log'
        assert d.healthy() and state['protectedBefore'] == d.protected_files()
        state['built'] = True
        d.save(state)
    finally:
        d.run(['docker', 'buildx', 'rm', d.BUILDER])
    d.announce('Web image built; production healthy and protected files unchanged')


def deploy(release):
    state = json.loads(d.STATE.read_text())
    assert state['release'] == release and state['built'] and not state.get('deployed')
    assert d.run(['git', 'rev-parse', 'HEAD']) == d.BASE
    assert not d.run(['git', 'status', '--porcelain', '--untracked-files=no'])
    assert state['protectedBefore'] == d.protected_files()
    assert d.healthy()
    stopped = False
    with d.b.maintenance_lock(d.ROOT):
        try:
            assert int(d.backup.sql(d.b.ACTIVE_SQL)) == 0, 'Active work; wait for idle'
            for service in d.b.APPS:
                stopped = True
                d.backup.compose('stop', service)
            assert int(d.backup.sql(d.b.ACTIVE_SQL)) == 0
            state['original'] = d.snapshot()
            d.save(state)
            d.b.private_directory(d.backup.backups)
            keep = max(7, sum(bool(d.b.SET_NAME.fullmatch(p.name)) for p in d.backup.backups.iterdir()) + 1)
            d.announce('Apps quiesced; creating and verifying private backup')
            state['backup'] = d.backup.create(keep)
            d.backup.selected(state['backup'])
            d.save(state)
            state['restore'] = d.backup.restore_check(state['backup'])
            assert_unchanged(state)
            d.save(state)
            d.announce('Isolated restore and original data checks passed; switching Web only')
            d.run(['git', 'merge', '--ff-only', release])
            assert d.run(['git', 'rev-parse', 'HEAD']) == release
            d.run(['docker', 'tag', 'modelnaru-ui-c2-web:' + release[:12], 'modelnaru-git-web'])
            d.backup.compose('up', '-d', '--no-deps', '--no-build', '--wait', 'web')
            assert_unchanged(state)
            state['allRowsPreservedAtSwitch'] = True
            d.backup.resume(['api', 'gateway'])
            assert d.healthy()
            d.backup.compose('exec', '-T', 'gateway', 'nginx', '-t')
            state['deployed'] = True
            d.save(state)
            d.announce('Web deployed; 4 services healthy; API/DB containers and original data preserved')
        except BaseException:
            if stopped:
                d.run(['docker', 'tag', state['webImage'], 'modelnaru-git-web'])
                d.backup.compose('up', '-d', '--no-deps', '--no-build', '--wait', 'web')
                d.backup.resume(['api', 'gateway'])
            state['requiresDiagnosis'] = True
            d.save(state)
            raise


def smoke(release):
    state = json.loads(d.STATE.read_text())
    assert state['release'] == release and state.get('deployed') and d.healthy()
    net = json.loads(d.run(['docker', 'network', 'inspect', 'modelnaru-git_frontend']))[0]
    address = net['IPAM']['Config'][0]['Gateway']
    source = (d.SOURCE / 'scripts/ui-deployment-smoke.mjs').read_text()
    output = d.run(d.backup.dc + ['run', '--rm', '--no-deps', '-T', '--name', 'modelnaru-ui-c2-smoke-20261128',
                  '-e', 'MODELNARU_SMOKE_TLS_HOST=' + address, '-v', str(d.WORK) + ':/audit',
                  '--entrypoint', 'node', 'api', '--input-type=module'], data=source, timeout=900)
    state['smoke'] = json.loads(output)
    assert state['smoke']['passed'] and state['smoke']['fixtureRemoved'] and state['smoke']['paidCalls'] == 0
    d.save(state)
    assert_unchanged(state, all_tables=False)
    assert d.healthy()
    d.save(state)
    d.announce(json.dumps({'smoke': state['smoke'], 'originalDataPreserved': True}))


def verify(release):
    state = json.loads(d.STATE.read_text())
    assert state['release'] == release and state.get('deployed') and d.healthy()
    assert state['smoke']['passed'] and state['smoke']['fixtureRemoved']
    evidence = json.loads((d.WORK / 'browser-result.json').read_text())
    assert evidence['passed'] and not evidence['errors'] and not evidence['external']
    actual_audit = json.loads((d.WORK / 'real-ui-design-audit.json').read_text())
    assert evidence['captures'] == 20 and len(actual_audit) == 20
    assert all(not item['issues'] for item in actual_audit)
    for name, count in [('r3', 59), ('comparison', 19)]:
        audit = json.loads((d.WORK / (name + '-design-audit.json')).read_text())
        result = json.loads((d.WORK / (name + '-result.json')).read_text())
        assert len(audit) == count and all(not item['issues'] for item in audit)
        assert not result['errors'] and not result['external']
        assert result['apiMode'] == 'loopback-fixture' and result['productionApiRequests'] == 0
    expected_http = [('/', 200), ('/admin/login', 200), ('/api/health/live', 200), ('/api/health/ready', 200),
                     ('/api/admin/provider-connections', 401), ('/api/conversations', 401)]
    external = json.loads((d.WORK / 'public-http.json').read_text())
    assert external['passed'] and external['origin'] == 'https://' + d.DOMAIN
    assert external['results'] == [{'path': path, 'status': status} for path, status in expected_http]
    for path, expected in expected_http:
        status = d.run(['curl', '-sS', '--max-time', '20', '--resolve', d.DOMAIN + ':443:127.0.0.1',
                        '-o', '/dev/null', '-w', '%{http_code}', 'https://' + d.DOMAIN + path])
        assert int(status) == expected, 'Unexpected local TLS HTTP status: ' + path
    assert_unchanged(state, all_tables=False)
    assert d.run(['docker', 'inspect', '--format', '{{.Image}}', 'modelnaru-git-web-1']) == d.run(
        ['docker', 'image', 'inspect', '--format', '{{.Id}}', 'modelnaru-ui-c2-web:' + release[:12]])
    state.update(verified=True, browser={'realUiCaptures': evidence['captures'], 'fixtureUiStates': 78,
                 'fixtureProductionApiRequests': 0}, publicHttpPassed=True, localTlsPassed=True)
    d.save(state)
    d.announce(json.dumps({'verified': True, 'backup': state['backup'], 'restore': state['restore'],
                          'browser': state['browser'], 'originalDataPreserved': True}))


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('mode', choices=['build', 'deploy', 'smoke', 'verify'])
    parser.add_argument('release')
    args = parser.parse_args()
    assert re.fullmatch('[0-9a-f]{40}', args.release)
    {'build': build, 'deploy': deploy, 'smoke': smoke, 'verify': verify}[args.mode](args.release)
