import type { Metadata } from 'next';
import { EntryWorkspace } from '../../entry-workspace';

export const metadata: Metadata = {
  title: '관리자 로그인 · ModelNaru',
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return <EntryWorkspace entry="admin-login" />;
}
