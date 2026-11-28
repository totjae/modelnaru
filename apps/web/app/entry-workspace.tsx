'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { GuestShowcase } from './guest-showcase';
import { AdminWorkspace } from './admin-workspace';
import { ChatWorkspace } from './chat-workspace';
import { csrfToken } from './client-auth';

type Principal =
  | { type: 'admin'; username: string }
  | { id: string; type: 'guest' }
  | {
      displayName: string | null;
      id: string;
      type: 'user';
      username: string;
    };

interface SessionResponse {
  principal: Principal;
}

export function EntryWorkspace({
  entry = 'user',
}: {
  entry?: 'user' | 'guest' | 'admin-login' | 'admin';
}) {
  const router = useRouter();
  const guestEntry = entry === 'guest';
  const loginMode =
    entry === 'admin-login' || entry === 'admin' ? 'admin' : 'user';
  const LoginHeading = loginMode === 'admin' ? 'h1' : 'h2';
  const [principal, setPrincipal] = useState<Principal | null>(null);
  const [checking, setChecking] = useState(true);
  const [guestEnabled, setGuestEnabled] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [invalidLogin, setInvalidLogin] = useState<
    'credentials' | 'totp' | null
  >(null);
  const [invalidGuest, setInvalidGuest] = useState(false);
  const [guestError, setGuestError] = useState('');
  const [adminStep, setAdminStep] = useState<'credentials' | 'totp'>(
    'credentials',
  );
  const totpStep = loginMode === 'admin' && adminStep === 'totp';
  const totpInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (totpStep && !submitting) totpInput.current?.focus();
  }, [totpStep, submitting]);

  useEffect(() => {
    if (!submitting && error && invalidLogin)
      document
        .getElementById(invalidLogin === 'totp' ? 'totp' : 'username')
        ?.focus();
    if (!submitting && guestError && invalidGuest)
      document.getElementById('guest-code')?.focus();
  }, [submitting, error, invalidLogin, guestError, invalidGuest]);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      fetch('/api/auth/session', {
        credentials: 'same-origin',
        cache: 'no-store',
        signal: controller.signal,
      }).then(async (response) =>
        response.ok ? ((await response.json()) as SessionResponse) : null,
      ),
      fetch('/api/auth/guest/status', {
        credentials: 'same-origin',
        signal: controller.signal,
      })
        .then(async (response) =>
          response.ok
            ? ((await response.json()) as { enabled: boolean })
            : { enabled: false },
        )
        .catch(() => ({ enabled: false })),
    ])
      .then(([session, guest]) => {
        if (controller.signal.aborted) return;
        setPrincipal(session?.principal ?? null);
        setGuestEnabled(guest.enabled);
      })
      .catch(() => undefined)
      .finally(() => {
        if (!controller.signal.aborted) setChecking(false);
      });
    return () => controller.abort();
  }, []);

  const redirectTo = checking
    ? null
    : principal?.type === 'admin'
      ? entry === 'admin'
        ? null
        : '/admin'
      : principal
        ? entry === 'user'
          ? null
          : '/'
        : entry === 'admin'
          ? '/admin/login'
          : null;

  useEffect(() => {
    if (redirectTo) router.replace(redirectTo);
  }, [redirectTo, router]);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError('');
    setInvalidLogin(null);
    const form = event.currentTarget;
    const data = new FormData(form);
    try {
      const payload: Record<string, FormDataEntryValue | null> = totpStep
        ? { totp: data.get('totp') }
        : {
            username: data.get('username'),
            password: data.get('password'),
          };
      const endpoint =
        loginMode === 'user'
          ? '/api/auth/login'
          : totpStep
            ? '/api/auth/admin-login/totp'
            : '/api/auth/admin-login';
      const response = await fetch(endpoint, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const detail = (await response.json().catch(() => null)) as {
          error?: { code?: string };
        } | null;
        if (
          [400, 401].includes(response.status) &&
          detail?.error?.code !== 'AUTH_CHALLENGE_REQUIRED'
        )
          setInvalidLogin(totpStep ? 'totp' : 'credentials');
        if (totpStep) {
          form.reset();
          if (
            detail?.error?.code === 'AUTH_CHALLENGE_REQUIRED' ||
            response.status === 429 ||
            response.status >= 500
          )
            setAdminStep('credentials');
        }
        setError(
          response.status === 429
            ? '로그인 시도가 많습니다. 잠시 후 다시 시도하세요.'
            : detail?.error?.code === 'AUTH_CHALLENGE_REQUIRED'
              ? '인증 시간이 만료되었거나 인증 정보가 없습니다. 다시 로그인하세요.'
              : response.status >= 500
                ? '로그인 처리 중 오류가 발생했습니다. 다시 시도하세요.'
                : loginMode === 'admin'
                  ? totpStep
                    ? '인증 앱 코드를 확인하세요.'
                    : '관리자 ID 또는 비밀번호를 확인하세요.'
                  : '사용자 ID 또는 비밀번호를 확인하세요.',
        );
        return;
      }
      if (loginMode === 'admin' && !totpStep) {
        const challenge = (await response.json()) as { nextStep?: string };
        if (challenge.nextStep !== 'totp')
          throw new Error('Unexpected login step');
        form.reset();
        setAdminStep('totp');
        return;
      }
      const session = (await response.json()) as SessionResponse;
      form.reset();
      setAdminStep('credentials');
      setPrincipal(session.principal);
    } catch {
      if (totpStep) {
        form.reset();
        setAdminStep('credentials');
      }
      setError('서버에 연결할 수 없습니다. 잠시 후 다시 시도하세요.');
    } finally {
      setSubmitting(false);
    }
  }

  async function restartAdminLogin() {
    setSubmitting(true);
    setError('');
    setInvalidLogin(null);
    try {
      const response = await fetch('/api/auth/admin-login/cancel', {
        method: 'POST',
        credentials: 'same-origin',
      });
      if (!response.ok) throw new Error('cancel failed');
    } catch {
      setError(
        '인증 취소를 확인하지 못했습니다. 다시 로그인하면 새 인증을 시작합니다.',
      );
    } finally {
      setAdminStep('credentials');
      setSubmitting(false);
    }
  }

  async function joinGuest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setGuestError('');
    setInvalidGuest(false);
    const form = event.currentTarget;
    const data = new FormData(form);
    try {
      const response = await fetch('/api/auth/guest/session', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessCode: data.get('accessCode') }),
      });
      if (!response.ok) {
        setInvalidGuest([400, 401].includes(response.status));
        setGuestError(
          response.status === 429
            ? '현재 게스트 참가가 많거나 시도 횟수를 초과했습니다.'
            : response.status >= 500
              ? '게스트 접속 처리 중 오류가 발생했습니다. 다시 시도하세요.'
              : response.status === 403
                ? '현재 게스트 접속을 허용하지 않습니다.'
                : '게스트 코드를 확인하세요.',
        );
        return;
      }
      const session = (await response.json()) as SessionResponse;
      form.reset();
      setPrincipal(session.principal);
    } catch {
      setGuestError('서버에 연결할 수 없습니다. 잠시 후 다시 시도하세요.');
    } finally {
      setSubmitting(false);
    }
  }

  async function logout() {
    setSubmitting(true);
    setError('');
    setInvalidLogin(null);
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'X-CSRF-Token': csrfToken() },
      });
      if (!response.ok) throw new Error('logout failed');
      setPrincipal(null);
      setGuestError('');
      setInvalidGuest(false);
      if (loginMode === 'admin') return;
      const guestResponse = await fetch('/api/auth/guest/status', {
        cache: 'no-store',
        credentials: 'same-origin',
      });
      if (guestResponse.ok) {
        const guest = (await guestResponse.json()) as { enabled: boolean };
        setGuestEnabled(guest.enabled);
      }
    } catch {
      setError('로그아웃하지 못했습니다. 새로고침 후 다시 시도하세요.');
    } finally {
      setSubmitting(false);
    }
  }

  if (checking || redirectTo)
    return (
      <main className="entry-loading" role="status">
        세션 확인 중…
      </main>
    );

  if (principal) {
    if (principal.type === 'user' || principal.type === 'guest') {
      const isGuest = principal.type === 'guest';
      return (
        <main className="user-shell">
          <header className="admin-header user-header">
            <div className="admin-brand">
              <div className="mark compact-mark" aria-hidden="true" />
              <div>
                <p className="eyebrow">MODELNARU · WORKSPACE</p>
                <h1>
                  {isGuest
                    ? '게스트 체험 공간'
                    : `${principal.displayName || principal.username}님의 공간`}
                </h1>
              </div>
            </div>
            <div className="admin-session">
              <span>{isGuest ? '임시 게스트' : principal.username}</span>
              <button type="button" onClick={logout} disabled={submitting}>
                {submitting ? '처리 중…' : '로그아웃'}
              </button>
            </div>
          </header>
          {error && <div className="banner error-banner">{error}</div>}
          <ChatWorkspace isGuest={isGuest} />
        </main>
      );
    }
    return (
      <main className="admin-shell">
        <header className="admin-header">
          <div className="admin-brand">
            <div className="mark compact-mark" aria-hidden="true" />
            <div>
              <p className="eyebrow">MODELNARU · ADMIN</p>
              <h1>관리자 공간</h1>
            </div>
          </div>
          <div className="admin-session">
            <span>{principal.username}</span>
            <button type="button" onClick={logout} disabled={submitting}>
              {submitting ? '처리 중…' : '로그아웃'}
            </button>
          </div>
        </header>
        {error && <div className="banner error-banner">{error}</div>}
        <AdminWorkspace />
      </main>
    );
  }

  if (guestEntry)
    return (
      <main className="landing-page n11-entry guest-entry">
        <nav className="guest-entry-navigation" aria-label="진입 화면">
          <Link href="/">← 사용자 로그인으로 돌아가기</Link>
        </nav>
        {guestEnabled ? (
          <section
            id="guest-experience"
            className="portfolio-section guest-portfolio"
            aria-labelledby="guest-title"
          >
            <div className="guest-story">
              <p className="eyebrow">LIVE DEMO · ISOLATED GUEST SESSION</p>
              <h1 id="guest-title" className="guest-title">
                <span>모델을 만나보세요</span>
                <span>나만의 임시 대화 공간</span>
              </h1>
              <p>
                코드를 입력하면 다른 방문자와 분리된 임시 대화 공간이
                만들어지고, 관리자가 허용한 모델과 횟수 안에서 실제 채팅 기능을
                체험할 수 있습니다.
              </p>
              <div className="guest-principles">
                <div>
                  <strong>독립 세션</strong>
                  <span>다른 게스트의 대화와 파일에 접근할 수 없습니다.</span>
                </div>
                <div>
                  <strong>제한된 권한</strong>
                  <span>허용 모델·일일 요청·동시 세션 제한을 적용합니다.</span>
                </div>
                <div>
                  <strong>자동 정리</strong>
                  <span>
                    로그아웃하거나 만료되면 임시 대화와 파일을 삭제합니다.
                  </span>
                </div>
              </div>
            </div>
            <form className="guest-demo-card" onSubmit={joinGuest}>
              <p className="card-label">GUEST ACCESS</p>
              <h3>{guestEnabled ? '게스트 채팅 시작' : '현재 체험 준비 중'}</h3>
              <p>
                {guestEnabled
                  ? '공유받은 게스트 코드를 입력하면 바로 임시 작업공간으로 이동합니다.'
                  : '관리자가 게스트 체험을 활성화하면 이곳에서 코드를 입력할 수 있습니다.'}
              </p>
              <label htmlFor="guest-code">게스트 코드</label>
              <input
                id="guest-code"
                aria-invalid={invalidGuest || undefined}
                aria-describedby={
                  invalidGuest && guestError ? 'guest-error' : undefined
                }
                onChange={() => {
                  setGuestError('');
                  setInvalidGuest(false);
                }}
                name="accessCode"
                type="password"
                autoComplete="off"
                minLength={6}
                maxLength={128}
                disabled={!guestEnabled || checking}
                required
              />
              {guestError && (
                <p id="guest-error" className="form-error" role="alert">
                  {guestError}
                </p>
              )}
              <button
                type="submit"
                disabled={!guestEnabled || checking || submitting}
              >
                {submitting ? '공간 만드는 중…' : '게스트로 체험하기'}
              </button>
              <small>
                대화 내용은 외부 AI 제공자에게 전송될 수 있으며 민감한 정보는
                입력하지 마세요.
              </small>
            </form>
          </section>
        ) : (
          <section
            className="guest-unavailable"
            aria-labelledby="guest-disabled-title"
          >
            <h1 id="guest-disabled-title">
              현재 게스트 체험을 이용할 수 없습니다
            </h1>
            <p>관리자가 체험을 활성화한 뒤 다시 방문해 주세요.</p>
          </section>
        )}
        <GuestShowcase />
      </main>
    );

  return (
    <main
      className={`landing-page n11-entry${loginMode === 'admin' ? ' admin-login-entry' : ''}`}
    >
      <section className="shell landing-hero">
        {loginMode === 'user' && (
          <div className="brand-panel" aria-labelledby="page-title">
            <div className="mark" aria-hidden="true" />
            <p className="eyebrow">MODELNARU · SELF-HOSTED AI WORKSPACE</p>
            <h1 id="page-title" className="landing-title">
              <span>여러 모델로 건너가는</span>
              <span>하나의 대화 공간</span>
            </h1>
            <p className="lead">
              등록된 AI 제공자와 모델을 한곳에서 관리하고,
              <br />
              계정별로 분리된 대화를 이어갑니다.
            </p>
            <div className="landing-actions">
              {guestEnabled && <Link href="/guest">게스트 체험</Link>}
            </div>
            <div className="security-note">
              <span className="status-dot" /> 공개 회원가입 없이 관리자가 계정과
              모델 권한을 관리합니다.
            </div>
          </div>
        )}

        <section className="auth-panel" aria-live="polite">
          {checking ? (
            <div className="auth-card loading-card" role="status">
              <span className="spinner" /> 세션 확인 중
            </div>
          ) : (
            <form
              key={`${loginMode}-${adminStep}`}
              className={`auth-card auth-${loginMode}`}
              onSubmit={login}
            >
              {loginMode === 'admin' && (
                <div className="mark compact-mark" aria-hidden="true" />
              )}
              <p className="card-label">
                {loginMode === 'admin' ? 'ADMIN SIGN IN' : 'USER SIGN IN'}
              </p>
              <LoginHeading>
                {loginMode === 'admin'
                  ? totpStep
                    ? '2단계 인증'
                    : '관리자 로그인'
                  : '사용자 로그인'}
              </LoginHeading>
              <p className="card-copy">
                {loginMode === 'admin'
                  ? totpStep
                    ? '인증 앱에 표시된 6자리 코드를 입력하세요. 5분 안에 인증을 완료해 주세요.'
                    : '관리자 ID와 비밀번호를 확인한 뒤 인증 앱 코드를 입력합니다.'
                  : '관리자가 등록한 사용자 계정으로 로그인하세요.'}
              </p>

              {!totpStep && (
                <>
                  <label htmlFor="username">
                    {loginMode === 'admin' ? '관리자 ID' : '사용자 ID'}
                  </label>
                  <input
                    id="username"
                    aria-invalid={
                      (!!error && invalidLogin === 'credentials') || undefined
                    }
                    aria-describedby={
                      !!error && invalidLogin === 'credentials'
                        ? 'login-error'
                        : undefined
                    }
                    name="username"
                    onChange={() => {
                      setError('');
                      setInvalidLogin(null);
                    }}
                    type="text"
                    autoComplete="username"
                    disabled={submitting}
                    autoFocus={loginMode === 'admin'}
                    minLength={3}
                    maxLength={64}
                    required
                  />

                  <label htmlFor="password">비밀번호</label>
                  <input
                    id="password"
                    aria-invalid={
                      (!!error && invalidLogin === 'credentials') || undefined
                    }
                    aria-describedby={
                      !!error && invalidLogin === 'credentials'
                        ? 'login-error'
                        : undefined
                    }
                    name="password"
                    onChange={() => {
                      setError('');
                      setInvalidLogin(null);
                    }}
                    type="password"
                    autoComplete="current-password"
                    disabled={submitting}
                    maxLength={1024}
                    required
                  />
                </>
              )}

              {totpStep && (
                <div className="auth-totp-slot">
                  <label htmlFor="totp">인증 앱 코드</label>
                  <input
                    id="totp"
                    aria-invalid={
                      (!!error && invalidLogin === 'totp') || undefined
                    }
                    aria-describedby={
                      !!error && invalidLogin === 'totp'
                        ? 'login-error'
                        : undefined
                    }
                    ref={totpInput}
                    name="totp"
                    onChange={() => {
                      setError('');
                      setInvalidLogin(null);
                    }}
                    className="totp-input"
                    type="text"
                    autoComplete="one-time-code"
                    disabled={submitting}
                    autoFocus
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    placeholder="000000"
                    required
                  />
                </div>
              )}
              <div className="auth-error-slot">
                {error && (
                  <p id="login-error" className="form-error" role="alert">
                    {error}
                  </p>
                )}
              </div>
              <button type="submit" disabled={submitting}>
                {submitting
                  ? '확인 중…'
                  : totpStep
                    ? '인증하고 로그인'
                    : '로그인'}
              </button>
              {totpStep && (
                <button
                  className="auth-step-back"
                  type="button"
                  onClick={restartAdminLogin}
                  disabled={submitting}
                >
                  계정 다시 입력
                </button>
              )}
            </form>
          )}
          {loginMode === 'admin' && (
            <nav className="admin-login-navigation" aria-label="진입 화면">
              <Link href="/">사용자 로그인으로 돌아가기</Link>
            </nav>
          )}
        </section>
      </section>
    </main>
  );
}
