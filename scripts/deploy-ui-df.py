#!/usr/bin/env python3
"""One-off approved UI-DFD Web-only deployment; preserve DB, settings and data."""
import argparse
from datetime import datetime, timezone
import importlib.util
import json
from pathlib import Path
import re
import subprocess

spec = importlib.util.spec_from_file_location('ui_deploy', Path(__file__).with_name('deploy-ui.py'))
d = importlib.util.module_from_spec(spec)
spec.loader.exec_module(d)
d.BASE = '0f42ea808d32204e845fcaf38abc6842644d3bf5'
d.WORK = d.ROOT / 'tmp/ui-df-deploy-20261201'
d.STATE = d.WORK / 'state.json'
d.BUILDER = 'modelnaru-ui-df-builder-20261201'
d.WORK.mkdir(mode=0o700, parents=True, exist_ok=True)


def container(service):
    return d.run(['docker', 'inspect', '--format', '{{.Id}}', 'modelnaru-git-' + service + '-1'])


def assert_unchanged(state, all_tables=True):
    d.assert_original(state, all_tables=all_tables)
    assert container('api') == state['apiContainer'], 'API container changed'
    assert d.run(['docker', 'inspect', '--format', '{{.Image}}', 'modelnaru-git-api-1']) == state['apiImage'], 'API image changed'
    assert d.backup.inventory()['migrations'] == state['migrationsBefore'], 'Migrations changed'


