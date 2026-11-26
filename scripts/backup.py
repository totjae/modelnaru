#!/usr/bin/env python3
"""Private local snapshots for the standard Compose deployment (stdlib only)."""
import argparse
from contextlib import contextmanager
from datetime import datetime, timezone
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import signal
import stat
import subprocess
import sys
import time
import uuid


class BackupError(Exception):
    pass


SET_NAME = re.compile(r"backup-\d{8}T\d{6}Z-[0-9a-f]{8}\Z")
APPS = ("gateway", "api", "web")
CONFIG_JS = r"""
import { loadConfig } from '/workspace/packages/config/dist/index.js';
import { readFile } from 'node:fs/promises';
const { config: c, paths: p } = await loadConfig('/deployment/config.yaml');
const values = [c.database.urlFile, c.providerSecrets.masterEncryptionKeyFile,
 c.storage.root, c.storage.temp, c.logging.directory];
if (values.some(v => v.startsWith('/') || v.includes('..') || v.includes('\\')))
 throw Error('Unsupported paths');
if (!values.slice(0,2).every(v => v.replace(/^\.\//,'').startsWith('secrets/')) ||
 !values.slice(2).every(v => v.replace(/^\.\//,'').startsWith('data/')))
 throw Error('Unsupported paths');
const db = new URL((await readFile(p.databaseUrlFile, 'utf8')).trim());
if (!['postgres:','postgresql:'].includes(db.protocol) || db.hostname !== 'postgres' ||
 db.username !== 'modelnaru' || db.pathname !== '/modelnaru' || (db.port && db.port !== '5432'))
 throw Error('Unsupported database');
console.log(JSON.stringify({storage: c.storage.root.replace(/^\.\//,''),
 paths: values.map(v => v.replace(/^\.\//,'')), version: c.version}));
"""
DECRYPT_JS = """
import { loadConfig } from '/workspace/packages/config/dist/index.js';
import { readFile } from 'node:fs/promises';
import { createDecipheriv } from 'node:crypto';
const {paths} = await loadConfig('/deployment/config.yaml');
const key = Buffer.from((await readFile(paths.providerMasterEncryptionKeyFile,'utf8')).trim(),'base64url');
if (key.length !== 32) throw Error('Invalid key');
let input = ''; for await (const chunk of process.stdin) input += chunk;
for (const c of JSON.parse(input)) {
 const d = createDecipheriv('aes-256-gcm',key,Buffer.from(c.nonce,'hex'));
 d.setAAD(Buffer.from('modelnaru:provider-credential:v1'));
 d.setAuthTag(Buffer.from(c.tag,'hex'));
 d.update(Buffer.from(c.ciphertext,'hex')); d.final();
}
console.log('credential-check-ok');
"""
ACTIVE_SQL = """SELECT (SELECT count(*) FROM chat_jobs WHERE status IN ('queued','pending','streaming'))
 + (SELECT count(*) FROM conversation_title_tasks WHERE status='pending')
 + (SELECT count(*) FROM attachments WHERE status='processing');"""


def digest(path):
    h = hashlib.sha256()
    with path.open('rb') as source:
        for block in iter(lambda: source.read(1024 * 1024), b''):
            h.update(block)
    return h.hexdigest()


def run(args, *, data=None, output=None, timeout=600):
    # Never include stderr/SQL/config/credentials in errors or journal output.
    try:
        result = subprocess.run(args, input=data, stdout=output or subprocess.PIPE,
                                stderr=subprocess.PIPE, timeout=timeout, check=False)
    except (OSError, subprocess.TimeoutExpired):
        raise BackupError('Command unavailable or timed out: ' + args[0]) from None
    if result.returncode:
        raise BackupError('Command failed (sensitive output withheld): ' + args[0])
    return result.stdout if output is None else b''


def private_directory(path):
    if path.is_symlink():
        raise BackupError('Symbolic link directory refused')
    path.mkdir(mode=0o700, parents=True, exist_ok=True)
    if not path.is_dir() or (os.name != 'nt' and path.stat().st_mode & 0o077):
        raise BackupError('Backup directory must be private (0700)')


