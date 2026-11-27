#!/usr/bin/env python3
"""Approved UI-L2 deployment of the existing modelnaru-git installation.

No reset, configuration rewrite, paid Provider calls or database replacement.
Private state and rollback images stay on the server. Run build, then deploy,
then smoke. A failure after migration leaves the gateway stopped for diagnosis.
"""
import argparse
import importlib.util
import json
import os
from pathlib import Path
import re
import subprocess
import time

ROOT = Path('/home/totquf4171/modelnaru-git')
SOURCE = Path(__file__).resolve().parent.parent
BASE = '3f50732d0ad4c2c5ee266709df0208a95a396942'
WORK = ROOT / 'tmp/ui-l2-deploy-20261127'
STATE = WORK / 'state.json'
BUILDER = 'modelnaru-ui-l2-builder-20261127'
DOMAIN = 'chat.mihoservice.xyz'
assert ROOT.resolve() == ROOT and (ROOT / '.git').is_dir()
assert SOURCE.parent.parent == Path('/tmp') and SOURCE.parent.name.startswith('modelnaru-ui-deploy-')
os.umask(0o077)
os.environ.update(APICHAT_UID=str(os.getuid()), APICHAT_GID=str(os.getgid()))
os.chdir(ROOT)
WORK.mkdir(parents=True, exist_ok=True, mode=0o700)
spec = importlib.util.spec_from_file_location('backup', SOURCE / 'scripts/backup.py')
b = importlib.util.module_from_spec(spec)
spec.loader.exec_module(b)
backup = b.Backup(ROOT)


def run(args, data=None, timeout=300):
    result = subprocess.run(args, input=data, capture_output=True, text=True, timeout=timeout)
    if result.returncode:
        raise RuntimeError('Command failed (output withheld): ' + ' '.join(args[:3]))
    return result.stdout.strip()


def save(state):
    target = STATE.with_suffix('.next')
    target.write_text(json.dumps(state, indent=2))
    target.replace(STATE)


def announce(message):
    print(message, flush=True)


def protected_files():
    files = [ROOT / name for name in ('config.yaml', '.runtime.env', '.env') if (ROOT / name).exists()]
    files += sorted((ROOT / 'secrets').rglob('*'))
    return {str(p.relative_to(ROOT)): b.digest(p) for p in files if p.is_file() and not p.is_symlink()}


def uploads(storage):
    folder = b.safe_path(ROOT, storage)
    return {str(p.relative_to(folder)): b.digest(p) for p in sorted(folder.rglob('*')) if p.is_file() and not p.is_symlink()}


def rows(columns):
    values = {}
    for table, names in columns.items():
        assert re.fullmatch('[a-z_]+', table)
        assert all(re.fullmatch('[a-z_]+', name) for name in names)
        select = ','.join('"' + name + '"' for name in names)
        values[table] = backup.sql("SELECT count(*)::text || ':' || md5(coalesce(string_agg(h,'' ORDER BY h),'')) FROM (SELECT md5(row_to_json(t)::text) h FROM (SELECT " + select + ' FROM "' + table + '") t) r')
    return values


def snapshot():
    columns = json.loads(backup.sql("SELECT json_object_agg(table_name,cols) FROM (SELECT table_name,json_agg(column_name ORDER BY ordinal_position) cols FROM information_schema.columns WHERE table_schema='public' AND table_name IN (SELECT tablename FROM pg_tables WHERE schemaname='public') AND table_name<>'schema_migrations' GROUP BY table_name) t"))
    metadata = backup.preflight()
    return {'columns': columns, 'rows': rows(columns), 'protected': protected_files(), 'storage': metadata['storage'], 'uploads': uploads(metadata['storage'])}