def build(release):
    assert not d.STATE.exists(), 'Inspect previous state before resuming'
    assert d.run(['git', 'rev-parse', 'HEAD']) == d.BASE
    assert not d.run(['git', 'status', '--porcelain', '--untracked-files=no'])
    assert d.healthy()
    d.run(['git', 'fetch', str(d.SOURCE.parent / 'release.bundle'), release])
    d.run(['git', 'merge-base', '--is-ancestor', d.BASE, release])
    changed = set(d.run(['git', 'diff', '--name-only', d.BASE, release, '--',
                        'apps/web/app', 'apps/api/src', 'packages', 'tools', 'Dockerfile',
                        'compose.yaml', 'deploy', 'package.json', 'pnpm-lock.yaml',
                        'pnpm-workspace.yaml', 'apps/api/package.json', 'apps/web/package.json']).splitlines())
    assert changed == {
        'apps/web/app/styles.css', 'apps/web/app/chat-workspace.tsx',
        'apps/web/app/chat-workspace-menu.tsx', 'apps/web/app/chat-template-manager.tsx',
        'apps/web/app/custom-provider-form.tsx', 'apps/web/app/custom-model-form.tsx',
        'apps/web/app/provider-parameter-fields.tsx',
    }, 'Unexpected product change scope'
    state = {'base': d.BASE, 'release': release, 'built': False,
             'postgresContainer': container('postgres'), 'apiContainer': container('api'),
             'apiImage': d.run(['docker', 'inspect', '--format', '{{.Image}}', 'modelnaru-git-api-1']),
             'protectedBefore': d.protected_files(),
             'migrationsBefore': d.backup.inventory()['migrations'], 'images': {}}
    assert len(state['migrationsBefore']) == 28
    for service in ('web',):
        state['images'][service] = d.run(['docker', 'inspect', '--format', '{{.Image}}', 'modelnaru-git-' + service + '-1'])
        d.run(['docker', 'tag', state['images'][service], 'modelnaru-ui-df-rollback-' + service + ':20261201'])
    different = 0
    for migration in state['migrationsBefore']:
        original = (d.ROOT / 'packages/database/migrations' / migration['version']).read_bytes()
        target = d.SOURCE / 'packages/database/migrations' / migration['version']
        incoming = target.read_bytes()
        assert original.replace(b'\r\n', b'\n') == incoming.replace(b'\r\n', b'\n'), 'Migration content changed'
        if original != incoming:
            target.write_bytes(original)
            different += 1
    state['migrationLineEndingCompatibility'] = {'originalCount': 28, 'crlfDifferences': different, 'semanticMatch': True}
    d.save(state)
    d.run(['docker', 'buildx', 'create', '--name', d.BUILDER, '--driver', 'docker-container',
           '--driver-opt', 'memory=3g,cpu-period=100000,cpu-quota=150000'])
    try:
        for target in ('web',):
            d.announce('Building Linux ' + target + ' image; production remains running')
            with (d.WORK / ('build-' + target + '.log')).open('w') as log:
                result = subprocess.run(['docker', 'buildx', 'build', '--builder', d.BUILDER,
                                         '--target', target, '--tag', 'modelnaru-ui-df-' + target + ':' + release[:12],
                                         '--load', str(d.SOURCE)], stdout=log, stderr=subprocess.STDOUT, timeout=3600)
            assert result.returncode == 0, 'Build failed; inspect private build-' + target + '.log'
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
    state['verificationSince'] = datetime.now(timezone.utc).isoformat()
    d.save(state)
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
            for service in ('web',):
                d.run(['docker', 'tag', 'modelnaru-ui-df-' + service + ':' + release[:12], 'modelnaru-git-' + service])
            assert_unchanged(state)
            state['allRowsPreservedAtSwitch'] = True
            d.save(state)
            d.backup.compose('up', '-d', '--no-deps', '--no-build', '--wait', 'web')
            d.backup.resume(['api', 'gateway'])
            assert d.healthy()
            d.backup.compose('exec', '-T', 'gateway', 'nginx', '-t')
            state['deployed'] = True
            d.save(state)
            d.announce('Web deployed; 4 services healthy; API/DB containers and original data preserved')
        except BaseException:
            if stopped:
                for service, previous in state['images'].items():
                    d.run(['docker', 'tag', previous, 'modelnaru-git-' + service])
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
    source = (d.SOURCE / 'scripts/ui-c3-deployment-smoke.mjs').read_text()
    output = d.run(d.backup.dc + ['run', '--rm', '--no-deps', '-T', '--name', 'modelnaru-ui-df-smoke-20261201',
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
    assert evidence['captures'] == 70 and len(actual_audit) == 70
    assert all(not item['issues'] for item in actual_audit)
    counts = {'stage-1':16, 'stage-2-template':18, 'stage-2-provider':9,
              'stage-3':8, 'stage-4':64, 'stage-5':11, 'stage-6':11, 'stage-6-summary':8,
              'r3':92, 'comparison':20, 'n10':98}
    known_issues = []
    hover_issues = []
    for name, count in counts.items():
        audit = json.loads((d.WORK / (name + '-design-audit.json')).read_text())
        result = json.loads((d.WORK / (name + '-result.json')).read_text())
        assert len(audit) == count, name
        assert not result['errors'] and not result['external'], name
        assert result['apiMode'] == 'loopback-fixture' and result['productionApiRequests'] == 0
        assert result['webOrigin'] == 'https://' + d.DOMAIN
        if name.startswith('stage-'):
            assert result['passed']
        for item in audit:
            for issue in item['issues']:
                if name == 'stage-2-template':
                    assert item['theme'] == 'light'
                    assert issue['selector'] == 'span.account-status' and issue['rule'] == 'text-contrast'
                    assert issue['value']['ratio'] == 3.91
                    known_issues.append(issue)
                else:
                    assert name == 'n10' and item['theme'] == 'soft' and item['name'] == 'soft-320.png'
                    assert issue['selector'] == 'button.attachment-add-button' and issue['rule'] == 'text-contrast'
                    assert issue['value']['ratio'] == 4.48
                    hover_issues.append(issue)
    assert len(known_issues) == 4
    assert len(hover_issues) == 1
    # Record an existing hover defect, proven against the pre-deployment CSS.
    # Keep the contrast threshold and raw audit failures unchanged.
    diagnosis = json.loads((d.WORK / 'contrast-diagnosis-result.json').read_text())
    comparison = json.loads((d.WORK / 'contrast-diagnosis-audit.json').read_text())
    assert not diagnosis['errors'] and not diagnosis['external']
    measured = {item['name']: item for item in diagnosis['diagnostic']}
    for mode in ('normal', 'hover'):
        current, baseline = measured['deployed-' + mode], measured['baseline-' + mode]
        assert {k:v for k,v in current.items() if k != 'name'} == {k:v for k,v in baseline.items() if k != 'name'}
        frames = {item['name']:item['issues'] for item in comparison}
        assert frames['deployed-' + mode + '.png'] == frames['baseline-' + mode + '.png']
    assert frames['deployed-hover.png'] == hover_issues
    assert not frames['deployed-normal.png']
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
    for service in ('web',):
        assert d.run(['docker', 'inspect', '--format', '{{.Image}}', 'modelnaru-git-' + service + '-1']) == d.run(
            ['docker', 'image', 'inspect', '--format', '{{.Id}}', 'modelnaru-ui-df-' + service + ':' + release[:12]])
    log_checks = {}
    for service in ('api', 'web'):
        logs = subprocess.run(['docker', 'logs', '--since', state['verificationSince'],
                               'modelnaru-git-' + service + '-1'], capture_output=True, text=True, timeout=30)
        assert logs.returncode == 0
        combined = logs.stdout + logs.stderr
        (d.WORK / (service + '-verification.log')).write_text(combined)
        count = len(re.findall(r'UnhandledPromiseRejection|uncaughtException|FATAL|\[ExceptionsHandler\]|Error:', combined))
        log_checks[service] = {'fatalOrUnhandledMatches': count}
        assert count == 0, 'Inspect private application log: ' + service
    state['logs'] = log_checks
    state.update(verified=True, browser={'realUiCaptures': evidence['captures'], 'fixtureUiStates': 355, 'knownExistingContrastIssues': 2,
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
