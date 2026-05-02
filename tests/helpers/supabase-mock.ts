import { vi } from 'vitest'

/**
 * Creates a chainable Supabase query mock.
 *
 * Usage:
 *   const { chain, mockFrom } = makeSupabaseMock({ data: row, error: null })
 *   vi.mocked(createAdminClient).mockReturnValue({ from: mockFrom } as any)
 */
export function makeSupabaseMock(resolvedWith: { data: unknown; error: unknown }) {
  const chain: Record<string, ReturnType<typeof vi.fn>> = {
    select:   vi.fn().mockReturnThis(),
    eq:       vi.fn().mockReturnThis(),
    neq:      vi.fn().mockReturnThis(),
    in:       vi.fn().mockReturnThis(),
    not:      vi.fn().mockReturnThis(),
    is:       vi.fn().mockReturnThis(),
    order:    vi.fn().mockReturnThis(),
    limit:    vi.fn().mockReturnThis(),
    insert:   vi.fn().mockReturnThis(),
    update:   vi.fn().mockReturnThis(),
    delete:   vi.fn().mockReturnThis(),
    upsert:   vi.fn().mockReturnThis(),
    single:   vi.fn().mockResolvedValue(resolvedWith),
    maybeSingle: vi.fn().mockResolvedValue(resolvedWith),
  }

  // Make chain thenable so `await supabase.from(...).select(...)` resolves
  // when no terminal method (.single / .maybeSingle) is called
  ;(chain as any).then = (resolve: (v: unknown) => void) => resolve(resolvedWith)

  const mockFrom = vi.fn().mockReturnValue(chain)
  return { chain, mockFrom }
}

/** Shared test user fixture */
export const mockViewer = {
  id: '00000000-0000-0000-0000-000000000002',
  email: 'devviewer@chefhub.local',
  profile: {
    id: '00000000-0000-0000-0000-000000000002',
    role: 'viewer' as const,
    username: 'devviewer',
    display_name: 'Dev Viewer',
    avatar_url: null,
    bio: null,
    quest_opted_in: null,
    created_at: '2026-01-01T00:00:00Z',
  },
  chef: null,
}

export const mockChef = {
  id: '00000000-0000-0000-0000-000000000001',
  email: 'devchef@chefhub.local',
  profile: {
    id: '00000000-0000-0000-0000-000000000001',
    role: 'chef' as const,
    username: 'devchef',
    display_name: 'Dev Chef',
    avatar_url: null,
    bio: null,
    quest_opted_in: null,
    created_at: '2026-01-01T00:00:00Z',
  },
  chef: {
    id: '00000000-0000-0000-0000-000000000001',
    slug: 'dev-chef',
    stripe_account_id: 'acct_test123',
    instagram_handle: null,
    tiktok_handle: null,
    youtube_handle: null,
  },
}
