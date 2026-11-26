#!/usr/bin/env python3
"""Safety regressions; no Docker or deployment secrets are used."""
import importlib.util
import json
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

spec = importlib.util.spec_from_file_location('backup', Path(__file__).with_name('backup.py'))
b = importlib.util.module_from_spec(spec)
spec.loader.exec_module(b)


class BackupTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name).resolve()

    def tearDown(self):
        self.temp.cleanup()

    def snapshot(self, stamp='20261126T000000Z'):
        folder = self.root / ('backup-' + stamp + '-1234abcd')
        folder.mkdir()
        (folder / 'database.dump').write_bytes(b'synthetic dump')
        manifest = {'format': 1, 'directories': [], 'postgresImage': 'sha256:' + 'a' * 64,
                    'adminImage': 'sha256:' + 'b' * 64,
                    'files': {'database.dump': {'size': 14, 'sha256': b.digest(folder / 'database.dump')}}}
        (folder / 'manifest.json').write_text(json.dumps(manifest))
        return folder

    def test_verifies_then_detects_corruption(self):
        folder = self.snapshot()
        b.read_manifest(folder)
        (folder / 'database.dump').write_bytes(b'corrupted dump')
        with self.assertRaises(b.BackupError):
            b.read_manifest(folder)

    def test_rejects_extra_files_missing_dump_and_escape(self):
        folder = self.snapshot()
        (folder / 'unexpected').write_bytes(b'x')
        with self.assertRaises(b.BackupError):
            b.read_manifest(folder)
        (folder / 'unexpected').unlink()
        (folder / 'database.dump').unlink()
        with self.assertRaises(b.BackupError):
            b.read_manifest(folder)
        for name in ('../outside', '/absolute', 'files/../../outside', 'files\\escape'):
            with self.assertRaises(b.BackupError):
                b.safe_path(folder, name)

    def test_retains_only_known_valid_sets(self):
        first = self.snapshot('20261124T000000Z')
        damaged = self.snapshot('20261125T000000Z')
        newest = self.snapshot('20261126T000000Z')
        (damaged / 'database.dump').write_bytes(b'corrupted')
        partial = self.root / '.partial-something'
        partial.mkdir()
        b.retain(self.root, 1)
        self.assertFalse(first.exists())
        self.assertTrue(damaged.exists() and newest.exists() and partial.exists())

    @unittest.skipIf(os.name == 'nt', 'Linux symlink/flock deployment checks')
    def test_symlink_and_concurrent_lock_rejected(self):
        (self.root / 'link').symlink_to(self.root.parent, target_is_directory=True)
        with self.assertRaises(b.BackupError):
            b.safe_path(self.root, 'link/file')
        with b.maintenance_lock(self.root):
            with self.assertRaises(b.BackupError):
                with b.maintenance_lock(self.root):
                    self.fail('double lock')

    def test_space_failure_never_stops_apps(self):
        backup = b.Backup(self.root)
        with patch.object(backup, 'preflight', return_value={}), patch.object(backup, 'source_files', return_value=([], [])), \
                patch.object(backup, 'sql', return_value='1'), patch.object(backup, 'compose') as compose, \
                patch.object(b.shutil, 'disk_usage', return_value=type('Usage', (), {'free': 0})()):
            with self.assertRaisesRegex(b.BackupError, 'space'):
                backup.create()
            compose.assert_not_called()

    def test_resume_never_starts_compose_dependencies(self):
        backup = b.Backup(self.root)
        healthy = [{'State': {'Running': True, 'Health': {'Status': 'healthy'}}}] * 2
        with patch.object(backup, 'compose', side_effect=[b'api-id', b'gateway-id', b'api-id gateway-id']) as compose, \
                patch.object(b, 'run', side_effect=[b'', b'', json.dumps(healthy).encode()]) as run:
            backup.resume(['api', 'gateway'])
            self.assertEqual([c.args[0] for c in run.call_args_list], [
                ['docker', 'start', 'api-id'], ['docker', 'start', 'gateway-id'],
                ['docker', 'inspect', 'api-id', 'gateway-id']])
            self.assertTrue(all(c.args[0] == 'ps' for c in compose.call_args_list))

    def test_stop_or_dump_failure_resumes_original_services(self):
        backup = b.Backup(self.root)
        backup.backups.mkdir(parents=True)
        for fail_at in ('stop', 'exec'):
            calls = []
            def compose(*args, **kwargs):
                calls.append(args)
                if args[0] == 'ps':
                    if '-q' in args:
                        return b'fixture-container'
                    return b'api\ngateway\npostgres\n'
                if args[0] == fail_at:
                    raise b.BackupError('injected failure')
                return b''
            with patch.object(backup, 'preflight', return_value={}), patch.object(backup, 'source_files', return_value=([], [])), \
                    patch.object(backup, 'sql', return_value='0'), patch.object(backup, 'compose', side_effect=compose), \
                    patch.object(backup, 'resume') as resume, patch.object(b, 'run', return_value=b'[]'):
                with self.assertRaisesRegex(b.BackupError, 'injected'):
                    backup.create()
                resume.assert_called_once_with(['api', 'gateway'])
                self.assertFalse(any(b.SET_NAME.fullmatch(p.name) for p in backup.backups.iterdir()))


if __name__ == '__main__':
    unittest.main()
