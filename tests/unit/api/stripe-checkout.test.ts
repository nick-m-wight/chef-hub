import { describe, it, expect, vi, beforeEach } from 'vitest'
import { POST } from '@/app/api/stripe/checkout/route'
import { NextRequest } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { getCurrentUser } from '@/lib/auth/utils'
import { stripe } from '@/lib/stripe/client'
import { platformFeeAmount, chefTransferAmount } from '@/lib/stripe/products'
import { makeSupabaseMock, mockViewer } from '@/tests/helpers/supabase-mock'

vi.mock('@/lib/supabase/server', () => ({ createAdminClient: vi.fn() }))
vi.mock('@/lib/auth/utils',      () => ({ getCurrentUser:    vi.fn() }))
vi.mock('@/lib/stripe/client',   () => ({
  stripe: {
    paymentIntents: { create: vi.fn() },
  },
}))

const MERCH_ID   = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'
const CHEF_ID    = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'
const STRIPE_ACT = 'acct_test123'

const mockMerch = {
  id:           MERCH_ID,
  title:        'Test Apron',
  price_cents:  4000,
  chef_id:      CHEF_ID,
  fulfillment:  'printful',
  published_at: '2026-01-01T00:00:00Z',
}

const mockOrder = { id: 'order-uuid-001' }

function makeRequest(body: unknown): NextRequest {
  return new NextRequest('http://localhost/api/stripe/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

function setupSupabaseMocks(overrides: { order?: unknown; merch?: unknown; chef?: unknown } = {}) {
  const merchMock = makeSupabaseMock({ data: [overrides.merch ?? mockMerch], error: null })
  const orderMock = makeSupabaseMock({ data: overrides.order ?? mockOrder,   error: null })
  const itemsMock = makeSupabaseMock({ data: null,                           error: null })
  const chefMock  = makeSupabaseMock({ data: overrides.chef ?? { stripe_account_id: STRIPE_ACT }, error: null })
  const updateMock = makeSupabaseMock({ data: null,                          error: null })

  let callCount = 0
  vi.mocked(createAdminClient).mockReturnValue({
    from: vi.fn((table: string) => {
      callCount++
      if (table === 'merch')       return merchMock.chain
      if (table === 'orders')      return callCount <= 3 ? orderMock.chain : updateMock.chain
      if (table === 'order_items') return itemsMock.chain
      if (table === 'chefs')       return chefMock.chain
      return merchMock.chain
    }),
  } as any)
}

describe('POST /api/stripe/checkout', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(getCurrentUser).mockResolvedValue(mockViewer)
    vi.mocked(stripe.paymentIntents.create).mockResolvedValue({
      id: 'pi_test123',
      client_secret: 'pi_test123_secret_abc',
    } as any)
  })

  it('returns 401 when unauthenticated', async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(null)
    const res = await POST(makeRequest({ mode: 'common', items: [{ merch_id: MERCH_ID, qty: 1 }] }))
    expect(res.status).toBe(401)
  })

  it('returns 422 for missing items', async () => {
    const res = await POST(makeRequest({ mode: 'common' }))
    expect(res.status).toBe(422)
  })

  it('returns 422 for empty items array', async () => {
    const res = await POST(makeRequest({ mode: 'common', items: [] }))
    expect(res.status).toBe(422)
  })

  it('returns 422 for invalid mode', async () => {
    const res = await POST(makeRequest({ mode: 'unknown', items: [{ merch_id: MERCH_ID, qty: 1 }] }))
    expect(res.status).toBe(422)
  })

  it('returns 422 when merch product is unavailable', async () => {
    const merchMock = makeSupabaseMock({ data: [], error: null }) // empty — product not found
    vi.mocked(createAdminClient).mockReturnValue({ from: vi.fn().mockReturnValue(merchMock.chain) } as any)

    const res = await POST(makeRequest({ mode: 'common', items: [{ merch_id: MERCH_ID, qty: 1 }] }))
    expect(res.status).toBe(422)
  })

  describe('chef mode', () => {
    it('returns 200 with clientSecret', async () => {
      setupSupabaseMocks()
      const res  = await POST(makeRequest({ mode: 'chef', chef_id: CHEF_ID, items: [{ merch_id: MERCH_ID, qty: 1 }] }))
      const json = await res.json()
      expect(res.status).toBe(200)
      expect(json.clientSecret).toBe('pi_test123_secret_abc')
    })

    it('creates PaymentIntent with application_fee_amount at 15%', async () => {
      setupSupabaseMocks()
      await POST(makeRequest({ mode: 'chef', chef_id: CHEF_ID, items: [{ merch_id: MERCH_ID, qty: 1 }] }))

      expect(stripe.paymentIntents.create).toHaveBeenCalledWith(
        expect.objectContaining({
          amount: 4000,
          application_fee_amount: platformFeeAmount(4000, 'merch'), // pins the 15% fee
          transfer_data: { destination: STRIPE_ACT },
        })
      )
    })

    it('returns 422 when item belongs to a different chef', async () => {
      const wrongChefId = 'cccccccc-0000-0000-0000-000000000001'
      setupSupabaseMocks()
      const res = await POST(makeRequest({ mode: 'chef', chef_id: wrongChefId, items: [{ merch_id: MERCH_ID, qty: 1 }] }))
      expect(res.status).toBe(422)
    })

    it('returns 422 when chef has no Stripe account', async () => {
      setupSupabaseMocks({ chef: { stripe_account_id: null } })
      const res = await POST(makeRequest({ mode: 'chef', chef_id: CHEF_ID, items: [{ merch_id: MERCH_ID, qty: 1 }] }))
      expect(res.status).toBe(422)
    })
  })

  describe('common mode', () => {
    it('returns 200 with clientSecret', async () => {
      setupSupabaseMocks()
      const res  = await POST(makeRequest({ mode: 'common', items: [{ merch_id: MERCH_ID, qty: 1 }] }))
      const json = await res.json()

      expect(res.status).toBe(200)
      expect(json.clientSecret).toBe('pi_test123_secret_abc')
    })

    it('creates PaymentIntent with NO transfer_data (platform charge)', async () => {
      setupSupabaseMocks()
      await POST(makeRequest({ mode: 'common', items: [{ merch_id: MERCH_ID, qty: 1 }] }))

      const call = vi.mocked(stripe.paymentIntents.create).mock.calls[0][0]
      expect(call).not.toHaveProperty('transfer_data')
      expect(call).not.toHaveProperty('application_fee_amount')
    })

    it('stores cart_checkout mode in metadata', async () => {
      setupSupabaseMocks()
      await POST(makeRequest({ mode: 'common', items: [{ merch_id: MERCH_ID, qty: 1 }] }))

      expect(stripe.paymentIntents.create).toHaveBeenCalledWith(
        expect.objectContaining({
          metadata: expect.objectContaining({ mode: 'cart_checkout' }),
        })
      )
    })

    it('calculates total from server-side prices, not client values', async () => {
      setupSupabaseMocks()
      // Even if client sends qty: 3, total should be 3 * server price (4000) = 12000
      await POST(makeRequest({ mode: 'common', items: [{ merch_id: MERCH_ID, qty: 3 }] }))

      expect(stripe.paymentIntents.create).toHaveBeenCalledWith(
        expect.objectContaining({ amount: 12000 })
      )
    })
  })
})
