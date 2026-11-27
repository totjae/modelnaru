import type { LoadedConfig } from '@modelnaru/config';
import { HttpException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';

import {
  AuthController,
  ADMIN_CHALLENGE_COOKIE,
} from '../src/auth.controller.js';
import { AuthError, type AuthService } from '../src/auth.service.js';

const loadedConfig = {
  config: {
    security: { cookieSameSite: 'lax', cookieSecure: true },
  },
} as LoadedConfig;

function response() {
  return {
    clearCookie: vi.fn(),
    cookie: vi.fn(),
    setHeader: vi.fn(),
  };
}

describe('AuthController', () => {
  it('issues only a narrow HttpOnly challenge cookie after password verification', async () => {
    const expiresAt = new Date(Date.now() + 300_000);
    const auth = {
      startAdminLogin: vi
        .fn()
        .mockResolvedValue({ challengeToken: 'opaque-challenge', expiresAt }),
    };
    const target = response();
    const controller = new AuthController(
      auth as unknown as AuthService,
      loadedConfig,
    );
    const body = await controller.startAdminLogin(
      { username: 'admin', password: 'correct-password' },
      {
        headers: {
          'user-agent': 'test',
          cookie: ADMIN_CHALLENGE_COOKIE + '=old',
        },
        ip: '203.0.113.10',
      },
      target,
    );
    expect(body).toEqual({
      nextStep: 'totp',
      expiresAt: expiresAt.toISOString(),
    });
    expect(auth.startAdminLogin).toHaveBeenCalledWith(
      {
        username: 'admin',
        password: 'correct-password',
        ipAddress: '203.0.113.10',
        userAgent: 'test',
      },
      'old',
    );
    expect(target.cookie).toHaveBeenCalledOnce();
    expect(target.cookie).toHaveBeenCalledWith(
      ADMIN_CHALLENGE_COOKIE,
      'opaque-challenge',
      expect.objectContaining({
        httpOnly: true,
        secure: true,
        sameSite: 'strict',
        path: '/api/auth/admin-login',
      }),
    );
    expect(target.cookie.mock.calls[0]?.[2].maxAge).toBeLessThanOrEqual(
      300_000,
    );
    expect(target.cookie.mock.calls[0]?.[2]).not.toHaveProperty('domain');
    expect(target.setHeader).toHaveBeenCalledWith('Cache-Control', 'no-store');
  });

  it('requires valid first-stage input and clears the previous challenge on failure', async () => {
    const auth = { startAdminLogin: vi.fn(), cancelAdminLogin: vi.fn() };
    const target = response();
    const controller = new AuthController(
      auth as unknown as AuthService,
      loadedConfig,
    );
    await expect(
      controller.startAdminLogin(
        { username: 'admin', password: 'password', totp: '123456' },
        { headers: {} },
        target,
      ),
    ).rejects.toBeInstanceOf(HttpException);
    expect(auth.startAdminLogin).not.toHaveBeenCalled();
    expect(target.clearCookie).toHaveBeenCalledWith(
      ADMIN_CHALLENGE_COOKIE,
      expect.objectContaining({ path: '/api/auth/admin-login' }),
    );
  });

  it('issues session cookies only after code confirmation and clears the challenge', async () => {
    const auth = {
      completeAdminLogin: vi.fn().mockResolvedValue({
        principal: { type: 'admin', username: 'admin' },
        sessionToken: 'session',
        csrfToken: 'csrf',
        absoluteExpiresAt: new Date(Date.now() + 60_000),
        idleExpiresAt: new Date(Date.now() + 60_000),
      }),
    };
    const target = response();
    const controller = new AuthController(
      auth as unknown as AuthService,
      loadedConfig,
    );
    await expect(
      controller.completeAdminLogin(
        { totp: '123456' },
        {
          headers: {
            cookie: ADMIN_CHALLENGE_COOKIE + '=opaque',
            'user-agent': 'test',
          },
          ip: '203.0.113.10',
        },
        target,
      ),
    ).resolves.toMatchObject({ principal: { type: 'admin' } });
    expect(auth.completeAdminLogin).toHaveBeenCalledWith({
      challengeToken: 'opaque',
      totp: '123456',
      ipAddress: '203.0.113.10',
      userAgent: 'test',
    });
    expect(target.cookie.mock.calls.map((call) => String(call[0]))).toEqual([
      'modelnaru_session',
      'modelnaru_csrf',
    ]);
    expect(target.clearCookie).toHaveBeenCalledWith(
      ADMIN_CHALLENGE_COOKIE,
      expect.objectContaining({
        httpOnly: true,
        sameSite: 'strict',
        path: '/api/auth/admin-login',
      }),
    );
  });

  it.each(['', '12345', 'abcdef'])(
    'does not confirm malformed code %j',
    async (totp) => {
      const auth = { completeAdminLogin: vi.fn() };
      const target = response();
      const controller = new AuthController(
        auth as unknown as AuthService,
        loadedConfig,
      );
      await expect(
        controller.completeAdminLogin({ totp }, { headers: {} }, target),
      ).rejects.toBeInstanceOf(HttpException);
      expect(auth.completeAdminLogin).not.toHaveBeenCalled();
      expect(target.cookie).not.toHaveBeenCalled();
    },
  );

  it.each([
    ['AUTH_INVALID_CREDENTIALS', 401, false],
    ['AUTH_CHALLENGE_REQUIRED', 401, true],
    ['AUTH_RATE_LIMITED', 429, true],
  ] as const)(
    'handles confirmation failure %s without issuing a session',
    async (code, status, clear) => {
      const auth = {
        completeAdminLogin: vi
          .fn()
          .mockRejectedValue(
            new AuthError(
              code,
              status,
              'safe error',
              status === 429 ? 30 : undefined,
            ),
          ),
      };
      const target = response();
      const controller = new AuthController(
        auth as unknown as AuthService,
        loadedConfig,
      );
      await expect(
        controller.completeAdminLogin(
          { totp: '123456' },
          { headers: {} },
          target,
        ),
      ).rejects.toBeInstanceOf(HttpException);
      expect(target.cookie).not.toHaveBeenCalled();
      expect(target.clearCookie).toHaveBeenCalledTimes(clear ? 1 : 0);
      if (status === 429)
        expect(target.setHeader).toHaveBeenCalledWith('Retry-After', '30');
    },
  );

  it('cancels only the pending challenge without logging out an existing session', () => {
    const auth = { cancelAdminLogin: vi.fn() };
    const target = response();
    const controller = new AuthController(
      auth as unknown as AuthService,
      loadedConfig,
    );
    controller.cancelAdminLogin(
      {
        headers: {
          cookie:
            ADMIN_CHALLENGE_COOKIE + '=opaque; modelnaru_session=existing',
        },
      },
      target,
    );
    expect(auth.cancelAdminLogin).toHaveBeenCalledWith('opaque');
    expect(target.clearCookie).toHaveBeenCalledOnce();
    expect(target.clearCookie.mock.calls[0]?.[0]).toBe(ADMIN_CHALLENGE_COOKIE);
    expect(target.cookie).not.toHaveBeenCalled();
  });
  it('sets secure host-only session and CSRF cookies after login', async () => {
    const absoluteExpiresAt = new Date(Date.now() + 86_400_000);
    const auth = {
      login: vi.fn((input: unknown) => {
        void input;
        return Promise.resolve({
          absoluteExpiresAt,
          csrfToken: 'csrf-token',
          idleExpiresAt: new Date(Date.now() + 3_600_000),
          principal: { type: 'admin', username: 'admin' },
          row: {},
          sessionToken: 'session-token',
        });
      }),
    };
    const controller = new AuthController(
      auth as unknown as AuthService,
      loadedConfig,
    );
    const target = response();

    await expect(
      controller.login(
        {
          password: 'correct-password',
          totp: '123456',
          username: 'admin',
        },
        { headers: { 'user-agent': 'test' }, ip: '203.0.113.10' },
        target,
      ),
    ).resolves.toMatchObject({
      principal: { type: 'admin', username: 'admin' },
    });
    expect(target.cookie).toHaveBeenNthCalledWith(
      1,
      'modelnaru_session',
      'session-token',
      expect.objectContaining({
        httpOnly: true,
        path: '/',
        sameSite: 'lax',
        secure: true,
      }),
    );
    expect(target.cookie.mock.calls[0]?.[2]).not.toHaveProperty('domain');
    expect(target.setHeader).toHaveBeenCalledWith('Cache-Control', 'no-store');
    expect(target.cookie).toHaveBeenNthCalledWith(
      2,
      'modelnaru_csrf',
      'csrf-token',
      expect.objectContaining({
        httpOnly: false,
        path: '/',
        sameSite: 'lax',
        secure: true,
      }),
    );
  });

  it('accepts a user login without a TOTP field', async () => {
    const auth = {
      login: vi.fn((input: unknown) => {
        void input;
        return Promise.resolve({
          absoluteExpiresAt: new Date(Date.now() + 86_400_000),
          csrfToken: 'csrf-token',
          idleExpiresAt: new Date(Date.now() + 3_600_000),
          principal: {
            displayName: 'User One',
            id: '10000000-0000-4000-8000-000000000001',
            type: 'user',
            username: 'user1',
          },
          row: {},
          sessionToken: 'session-token',
        });
      }),
    };
    const controller = new AuthController(
      auth as unknown as AuthService,
      loadedConfig,
    );

    await expect(
      controller.login(
        { password: 'correct-password', username: 'user1' },
        { headers: {}, ip: '203.0.113.10' },
        response(),
      ),
    ).resolves.toMatchObject({
      principal: { type: 'user', username: 'user1' },
    });
    expect(auth.login).toHaveBeenCalledWith(
      expect.objectContaining({ username: 'user1' }),
    );
    expect(auth.login.mock.calls[0]?.[0]).not.toHaveProperty('totp');
  });

  it('rejects malformed login input before password verification', async () => {
    const auth = { login: vi.fn() };
    const controller = new AuthController(
      auth as unknown as AuthService,
      loadedConfig,
    );

    await expect(
      controller.login(
        { password: '', totp: 'x', username: 'a' },
        { headers: {} },
        response(),
      ),
    ).rejects.toBeInstanceOf(HttpException);
    expect(auth.login).not.toHaveBeenCalled();
  });

  it('accepts a six-character guest access code', async () => {
    const auth = {
      joinGuest: vi.fn(() =>
        Promise.resolve({
          absoluteExpiresAt: new Date(Date.now() + 86_400_000),
          csrfToken: 'csrf-token',
          idleExpiresAt: new Date(Date.now() + 3_600_000),
          principal: {
            id: '20000000-0000-4000-8000-000000000001',
            type: 'guest',
          },
          row: {},
          sessionToken: 'session-token',
        }),
      ),
    };
    const controller = new AuthController(
      auth as unknown as AuthService,
      loadedConfig,
    );

    await expect(
      controller.guestSession(
        { accessCode: 'abc123' },
        { headers: {}, ip: '203.0.113.10' },
        response(),
      ),
    ).resolves.toMatchObject({ principal: { type: 'guest' } });
    expect(auth.joinGuest).toHaveBeenCalledWith(
      expect.objectContaining({ accessCode: 'abc123' }),
    );
  });

  it('rejects a guest access code shorter than six characters', async () => {
    const auth = { joinGuest: vi.fn() };
    const controller = new AuthController(
      auth as unknown as AuthService,
      loadedConfig,
    );

    await expect(
      controller.guestSession(
        { accessCode: '12345' },
        { headers: {} },
        response(),
      ),
    ).rejects.toBeInstanceOf(HttpException);
    expect(auth.joinGuest).not.toHaveBeenCalled();
  });
});
