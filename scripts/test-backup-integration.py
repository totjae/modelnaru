#!/usr/bin/env python3
"""Destructive synthetic fixture, restricted to a new /tmp/modelnaru-r4-* root.

Uses existing images read-only; never connects to production volumes or providers.
No test credentials or subprocess output are printed. All own containers are removed.
"""
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import subprocess
import time
from unittest.mock import patch

ROOT = Path.cwd().resolve()
assert ROOT.parent == Path('/tmp') and ROOT.name.startswith('modelnaru-r4-')
assert not (ROOT / 'config.yaml').exists(), 'Fixture must be new'
os.umask(0o077)
os.environ['COMPOSE_PROJECT_NAME'] = ROOT.name
os.environ['APICHAT_UID'] = str(os.getuid())
os.environ['APICHAT_GID'] = str(os.getgid())
spec = importlib.util.spec_from_file_location('backup', ROOT / 'scripts/backup.py')
b = importlib.util.module_from_spec(spec)
spec.loader.exec_module(b)
backup = b.Backup(ROOT)
DC = backup.dc


def run(args, data=None):
    return b.run(args, data=data, timeout=1800)


def cli(*args, ok=True):
    result = subprocess.run(['sh', './bin/modelnaru', *args], capture_output=True, timeout=1800)
    if (result.returncode == 0) != ok:
        # Only backup.py emits sanitized errors; never dump config/DB output.
        raise AssertionError('CLI result unexpected: ' + args[0] + ': ' + result.stderr.decode()[-400:])
    return result


def passed(name):
    print('PASS ' + name, flush=True)


for folder in ('secrets', 'data/uploads/ab', 'data/temp', 'data/logs', 'data/backups'):
    (ROOT / folder).mkdir(parents=True, exist_ok=True, mode=0o700)
(ROOT / '.runtime.env').write_text('APICHAT_HOST=127.0.0.1\n')
services = {
    'postgres': {'image': 'postgres:17-alpine', 'environment': {'POSTGRES_USER': 'modelnaru', 'POSTGRES_DB': 'modelnaru', 'POSTGRES_PASSWORD_FILE': '/run/secrets/postgres_password'},
                 'volumes': ['./data/postgres:/var/lib/postgresql/data', './secrets/postgres_password:/run/secrets/postgres_password:ro'], 'cpus': 0.5, 'mem_limit': '512m'},
    'admin-tool': {'image': 'modelnaru-git-admin-tool:latest', 'profiles': ['tools'], 'network_mode': 'none', 'volumes': ['./:/deployment'], 'user': f'{os.getuid()}:{os.getgid()}', 'cpus': 0.5, 'mem_limit': '256m'},
}
for service in b.APPS:
    services[service] = {'image': 'nginx:1.28-alpine', 'entrypoint': ['sleep', '3600'], 'cpus': 0.1, 'mem_limit': '32m', 'healthcheck': {'test': ['CMD', 'true'], 'interval': '1s'}}
