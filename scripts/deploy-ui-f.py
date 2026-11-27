#!/usr/bin/env python3
"""One-off approved UI-F Web-only deployment; preserve API, DB and settings."""
import argparse
import importlib.util
import json
from pathlib import Path
import re
import subprocess

spec = importlib.util.spec_from_file_location('ui_deploy', Path(__file__).with_name('deploy-ui.py'))
d = importlib.util.module_from_spec(spec)
spec.loader.exec_module(d)
d.BASE = '7cd76e942f21dade5982922e3653881d47a31840'
d.WORK = d.ROOT / 'tmp/ui-f-deploy-20261127'
d.STATE = d.WORK / 'state.json'
d.BUILDER = 'modelnaru-ui-f-builder-20261127'
d.WORK.mkdir(mode=0o700, parents=True, exist_ok=True)
ROLLBACK = 'modelnaru-ui-f-rollback-web:20261127'


def container(service):
    return d.run(['docker', 'inspect', '--format', '{{.Id}}', 'modelnaru-git-' + service + '-1'])


def assert_unchanged(state, all_tables=True):
    d.assert_original(state, all_tables=all_tables)
    assert container('api') == state['apiContainer'], 'API container changed'
    assert d.backup.inventory()['migrations'] == state['migrationsBefore'], 'Migrations changed'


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
    assert changed == {'apps/web/app/custom-provider-form.tsx',
                       'apps/web/app/provider-manager.tsx', 'apps/web/app/styles.css'}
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
                                     '--target', 'web', '--tag', 'modelnaru-ui-f-web:' + release[:12],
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
            d.run(['docker', 'tag', 'modelnaru-ui-f-web:' + release[:12], 'modelnaru-git-web'])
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


def verify(release):
    state = json.loads(d.STATE.read_text())
    assert state['release'] == release and state.get('deployed') and d.healthy()
    evidence = json.loads((d.WORK / 'browser-result.json').read_text())
    audit = json.loads((d.WORK / 'design-audit.json').read_text())
    assert evidence['passed'] and evidence['webOrigin'] == 'https://' + d.DOMAIN
    assert evidence['apiMode'] == 'loopback-fixture' and evidence['productionApiRequests'] == 0
    assert not evidence['errors'] and not evidence['external']
    assert len(evidence['providerButtonChecks']) == 12
    assert all(not entry['issues'] for entry in audit)
    expected_http = [('/', 200), ('/api/health/live', 200), ('/api/health/ready', 200),
                     ('/api/admin/provider-connections', 401)]
    external = json.loads((d.WORK / 'public-http.json').read_text())
    assert external['passed'] and external['origin'] == 'https://' + d.DOMAIN
    assert external['results'] == [{'path': path, 'status': status} for path, status in expected_http]
    for path, expected in expected_http:
        # The host cannot hairpin through its public address; retain TLS hostname validation.
        status = d.run(['curl', '-sS', '--max-time', '20', '--resolve', d.DOMAIN + ':443:127.0.0.1',
                        '-o', '/dev/null', '-w', '%{http_code}',
                        'https://' + d.DOMAIN + path])
        assert int(status) == expected, 'Unexpected local TLS HTTP status: ' + path + '=' + status
    assert_unchanged(state, all_tables=False)
    assert d.run(['docker', 'inspect', '--format', '{{.Image}}', 'modelnaru-git-web-1']) == d.run(
        ['docker', 'image', 'inspect', '--format', '{{.Id}}', 'modelnaru-ui-f-web:' + release[:12]])
    state.update(verified=True, browser={'screenshots': evidence['screenshots'], 'auditStates': len(audit),
                                       'issues': 0, 'productionApiRequests': 0}, publicHttpPassed=True,
                 localTlsPassed=True)
    d.save(state)
    d.announce(json.dumps({'verified': True, 'backup': state['backup'], 'restore': state['restore'],
                          'browser': state['browser'], 'originalDataPreserved': True}))


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('mode', choices=['build', 'deploy', 'verify'])
    parser.add_argument('release')
    args = parser.parse_args()
    assert re.fullmatch('[0-9a-f]{40}', args.release)
    {'build': build, 'deploy': deploy, 'verify': verify}[args.mode](args.release)
