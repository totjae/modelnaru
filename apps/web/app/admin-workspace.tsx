'use client';
import { useState } from 'react';
import { ChatDialog } from './chat-dialog';
import { useAdminForms } from './admin-form-state';
import { AccessManager } from './access-manager';
import { ProviderManager } from './provider-manager';
import { ServerSettings } from './server-settings';
import { SummarizationManager } from './summarization-manager';
import { UsageDashboard } from './usage-dashboard';
import { UserManager } from './user-manager';
import { AdminLogViewer } from './admin-log-viewer';
import { ChatTemplateManager } from './chat-template-manager';
import { TitleSettings } from './title-settings';
const tabs = [
  '사용량',
  'Provider',
  '접근·모델',
  '로그',
  '템플릿',
  '서버 설정',
] as const;
export function AdminWorkspace() {
  const [tab, setTab] = useState<(typeof tabs)[number]>('사용량');
  const forms = useAdminForms();
  const [nextTab, setNextTab] = useState<(typeof tabs)[number] | null>(null);
  const [navigationNotice, setNavigationNotice] = useState('');
  function navigate(item: (typeof tabs)[number]) {
    if (item === tab) return;
    if (forms.panel.current?.querySelector('[aria-busy="true"]')) {
      setNavigationNotice('처리 중인 요청이 끝난 뒤 메뉴를 이동해 주세요.');
      return;
    }
    setNavigationNotice('');
    if (forms.hasChanges()) {
      setNextTab(item);
      return;
    }
    forms.clear();
    setTab(item);
  }
  return (
    <div className="admin-workspace n11-admin">
      <nav className="admin-navigation" aria-label="관리자 메뉴">
        {tabs.map((item) => (
          <button
            key={item}
            type="button"
            aria-current={tab === item ? 'page' : undefined}
            className={tab === item ? 'active' : ''}
            onClick={() => navigate(item)}
          >
            {item}
          </button>
        ))}
      </nav>
      {navigationNotice && <p role="status">{navigationNotice}</p>}
      <div
        ref={forms.panel}
        onChangeCapture={(event) => {
          if (tab !== '사용량' && tab !== '로그') forms.changed(event.target);
        }}
      >
        <div className="admin-tab-panel" key={tab}>
          {tab === '사용량' && <UsageDashboard />}
          {tab === 'Provider' && <ProviderManager />}
          {tab === '접근·모델' && (
            <>
              <UserManager />
              <AccessManager scope="users" />
              <AccessManager scope="guest" />
            </>
          )}
          {tab === '로그' && <AdminLogViewer />}
          {tab === '템플릿' && <ChatTemplateManager />}
          {tab === '서버 설정' && (
            <>
              <TitleSettings />
              <SummarizationManager />
              <ServerSettings />
            </>
          )}
        </div>
      </div>
      {nextTab && (
        <ChatDialog label="미저장 변경사항" onClose={() => setNextTab(null)}>
          <h2>변경사항을 버리고 이동할까요?</h2>
          <p>
            저장하지 않은 입력은 사라집니다. 계속 편집하거나 변경사항을 버리고
            이동할 수 있습니다.
          </p>
          <div className="dialog-actions">
            <button type="button" onClick={() => setNextTab(null)}>
              계속 편집
            </button>
            <button
              type="button"
              className="danger-button"
              onClick={() => {
                forms.clear();
                setTab(nextTab);
                setNextTab(null);
              }}
            >
              변경사항 버리고 이동
            </button>
          </div>
        </ChatDialog>
      )}
    </div>
  );
}