def safe_path(root, name):
    relative = Path(name)
    if not name or relative.is_absolute() or '..' in relative.parts or '\\' in name:
        raise BackupError('Unsafe snapshot path')
    target = root / relative
    for component in (target, *target.parents):
        if component == root:
            break
        if component.is_symlink():
            raise BackupError('Symbolic links are not supported')
    if not target.resolve().is_relative_to(root.resolve()):
        raise BackupError('Path outside snapshot root')
    return target


@contextmanager
def maintenance_lock(root):
    import fcntl  # Supported deployment is Linux; archive unit tests also run on Windows.
    path = root / '.modelnaru-maintenance.lock'
    fd = os.open(path, os.O_CREAT | os.O_RDWR | os.O_NOFOLLOW, 0o600)
    with os.fdopen(fd, 'w') as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            raise BackupError('Another maintenance operation is running') from None
        yield


def read_manifest(folder):
    path = safe_path(folder, 'manifest.json')
    if not path.is_file() or path.stat().st_size > 32 * 1024 * 1024:
        raise BackupError('Missing or oversized manifest')
    try:
        manifest = json.loads(path.read_text())
        if manifest['format'] != 1 or not isinstance(manifest['files'], dict):
            raise ValueError()
        for image in ('postgresImage', 'adminImage'):
            if not re.fullmatch(r'sha256:[a-f0-9]{64}', manifest[image]):
                raise ValueError()
        for name, expected in manifest['files'].items():
            target = safe_path(folder, name)
            if not target.is_file() or target.stat().st_size != expected['size'] or digest(target) != expected['sha256']:
                raise ValueError()
        actual = set()
        for target in folder.rglob('*'):
            if target.is_symlink() or not (target.is_file() or target.is_dir()):
                raise ValueError()
            if target.is_file():
                actual.add(target.relative_to(folder).as_posix())
        if actual != set(manifest['files']) | {'manifest.json'} or 'database.dump' not in actual:
            raise ValueError()
        for directory in manifest['directories']:
            if not safe_path(folder, directory).is_dir():
                raise ValueError()
        return manifest
    except (KeyError, ValueError, TypeError, OSError):
        raise BackupError('Backup incomplete or checksum verification failed') from None


def retain(backups, keep):
    # Refuse to prune damaged or unrecognized directories. The caller holds the lock.
    completed = []
    for path in sorted(backups.iterdir(), reverse=True):
        if SET_NAME.fullmatch(path.name) and path.is_dir() and not path.is_symlink():
            try:
                read_manifest(path)
                completed.append(path)
            except BackupError:
                continue
    for path in completed[keep:]:
        if path.parent.resolve() != backups.resolve():
            raise BackupError('Retention boundary violation')
        shutil.rmtree(path)


