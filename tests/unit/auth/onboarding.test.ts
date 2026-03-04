import { describe, it, expect, vi, beforeEach } from 'vitest';
import { POST } from '@/app/api/onboarding/route';

// ─── Mocks ───────────────────────────────────────────────────────────────────

vi.mock('@/lib/prisma', () => ({
  prisma: {
    profile: { findUnique: vi.fn() },
    languageProfile: { upsert: vi.fn() },
  },
}));

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}));

import { prisma } from '@/lib/prisma';
import { createClient } from '@/lib/supabase/server';

// ─── Helpers ─────────────────────────────────────────────────────────────────

const mockGetUser = vi.fn();

const VALID_BODY = { gender: 'FEMALE', level: 'B1', objective: 'GRAMMAR' };

function makeRequest(body: unknown) {
  return new Request('http://localhost/api/onboarding', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(createClient).mockResolvedValue({
    auth: { getUser: mockGetUser },
  } as never);
});

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('POST /api/onboarding', () => {
  it('returns 401 if the user is not authenticated', async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } });

    const res = await POST(makeRequest(VALID_BODY));

    expect(res.status).toBe(401);
    expect(await res.json()).toMatchObject({ error: 'Unauthorized' });
  });

  it('returns 400 if the enum values are not valid', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'user-1' } } });

    const res = await POST(makeRequest({ gender: 'ALIEN', level: 'Z9', objective: 'FLYING' }));

    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({ error: 'Invalid input' });
  });

  it('returns 404 if no Prisma profile exists for this user', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'user-1' } } });
    vi.mocked(prisma.profile.findUnique).mockResolvedValue(null);

    const res = await POST(makeRequest(VALID_BODY));

    expect(res.status).toBe(404);
    expect(await res.json()).toMatchObject({ error: 'Profile not found' });
  });

  it('returns 200 and creates the language profile on first onboarding', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'user-1' } } });
    vi.mocked(prisma.profile.findUnique).mockResolvedValue({ id: 'profile-1' } as never);
    const fakeLanguageProfile = { id: 'lp-1', profileId: 'profile-1', gender: 'FEMALE', level: 'B1', objective: 'GRAMMAR' };
    vi.mocked(prisma.languageProfile.upsert).mockResolvedValue(fakeLanguageProfile as never);

    const res = await POST(makeRequest(VALID_BODY));

    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ languageProfile: fakeLanguageProfile });
  });

  it('returns 200 and updates the language profile if it already exists', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'user-1' } } });
    vi.mocked(prisma.profile.findUnique).mockResolvedValue({ id: 'profile-1' } as never);
    vi.mocked(prisma.languageProfile.upsert).mockResolvedValue({} as never);

    await POST(makeRequest({ gender: 'MALE', level: 'C1', objective: 'CONFIDENCE' }));

    // update must include the new values so re-onboarding changes the profile
    expect(vi.mocked(prisma.languageProfile.upsert)).toHaveBeenCalledWith(
      expect.objectContaining({
        update: { gender: 'MALE', level: 'C1', objective: 'CONFIDENCE' },
      })
    );
  });
});