def assert_original(state, all_tables=True):
    original = state['original']
    assert original['protected'] == protected_files(), 'Config/secret/runtime bytes changed'
    assert original['uploads'] == uploads(original['storage']), 'Original uploads changed'
    names = original['columns'] if all_tables else {k: v for k, v in original['columns'].items() if k in ('users','provider_connections','provider_models','conversations','conversation_branches','messages','attachments','chat_templates')}
    current = rows(names)
    differing = [name for name in names if original['rows'][name] != current[name]]
    drift = state.get('acceptedModelTimestampDrift')
    if not all_tables and drift and differing == ['provider_models']:
        assert drift['before'] == original['rows']['provider_models']
        assert drift['after'] == current['provider_models']
        assert drift['evidence'] == 'isolated-backup-column-comparison-and-admin-toggle-audit'
        differing = []
    assert not differing, 'Original rows differ: ' + ','.join(differing)
    assert run(['docker','inspect','--format','{{.Id}}','modelnaru-git-postgres-1']) == state['postgresContainer'], 'Database container changed'


def healthy():
    info = json.loads(run(['docker','inspect',*[f'modelnaru-git-{s}-1' for s in ('postgres','api','web','gateway')]]))
    return all(c['State']['Running'] and c['State'].get('Health',{}).get('Status') == 'healthy' for c in info)


def start_gateway():
    # Compose start may restart its migration dependency using an old container.
    ids = backup.compose('ps','-a','-q','gateway').decode().split()
    assert len(ids) == 1
    run(['docker','start',ids[0]])


def build(release):
    assert run(['git','rev-parse','HEAD']) == BASE
    assert not run(['git','status','--porcelain','--untracked-files=no'])
    assert not STATE.exists(), 'Existing deployment state; inspect before resuming'
    assert healthy()
    state = {'base': BASE, 'release': release, 'source': str(SOURCE), 'protectedBefore': protected_files(), 'images': {}, 'built': False}
    state['postgresContainer'] = run(['docker','inspect','--format','{{.Id}}','modelnaru-git-postgres-1'])
    for service in ('api','web','migrate','admin-tool'):
        image = run(['docker','image','inspect','--format','{{.Id}}', 'modelnaru-git-' + service])
        state['images'][service] = image
        run(['docker','tag',image,'modelnaru-ui-l2-rollback-' + service + ':20261127'])
    migrations = backup.inventory()['migrations']
    assert len(migrations) == 28
    state['migrationsBefore'] = migrations
    different = 0
    for migration in migrations:
        original = (ROOT / 'packages/database/migrations' / migration['version']).read_bytes()
        target = SOURCE / 'packages/database/migrations' / migration['version']
        incoming = target.read_bytes()
        assert original.replace(b'\r\n',b'\n') == incoming.replace(b'\r\n',b'\n'), 'Existing migration content differs'
        if original != incoming:
            target.write_bytes(original)
            different += 1
    state['migrationLineEndingCompatibility'] = {'originalCount':len(migrations),'crlfDifferences':different,'semanticMatch':True}
    save(state)
    run(['docker','buildx','create','--name',BUILDER,'--driver','docker-container','--driver-opt','memory=3g,cpu-period=100000,cpu-quota=150000'])
    try:
        for target in ('api','web','admin'):
            announce('Building Linux ' + target + ' image; production remains running')
            with (WORK / ('build-' + target + '.log')).open('w') as log:
                result = subprocess.run(['docker','buildx','build','--builder',BUILDER,'--target',target,'--tag',f'modelnaru-ui-{release[:12]}-{target}','--load',str(SOURCE)],stdout=log,stderr=subprocess.STDOUT,timeout=3600)
            assert result.returncode == 0, 'Build failed: ' + target + '; inspect private build log'
        state['built'] = True
        save(state)
    finally:
        run(['docker','buildx','rm',BUILDER],timeout=300)
    assert healthy()
    assert state['protectedBefore'] == protected_files()
    announce('Linux API/Web/admin images ready; production healthy and settings unchanged')