services['migrate'] = {'image': 'nginx:1.28-alpine', 'entrypoint': ['sh', '-c', 'exit 1'], 'restart': 'no'}
services['api']['depends_on'] = {'migrate': {'condition': 'service_completed_successfully'}}
services['gateway']['depends_on'] = {'api': {'condition': 'service_healthy'}}
services['api']['volumes'] = ['./config.yaml:/app/config.yaml:ro', './secrets:/app/secrets:ro', './data:/app/data']
(ROOT / 'compose.yaml').write_text(json.dumps({'name': ROOT.name, 'services': services, 'networks': {'default': {'internal': True}}}))
SETUP_JS = """
const {createRequire} = await import('node:module');
const require=createRequire('/workspace/tools/admin-cli/package.json');
const {hash,verify} = require('@node-rs/argon2');
const {parse} = require('yaml');
const {readFile,writeFile} = await import('node:fs/promises');
const {randomBytes,createCipheriv} = await import('node:crypto');
const config=parse(await readFile('/deployment/config.example.yaml','utf8'));
const password=randomBytes(24).toString('base64url');
config.admin.passwordHash=await hash(password);
if(!await verify(config.admin.passwordHash,password)) throw Error('auth');
config.admin.totpSecret='JBSWY3DPEHPK3PXP';
const dbPassword=randomBytes(24).toString('hex');
const key=randomBytes(32),nonce=randomBytes(12);
const cipher=createCipheriv('aes-256-gcm',key,nonce);
cipher.setAAD(Buffer.from('modelnaru:provider-credential:v1'));
const ciphertext=Buffer.concat([cipher.update(randomBytes(32).toString('hex')),cipher.final()]);
for(const [path,data] of Object.entries({'config.yaml':JSON.stringify(config),
 'secrets/postgres_password':dbPassword,
 'secrets/database_url':'postgresql://modelnaru:'+dbPassword+'@postgres:5432/modelnaru',
 'secrets/provider_master_key':key.toString('base64url')}))
 await writeFile('/deployment/'+path,data,{mode:0o600});
console.log(JSON.stringify({hash:config.admin.passwordHash,password,
 ciphertext:ciphertext.toString('hex'),nonce:nonce.toString('hex'),tag:cipher.getAuthTag().toString('hex')}));
"""
try:
    seed = json.loads(backup.compose('run', '--rm', '--no-deps', '-T', '--entrypoint', 'node', 'admin-tool', '--input-type=module', '-e', SETUP_JS))
    backup.compose('up', '-d', 'postgres')
    for attempt in range(60):
        try:
            backup.sql('SELECT 1')
            break
        except b.BackupError:
            if attempt == 59:
                raise
            time.sleep(1)
    backup.sql('CREATE TABLE schema_migrations (version varchar(255) PRIMARY KEY, checksum char(64) NOT NULL, applied_at timestamptz NOT NULL DEFAULT now())')
    for path in sorted((ROOT / 'packages/database/migrations').glob('*.sql')):
        raw = path.read_bytes()
        checksum = hashlib.sha256(raw).hexdigest()
        backup.sql('BEGIN;\n' + raw.decode() + f"\nINSERT INTO schema_migrations(version,checksum) VALUES ('{path.name}','{checksum}'); COMMIT;")
    backup.sql(f"""BEGIN;
INSERT INTO users(id,username,username_normalized,password_hash) VALUES ('00000000-0000-4000-8000-000000000001','fixture','fixture','{seed['hash']}');
INSERT INTO provider_connections(id,template_id,name,base_url,credential_ciphertext,credential_nonce,credential_auth_tag) VALUES ('00000000-0000-4000-8000-000000000002','openai','backup fixture','https://api.example.invalid',decode('{seed['ciphertext']}','hex'),decode('{seed['nonce']}','hex'),decode('{seed['tag']}','hex'));
INSERT INTO provider_models(id,provider_connection_id,model_id) VALUES ('00000000-0000-4000-8000-000000000003','00000000-0000-4000-8000-000000000002','fixture-model');
INSERT INTO conversations(id,user_id,title,active_branch_id) VALUES ('00000000-0000-4000-8000-000000000004','00000000-0000-4000-8000-000000000001','보존 시험','00000000-0000-4000-8000-000000000005');
INSERT INTO conversation_branches(id,conversation_id) VALUES ('00000000-0000-4000-8000-000000000005','00000000-0000-4000-8000-000000000004');
INSERT INTO messages(id,conversation_id,branch_id,sequence_number,role,status,content,completed_at) VALUES ('00000000-0000-4000-8000-000000000006','00000000-0000-4000-8000-000000000004','00000000-0000-4000-8000-000000000005',1,'user','completed','keep conversation',now());
INSERT INTO attachments(conversation_id,message_id,original_name,media_type,file_kind,byte_size,storage_key,extracted_text,text_encoding,status,expires_at) VALUES ('00000000-0000-4000-8000-000000000004','00000000-0000-4000-8000-000000000006','fixture.txt','text/plain','text',14,'ab/00000000-0000-4000-8000-000000000007','keep file data','utf-8','ready',now()+interval '30 days');
INSERT INTO chat_templates(name,settings) VALUES ('보존 템플릿','{{"systemPrompt":"keep template"}}');
INSERT INTO messages(id,conversation_id,branch_id,parent_message_id,sequence_number,role,status,content,completed_at,citations) VALUES ('00000000-0000-4000-8000-000000000008','00000000-0000-4000-8000-000000000004','00000000-0000-4000-8000-000000000005','00000000-0000-4000-8000-000000000006',2,'assistant','completed','comparison A',now(),'{{"sources":[{{"url":"https://example.invalid/source","title":"fixture","provider":"openai"}}],"truncated":false}}');
INSERT INTO messages(id,conversation_id,branch_id,parent_message_id,sequence_number,role,status,content) VALUES ('00000000-0000-4000-8000-000000000009','00000000-0000-4000-8000-000000000004','00000000-0000-4000-8000-000000000005','00000000-0000-4000-8000-000000000006',3,'assistant','cancelled','comparison B');
INSERT INTO chat_comparisons(id,conversation_id,user_message_id,first_assistant_message_id,second_assistant_message_id,chosen_message_id,input_token_limit) VALUES('00000000-0000-4000-8000-000000000010','00000000-0000-4000-8000-000000000004','00000000-0000-4000-8000-000000000006','00000000-0000-4000-8000-000000000008','00000000-0000-4000-8000-000000000009','00000000-0000-4000-8000-000000000008',4096);
INSERT INTO chat_jobs(id,conversation_id,user_id,started_session_id,kind,idempotency_key,request_fingerprint,settings_revision,maximum_generated_text_bytes,branch_id,assistant_message_id,status,finished_at,comparison_id,comparison_index) VALUES('00000000-0000-4000-8000-000000000011','00000000-0000-4000-8000-000000000004','00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000012','regenerate',gen_random_uuid(),decode(repeat('aa',32),'hex'),1,2097152,'00000000-0000-4000-8000-000000000005','00000000-0000-4000-8000-000000000009','cancelled',now(),'00000000-0000-4000-8000-000000000010',1);

COMMIT;""")
    (ROOT / 'data/uploads/ab/00000000-0000-4000-8000-000000000007').write_bytes(b'keep file data')
    backup.compose('up', '-d', 'migrate')
    backup.compose('up', '-d', '--no-deps', 'api', 'gateway')  # web intentionally stopped throughout
    time.sleep(2)
    migration_container = backup.compose('ps', '-a', '-q', 'migrate').decode().strip()
    migration_before = json.loads(run(['docker', 'inspect', migration_container]))[0]
    assert migration_before['State']['ExitCode'] == 1
    source_inventory = backup.inventory()
    source_hashes = backup.settings_hashes(backup.source_files()[0])
    source_db_id = backup.compose('ps', '-q', 'postgres')
    preserved_tables = ('users', 'sessions', 'provider_connections', 'provider_models', 'conversations',
                        'conversation_branches', 'messages', 'attachments', 'chat_templates', 'chat_comparisons', 'chat_jobs')
    table_sql = lambda table: 'SELECT coalesce(jsonb_agg(to_jsonb(t) ORDER BY id),\'[]\'::jsonb) FROM ' + table + ' t'
    source_rows = {table: backup.sql(table_sql(table)) for table in preserved_tables}
    created = json.loads(cli('backup').stdout)['created']
    passed('create / source services resumed / previously stopped web unchanged')
    migration_after = json.loads(run(['docker', 'inspect', migration_container]))[0]
    assert migration_after['State']['StartedAt'] == migration_before['State']['StartedAt']
    assert migration_after['State']['ExitCode'] == 1
    passed('failed migration dependency was not restarted by backup resume')
    assert set(backup.compose('ps', '--services', '--status', 'running').decode().split()) == {'postgres', 'api', 'gateway'}
    cli('backup-verify', created)
    original_inventory = backup.inventory
    def restored_inventory(container=None):
        result = original_inventory(container)
        if container:
            for table in preserved_tables:
                assert backup.sql(table_sql(table), container) == source_rows[table], 'Restored rows differ: ' + table
        return result
    with b.maintenance_lock(ROOT), patch.object(backup, 'inventory', side_effect=restored_inventory):
        result = backup.restore_check(created)
    assert result['restored'] and result['readyAttachments'] == 1
    passed('isolated PostgreSQL restore / migrations / exact account, chat, branch, file, template rows / credential decrypt')
    restored_config = ROOT / 'data/backups' / created / 'files/config.yaml'
    assert b.digest(restored_config) == b.digest(ROOT / 'config.yaml')
    restored_hash = json.loads(restored_config.read_text())['admin']['passwordHash']
    check = "const {createRequire}=await import('node:module');const {verify}=createRequire('/workspace/tools/admin-cli/package.json')('@node-rs/argon2');let s='';for await(const c of process.stdin)s+=c;const x=JSON.parse(s);if(!await verify(x.hash,x.password))process.exit(1);"
    backup.compose('run', '--rm', '--no-deps', '-T', '--entrypoint', 'node', 'admin-tool', '--input-type=module', '-e', check, data=json.dumps({'hash': restored_hash, 'password': seed['password']}).encode())
    passed('restored administrator password verifier / config and key bytes unchanged')
    with b.maintenance_lock(ROOT):
        cli('backup', ok=False)
        cli('stop', ok=False)
    passed('concurrent backup and lifecycle operations rejected')
    real_compose = backup.compose
    def failed_dump(*args, **kwargs):
        if 'pg_dump' in args:
            raise b.BackupError('Injected dump failure')
        return real_compose(*args, **kwargs)
    with b.maintenance_lock(ROOT), patch.object(backup, 'compose', side_effect=failed_dump):
        try:
            backup.create()
            raise AssertionError('Expected dump failure')
        except b.BackupError as error:
            assert str(error) == 'Injected dump failure'
    assert set(backup.compose('ps', '--services', '--status', 'running').decode().split()) == {'postgres', 'api', 'gateway'}
    states = json.loads(cli('backup-status').stdout)
    assert sum(s['status'] == 'verified' for s in states) == 1 and any(s['status'] == 'incomplete' for s in states)
    passed('dump failure resumes original app set and retains last good backup')
    # Failure before stop must not interrupt the app. Active fixture attachment is reversible.
    backup.sql("UPDATE attachments SET status='processing'")
    cli('backup', ok=False)
    backup.sql("UPDATE attachments SET status='ready'")
    assert set(backup.compose('ps', '--services', '--status', 'running').decode().split()) == {'postgres', 'api', 'gateway'}
    passed('active processing rejects backup without stopping services')
    backup.sql("UPDATE chat_jobs SET status='queued',finished_at=NULL WHERE comparison_index=1")
    cli('backup', ok=False)
    assert set(backup.compose('ps', '--services', '--status', 'running').decode().split()) == {'postgres', 'api', 'gateway'}
    backup.sql("UPDATE chat_jobs SET status='cancelled',finished_at=now() WHERE comparison_index=1")
    passed('queued comparison alone rejects backup without stopping services')

    dump = ROOT / 'data/backups' / created / 'database.dump'
    with dump.open('r+b') as target:
        original = target.read(1)
        target.seek(0)
        target.write(b'X')
    cli('backup-verify', created, ok=False)
    cli('restore-check', created, ok=False)
    assert json.loads(cli('backup-status').stdout)[0]['status'] == 'damaged'
    with dump.open('r+b') as target:
        target.write(original)
    passed('damaged snapshot rejected before restore / status reports damage')
    assert backup.inventory() == source_inventory
    assert backup.settings_hashes(backup.source_files()[0]) == source_hashes
    assert backup.compose('ps', '-q', 'postgres') == source_db_id
    assert not run(['docker', 'ps', '-aq', '--filter', 'label=modelnaru.restore-check=true']).strip()
    passed('original database/config/secrets preserved / isolated resources removed')
    (ROOT / 'result.json').write_text(json.dumps({'passed': True, 'restore': result, 'productionTouched': False}))
finally:
    # Only this unique project. No global prune or volume deletion.
    backup.compose('down', '--volumes', '--remove-orphans')
