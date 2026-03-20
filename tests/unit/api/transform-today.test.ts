import { describe, it, expect, vi, beforeEach } from 'vitest'
import { GET } from '@/app/api/transform/today/route'
import { createAdminClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/auth/utils'
import { makeSupabaseMock, mockViewer } from '@/tests/helpers/supabase-mock'

vi.mock('@/lib/supabase/server', () => ({ createAdminClient: vi.fn() }))
vi.mock('@/lib/auth/utils',      () => ({ getCurrentUser:    vi.fn() }))

describe('GET /api/transform/today', () => {
  beforeEach(() => {
    vi.mocked(getCurrentUser).mockResolvedValue(mockViewer)
  })

  it('returns 401 when unauthenticated', async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(null)
    const res = await GET()
    expect(res.status).toBe(401)
    expect(await res.json()).toMatchObject({ error: 'Unauthorized' })
  })

  it('returns profile, logs, and pointsUsed', async () => {
    const profile = { daily_points_budget: 30, current_weight_lbs: 180, goal_weight_lbs: 160, is_challenge_participant: false }
    const logs = [
      { id: 'log-1', meal_type: 'breakfast', food_name: 'Eggs', recipe_id: null, servings: 1, calories: 140, protein_g: 12, fat_g: 9, points: 5, created_at: '' },
      { id: 'log-2', meal_type: 'lunch',     food_name: 'Chicken', recipe_id: null, servings: 1, calories: 120, protein_g: 22, fat_g: 3, points: 2, created_at: '' },
    ]

    let callCount = 0
    const profileMock = makeSupabaseMock({ data: profile, error: null })
    const logsMock    = makeSupabaseMock({ data: logs,    error: null })

    vi.mocked(createAdminClient).mockReturnValue({
      from: vi.fn((table: string) => {
        callCount++
        return callCount === 1 ? profileMock.chain : logsMock.chain
      }),
    } as any)

    const res  = await GET()
    const json = await res.json()

    expect(res.status).toBe(200)
    expect(json.profile).toEqual(profile)
    expect(json.logs).toHaveLength(2)
    expect(json.pointsUsed).toBe(7) // 5 + 2
    expect(json.today).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })

  it('returns pointsUsed of 0 when no logs exist', async () => {
    const profileMock = makeSupabaseMock({ data: { daily_points_budget: 26 }, error: null })
    const logsMock    = makeSupabaseMock({ data: [],   error: null })

    let callCount = 0
    vi.mocked(createAdminClient).mockReturnValue({
      from: vi.fn(() => {
        callCount++
        return callCount === 1 ? profileMock.chain : logsMock.chain
      }),
    } as any)

    const res  = await GET()
    const json = await res.json()

    expect(res.status).toBe(200)
    expect(json.pointsUsed).toBe(0)
    expect(json.logs).toHaveLength(0)
  })

  it('returns null profile when none exists', async () => {
    const profileMock = makeSupabaseMock({ data: null, error: null })
    const logsMock    = makeSupabaseMock({ data: [],   error: null })

    let callCount = 0
    vi.mocked(createAdminClient).mockReturnValue({
      from: vi.fn(() => {
        callCount++
        return callCount === 1 ? profileMock.chain : logsMock.chain
      }),
    } as any)

    const res  = await GET()
    const json = await res.json()

    expect(res.status).toBe(200)
    expect(json.profile).toBeNull()
  })

  it('sets Cache-Control: no-store header', async () => {
    const profileMock = makeSupabaseMock({ data: null, error: null })
    const logsMock    = makeSupabaseMock({ data: [],   error: null })

    let callCount = 0
    vi.mocked(createAdminClient).mockReturnValue({
      from: vi.fn(() => {
        callCount++
        return callCount === 1 ? profileMock.chain : logsMock.chain
      }),
    } as any)

    const res = await GET()
    expect(res.headers.get('cache-control')).toBe('no-store')
  })
})