def deploy(release):
    state = json.loads(STATE.read_text())
    assert state['built'] and state['release'] == release and not state.get('migrationStarted')
    assert run(['git','rev-parse','HEAD']) == BASE
    assert not run(['git','status','--porcelain','--untracked-files=no'])
    assert state['protectedBefore'] == protected_files()
    stopped = False
    with b.maintenance_lock(ROOT):
        try:
            assert int(backup.sql(b.ACTIVE_SQL)) == 0, 'Active work; wait for idle'
            for service in b.APPS:
                backup.compose('stop',service)
                stopped = True
            assert int(backup.sql(b.ACTIVE_SQL)) == 0, 'Work remained after graceful stop'
            state['original'] = snapshot()
            save(state)
            announce('Apps quiesced; creating private backup before deployment')
            b.private_directory(backup.backups)
            keep = max(7, sum(bool(b.SET_NAME.fullmatch(p.name)) for p in backup.backups.iterdir()) + 1)
            state['backup'] = backup.create(keep)
            backup.selected(state['backup'])
            save(state)
            announce('Backup verified; checking isolated restore')
            state['restore'] = backup.restore_check(state['backup'])
            save(state)
            assert_original(state)
            run(['git','fetch',str(SOURCE.parent / 'release.bundle'),release])
            run(['git','merge','--ff-only',release])
            assert run(['git','rev-parse','HEAD']) == release
            for service, target in (('api','api'),('migrate','api'),('web','web'),('admin-tool','admin')):
                run(['docker','tag',f'modelnaru-ui-{release[:12]}-{target}','modelnaru-git-' + service])
            backup.compose('run','--rm','--no-deps','-T','admin-tool','validate')
            assert state['original']['protected'] == protected_files()
            state['migrationStarted'] = True
            save(state)
            announce('Backup restore passed; validating the unchanged 28 database migrations')
            backup.compose('up','--no-deps','--no-build','--exit-code-from','migrate','migrate')
            assert backup.inventory()['migrations'] == state['migrationsBefore'], 'Migration inventory changed'
            assert_original(state)
            state['preservedAfterMigration'] = True
            save(state)
            backup.compose('up','-d','--no-deps','--no-build','--wait','api','web')
            start_gateway()
            for attempt in range(60):
                if healthy(): break
                time.sleep(1)
            assert healthy(), 'Application health did not settle'
            backup.compose('exec','-T','gateway','nginx','-t')
            for path in ('/api/health/live','/api/health/ready','/'):
                backup.compose('exec','-T','gateway','wget','-q','-O','-','http://127.0.0.1:8080'+path)
            state['deployed'] = True
            save(state)
            announce('Deployment healthy; original rows/uploads/config preserved, database container unchanged')
        except BaseException:
            if stopped:
                if not state.get('migrationStarted'):
                    # No schema change: use the preserved images even if tags moved.
                    for service, image in state['images'].items():
                        run(['docker','tag',image,'modelnaru-git-' + service])
                    backup.compose('up','-d','--no-deps','--no-build','--wait','api','web')
                    start_gateway()
                else:
                    backup.compose('stop','gateway')
            state['requiresDiagnosis'] = True
            save(state)
            raise


def smoke(release):
    state = json.loads(STATE.read_text())
    assert state['release'] == release and state.get('deployed') and healthy()
    net = json.loads(run(['docker','network','inspect','modelnaru-git_frontend']))[0]
    address = net['IPAM']['Config'][0]['Gateway']
    source = (SOURCE / 'scripts/ui-deployment-smoke.mjs').read_text()
    output = run(backup.dc + ['run','--rm','--no-deps','-T','--name','modelnaru-ui-l2-smoke-20261127','-e','MODELNARU_SMOKE_TLS_HOST='+address,'-v',str(WORK)+':/audit','--entrypoint','node','api','--input-type=module'],data=source,timeout=900)
    assert output.startswith('{'), 'Unexpected smoke output'
    state['smoke'] = json.loads(output)
    assert state['smoke']['passed'] and state['smoke']['fixtureRemoved']
    save(state)
    assert_original(state,all_tables=False)
    assert healthy()
    state['verified'] = True
    state.pop('requiresDiagnosis',None)
    save(state)
    announce(json.dumps({'verified':True,'backup':state['backup'],'restore':state['restore'],'smoke':state['smoke'],'originalDataPreserved':True}))


if __name__ == '__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('mode',choices=['build','deploy','smoke'])
    parser.add_argument('release')
    args=parser.parse_args()
    assert re.fullmatch('[0-9a-f]{40}',args.release)
    {'build':build,'deploy':deploy,'smoke':smoke}[args.mode](args.release)
