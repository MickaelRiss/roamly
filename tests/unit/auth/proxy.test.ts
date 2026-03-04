import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';
import { proxy } from '@/proxy';

// ─── Mocks ───────────────────────────────────────────────────────────────────

vi.mock('@supabase/ssr', () => ({
  createServerClient: vi.fn(),
}));

import { createServerClient } from '@supabase/ssr';

// ─── Helpers ─────────────────────────────────────────────────────────────────

const mockGetUser = vi.fn();

function makeRequest(path: string) {
  return new NextRequest(`http://localhost${path}`);
}

beforeEach(() => {
  vi.clearAllMocks();
  // Return a minimal fake Supabase client with just what the middleware uses
  vi.mocked(createServerClient).mockReturnValue({
    auth: { getUser: mockGetUser },
  } as never);
});

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('proxy middleware', () => {
  it('redirects unauthenticated users away from protected paths to /login', async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } });

    const res = await proxy(makeRequest('/dashboard'));

    // 307 = Temporary Redirect (Next.js default)
    expect(res.status).toBe(307);
    expect(res.headers.get('location')).toContain('/login');
  });

  it('lets authenticated users through protected paths without redirecting', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'user-1' } } });

    const res = await proxy(makeRequest('/dashboard'));

    expect(res.status).not.toBe(307);
    expect(res.headers.get('location')).toBeNull();
  });

  it('lets anyone through public paths regardless of auth state', async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } });

    // /login and /signup are not in the protected list — no redirect expected
    const loginRes = await proxy(makeRequest('/login'));
    const signupRes = await proxy(makeRequest('/signup'));

    expect(loginRes.headers.get('location')).toBeNull();
    expect(signupRes.headers.get('location')).toBeNull();
  });

  it('protects all declared protected paths', async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } });

    const protectedPaths = ['/dashboard', '/game', '/onboarding', '/test-audio'];

    for (const path of protectedPaths) {
      const res = await proxy(makeRequest(path));
      expect(res.status, `Expected ${path} to redirect`).toBe(307);
    }
  });
});
