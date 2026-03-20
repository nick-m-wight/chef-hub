import { describe, it, expect } from 'vitest'
import { chefTransferAmount, platformFeeAmount, REVENUE_SPLITS } from '@/lib/stripe/products'

describe('REVENUE_SPLITS', () => {
  it('all splits sum to 10000 bps (100%)', () => {
    for (const [key, split] of Object.entries(REVENUE_SPLITS)) {
      expect(split.chefBps + split.platformBps).toBe(10000),
        `${key} split does not sum to 10000`
    }
  })

  it('merch chef shop is 85/15', () => {
    expect(REVENUE_SPLITS.merch.chefBps).toBe(8500)
    expect(REVENUE_SPLITS.merch.platformBps).toBe(1500)
  })

  it('merch_common (ChefHub store) is 80/20', () => {
    expect(REVENUE_SPLITS.merch_common.chefBps).toBe(8000)
    expect(REVENUE_SPLITS.merch_common.platformBps).toBe(2000)
  })

  it('common store cut is higher than chef shop cut', () => {
    expect(REVENUE_SPLITS.merch_common.platformBps).toBeGreaterThan(
      REVENUE_SPLITS.merch.platformBps
    )
  })
})

describe('chefTransferAmount', () => {
  it('returns 85% for merch on a $40 sale', () => {
    // $40.00 = 4000 cents → chef gets floor(4000 * 8500 / 10000) = floor(3400) = 3400
    expect(chefTransferAmount(4000, 'merch')).toBe(3400)
  })

  it('returns 80% for merch_common on a $40 sale', () => {
    // floor(4000 * 8000 / 10000) = 3200
    expect(chefTransferAmount(4000, 'merch_common')).toBe(3200)
  })

  it('returns 88% for a tip', () => {
    // floor(1000 * 8800 / 10000) = 880
    expect(chefTransferAmount(1000, 'tip')).toBe(880)
  })

  it('never returns more than the input amount', () => {
    for (const key of Object.keys(REVENUE_SPLITS) as (keyof typeof REVENUE_SPLITS)[]) {
      expect(chefTransferAmount(5000, key)).toBeLessThanOrEqual(5000)
    }
  })

  it('never returns a negative value', () => {
    for (const key of Object.keys(REVENUE_SPLITS) as (keyof typeof REVENUE_SPLITS)[]) {
      expect(chefTransferAmount(0, key)).toBeGreaterThanOrEqual(0)
    }
  })
})

describe('platformFeeAmount', () => {
  it('returns 15% for merch on a $40 sale', () => {
    // floor(4000 * 1500 / 10000) = 600
    expect(platformFeeAmount(4000, 'merch')).toBe(600)
  })

  it('returns 20% for merch_common on a $40 sale', () => {
    // floor(4000 * 2000 / 10000) = 800
    expect(platformFeeAmount(4000, 'merch_common')).toBe(800)
  })

  it('chef amount + platform fee equals input (within 1 cent due to floor)', () => {
    const amount = 9999
    for (const key of Object.keys(REVENUE_SPLITS) as (keyof typeof REVENUE_SPLITS)[]) {
      const chef     = chefTransferAmount(amount, key)
      const platform = platformFeeAmount(amount, key)
      // Sum should be within 1 cent of total due to floor rounding
      expect(chef + platform).toBeGreaterThanOrEqual(amount - 1)
      expect(chef + platform).toBeLessThanOrEqual(amount)
    }
  })
})