class Backup:
    def __init__(self, root):
        self.root = root.resolve()
        self.backups = safe_path(self.root, 'data/backups')
        self.dc = ['docker', 'compose']
        if (self.root / '.env').exists():
            self.dc += ['--env-file', '.env']
        self.dc += ['--env-file', '.runtime.env']

    def compose(self, *args, **kwargs):
        return run(self.dc + list(args), **kwargs)

    def sql(self, query, container=None):
        prefix = ['docker', 'exec', '-i', container] if container else self.dc + ['exec', '-T', 'postgres']
        return run(prefix + ['psql', '-X', '-v', 'ON_ERROR_STOP=1', '-U', 'modelnaru', '-d', 'modelnaru', '-At'],
                   data=query.encode()).decode().strip()

    def inventory(self, container=None):
        tables = self.sql("SELECT tablename FROM pg_tables WHERE schemaname='public' ORDER BY tablename", container).splitlines()
        counts = {}
        for table in tables:
            if not re.fullmatch(r'[a-z_]+', table):
                raise BackupError('Unsupported table identifier')
            counts[table] = int(self.sql('SELECT count(*) FROM "' + table + '"', container))
        migrations = json.loads(self.sql("SELECT coalesce(json_agg(t ORDER BY version),'[]'::json) FROM (SELECT version,trim(checksum) AS checksum FROM schema_migrations) t", container))
        for migration in migrations:
            path = safe_path(self.root / 'packages/database/migrations', migration['version'])
            if not path.is_file() or digest(path) != migration['checksum']:
                raise BackupError('Release/migration checksum mismatch')
        return {'counts': counts, 'migrations': migrations}

    def preflight(self):
        config = json.loads(self.compose('--profile', 'tools', 'config', '--format', 'json'))
        services = config['services']
        expected = {'/app/config.yaml': self.root / 'config.yaml', '/app/secrets': self.root / 'secrets', '/app/data': self.root / 'data'}
        mounts = services['api'].get('volumes', [])
        if len(mounts) != len(expected) or any(v['type'] != 'bind' or v['target'] not in expected or Path(v['source']).resolve() != expected[v['target']] for v in mounts):
            raise BackupError('Only standard app mounts are supported')
        pg = services['postgres']
        if pg['environment'].get('POSTGRES_DB') != 'modelnaru' or pg['environment'].get('POSTGRES_USER') != 'modelnaru':
            raise BackupError('Only the standard database is supported')
        pg_mounts = {v['target']: v for v in pg.get('volumes', [])}
        pg_data = pg_mounts.get('/var/lib/postgresql/data', {})
        if pg_data.get('type') != 'bind' or Path(pg_data.get('source', '')).resolve() != self.root / 'data/postgres':
            raise BackupError('Only the standard PostgreSQL data mount is supported')
        metadata = json.loads(self.compose('run', '--rm', '--no-deps', '-T', '--entrypoint', 'node', 'admin-tool', '--input-type=module', '-e', CONFIG_JS))
        for name in metadata['paths']:
            path = safe_path(self.root, name)
            if name.startswith(('data/postgres/', 'data/backups/')) or name in ('data/postgres', 'data/backups') or not path.exists():
                raise BackupError('Unsupported or missing configured path')
        return metadata

    def source_files(self):
        roots = ['config.yaml', '.runtime.env', 'compose.yaml', 'secrets', 'data', 'deploy']
        roots += [name for name in ('.env', 'compose.override.yaml') if (self.root / name).exists()]
        files, directories = [], []
        def visit(name):
            if name in ('data/postgres', 'data/backups'):
                return
            path = safe_path(self.root, name)
            mode = path.stat().st_mode
            if stat.S_ISDIR(mode):
                directories.append('files/' + name)
                for child in sorted(path.iterdir()):
                    visit(child.relative_to(self.root).as_posix())
            elif stat.S_ISREG(mode):
                files.append(name)
            else:
                raise BackupError('Non-regular file refused')
        for name in roots:
            visit(name)
        return files, directories

    def settings_hashes(self, names):
        return {n: digest(safe_path(self.root, n)) for n in names if not n.startswith('data/')}

    def resume(self, running):
        # Compose start can start depends_on services (including migrations).
        # Start only the existing app container IDs, never their dependencies.
        for service in ('api', 'web', 'gateway'):
            if service in running:
                ids = self.compose('ps', '-a', '-q', service).decode().split()
                if len(ids) != 1:
                    raise BackupError('Original application container is missing or ambiguous')
                run(['docker', 'start', ids[0]])
        deadline = time.monotonic() + 150
        while time.monotonic() < deadline:
            ids = self.compose('ps', '-q', *running).decode().split() if running else []
            states = json.loads(run(['docker', 'inspect', *ids])) if ids else []
            if len(states) == len(running) and all(c['State']['Running'] and c['State'].get('Health', {}).get('Status', 'healthy') == 'healthy' for c in states):
                return
            time.sleep(2)
        raise BackupError('Application resume/health failed; run status and recover manually')

    def create(self, keep=7):
        metadata = self.preflight()
        names, directories = self.source_files()
        required = (sum((self.root / n).stat().st_size for n in names) + int(self.sql("SELECT pg_database_size(current_database())"))) * 2 + 64 * 1024 * 1024
        if shutil.disk_usage(self.backups).free < required:
            raise BackupError('Insufficient free space; existing backups retained')
        if int(self.sql(ACTIVE_SQL)):
            raise BackupError('Active generation/title/attachment processing; retry when idle')
        settings = self.settings_hashes(names)
        name = 'backup-' + datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ') + '-' + uuid.uuid4().hex[:8]
        partial = self.backups / ('.partial-' + name)
        private_directory(partial)
        running = [s for s in self.compose('ps', '--services', '--status', 'running').decode().split() if s in APPS]
        container_ids = self.compose('ps', '-a', '-q', *APPS, 'postgres').decode().split()
        runtime_images = {c['Config']['Labels']['com.docker.compose.service']: c['Image']
                          for c in json.loads(run(['docker', 'inspect', *container_ids]))}
        manifest = None
        try:
            for service in APPS:
                if service in running:
                    self.compose('stop', service)
            if int(self.sql(ACTIVE_SQL)):
                raise BackupError('Work raced with maintenance; no completed backup created')
            # Include files created between preflight and quiescence.
            names, directories = self.source_files()
            for directory in directories:
                safe_path(partial, directory).mkdir(parents=True, exist_ok=True, mode=0o700)
            for source in names:
                target = safe_path(partial, 'files/' + source)
                target.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
                with safe_path(self.root, source).open('rb') as src, target.open('xb') as dst:
                    shutil.copyfileobj(src, dst)
                    dst.flush()
                    os.fsync(dst.fileno())
                target.chmod(0o600)
            with (partial / 'database.dump').open('xb') as target:
                self.compose('exec', '-T', 'postgres', 'pg_dump', '-U', 'modelnaru', '-d', 'modelnaru', '-Fc', '--no-owner', '--no-acl', output=target)
                target.flush()
                os.fsync(target.fileno())
            if settings != self.settings_hashes(names) or any(digest(partial / 'files' / n) != h for n, h in settings.items()):
                raise BackupError('Configuration changed during backup; retry without administrative writes')
            pg_id = self.compose('ps', '-q', 'postgres').decode().strip()
            pg_image = json.loads(run(['docker', 'inspect', pg_id]))[0]['Image']
            admin_image = self.compose('images', '-q', 'admin-tool').decode().strip()
            if not admin_image:
                # `compose images` excludes the removed one-off admin container.
                admin_image = json.loads(self.compose('--profile', 'tools', 'config', '--format', 'json'))['services']['admin-tool'].get('image')
            if not admin_image:
                project = json.loads(self.compose('--profile', 'tools', 'config', '--format', 'json'))['name']
                admin_image = project + '-admin-tool'
            admin_image = json.loads(run(['docker', 'image', 'inspect', admin_image]))[0]['Id']
            files = {p.relative_to(partial).as_posix(): {'size': p.stat().st_size, 'sha256': digest(p)} for p in partial.rglob('*') if p.is_file()}
            manifest = {'format': 1, 'createdAt': datetime.now(timezone.utc).isoformat(), 'files': files, 'directories': directories,
                        'metadata': metadata, 'database': self.inventory(), 'postgresImage': pg_image, 'adminImage': admin_image,
                        'runtimeImages': runtime_images}
            try:
                manifest['release'] = run(['git', 'rev-parse', 'HEAD']).decode().strip()
            except BackupError:
                manifest['release'] = 'archive-with-migration-checksums'
            path = partial / 'manifest.json'
            with path.open('x') as target:
                json.dump(manifest, target, indent=2)
                target.flush()
                os.fsync(target.fileno())
            read_manifest(partial)
        finally:
            self.resume(running)
        partial.rename(self.backups / name)
        directory_fd = os.open(self.backups, os.O_RDONLY)
        try:
            os.fsync(directory_fd)
        finally:
            os.close(directory_fd)
        retain(self.backups, keep)
        return name

    def selected(self, name):
        if not SET_NAME.fullmatch(name):
            raise BackupError('Use a backup set name, not a filesystem path')
        path = safe_path(self.backups, name)
        return path, read_manifest(path)

    def restore_check(self, name):
        folder, manifest = self.selected(name)
        container = 'modelnaru-restore-' + uuid.uuid4().hex
        # Mount snapshot read-only. No app process/network/host ports are started.
        try:
            run(['docker', 'run', '-d', '--name', container, '--label', 'modelnaru.restore-check=true', '--network', 'none',
                 '--cpus', '0.5', '--memory', '512m', '--pids-limit', '100',
                 '-e', 'POSTGRES_USER=modelnaru', '-e', 'POSTGRES_DB=modelnaru', '-e', 'POSTGRES_HOST_AUTH_METHOD=trust',
                 manifest['postgresImage']])
            for attempt in range(60):
                try:
                    self.sql('SELECT 1', container)
                    break
                except BackupError:
                    if attempt == 59:
                        raise
                    time.sleep(1)
            with (folder / 'database.dump').open('rb') as dump:
                result = subprocess.run(['docker', 'exec', '-i', container, 'pg_restore', '-U', 'modelnaru', '-d', 'modelnaru',
                                         '--no-owner', '--no-acl', '--exit-on-error'], stdin=dump, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=1800)
                if result.returncode:
                    raise BackupError('Isolated pg_restore failed (output withheld)')
            if self.inventory(container) != manifest['database']:
                raise BackupError('Restored inventory differs from source')
            credentials = self.sql("SELECT coalesce(json_agg(t),'[]'::json) FROM (SELECT encode(credential_ciphertext,'hex') AS ciphertext,encode(credential_nonce,'hex') AS nonce,encode(credential_auth_tag,'hex') AS tag FROM provider_connections WHERE credential_ciphertext IS NOT NULL) t", container)
            run(['docker', 'run', '--rm', '-i', '--network', 'none', '--read-only', '--cpus', '0.5', '--memory', '256m', '--pids-limit', '64',
                 '--user', str(os.getuid()) + ':' + str(os.getgid()), '--volume', str(folder / 'files') + ':/deployment:ro',
                 '--entrypoint', 'node', manifest['adminImage'], '--input-type=module', '-e', DECRYPT_JS], data=credentials.encode())
            attachments = json.loads(self.sql("SELECT coalesce(json_agg(t),'[]'::json) FROM (SELECT storage_key,byte_size FROM attachments WHERE status='ready') t", container))
            for attachment in attachments:
                path = safe_path(folder / 'files', manifest['metadata']['storage'] + '/' + attachment['storage_key'])
                if not path.is_file() or path.stat().st_size != int(attachment['byte_size']):
                    raise BackupError('Ready attachment is missing or has incorrect size')
        finally:
            # Name is generated by this invocation, never supplied by the backup.
            run(['docker', 'rm', '-f', '-v', container])
        return {'restored': True, 'tables': len(manifest['database']['counts']), 'credentials': 'verified', 'readyAttachments': len(attachments)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command', choices=['backup', 'backup-status', 'backup-verify', 'restore-check'])
    parser.add_argument('set', nargs='?')
    parser.add_argument('--keep', type=int, default=7)
    args = parser.parse_args()
    if args.keep < 1 or args.keep > 365 or (args.command in ('backup-verify', 'restore-check')) != bool(args.set):
        parser.error('verify/restore-check require a set name; keep must be 1..365')
    os.umask(0o077)
    root = Path(__file__).resolve().parent.parent
    os.chdir(root)
    backup = Backup(root)
    def interrupted(signum, frame):
        raise BackupError('Interrupted; partial snapshots are not complete')
    signal.signal(signal.SIGTERM, interrupted)
    with maintenance_lock(root):
        private_directory(backup.backups)
        if args.command == 'backup':
            print(json.dumps({'created': backup.create(args.keep)}))
        elif args.command == 'backup-status':
            result = []
            for path in sorted(backup.backups.iterdir(), reverse=True):
                if not SET_NAME.fullmatch(path.name) and not path.name.startswith('.partial-'):
                    continue
                status = 'incomplete'
                if SET_NAME.fullmatch(path.name):
                    try:
                        backup.selected(path.name)
                        status = 'verified'
                    except BackupError:
                        status = 'damaged'
                result.append({'set': path.name, 'status': status})
            print(json.dumps(result))
        elif args.command == 'backup-verify':
            backup.selected(args.set)
            print(json.dumps({'verified': True}))
        else:
            print(json.dumps(backup.restore_check(args.set)))


if __name__ == '__main__':
    try:
        main()
    except BackupError as error:
        print(str(error), file=sys.stderr)
        sys.exit(1)
    except (OSError, ValueError, KeyError, KeyboardInterrupt):
        # Generic CLI errors avoid accidental leakage from paths/config and subprocesses.
        print('Backup operation failed. Check paths, permissions, free space, idle jobs and service status. Incomplete sets are retained; no restore overwrites production.', file=sys.stderr)
        sys.exit(1)
