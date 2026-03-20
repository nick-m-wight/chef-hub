import { test, expect } from '@playwright/test'

/**
 * E2E tests for the Transform food log.
 *
 * Requires:
 *   E2E_VIEWER_EMAIL    — a test viewer account
 *   E2E_VIEWER_PASSWORD — its password
 *
 * Run: npx playwright test tests/e2e/transform-food-log.spec.ts
 */

const EMAIL    = process.env.E2E_VIEWER_EMAIL    ?? ''
const PASSWORD = process.env.E2E_VIEWER_PASSWORD ?? ''

test.describe('Transform — food log', () => {
  test.skip(!EMAIL || !PASSWORD, 'Set E2E_VIEWER_EMAIL and E2E_VIEWER_PASSWORD to run E2E tests')

  test.beforeEach(async ({ page }) => {
    await page.goto('/sign-in')
    await page.fill('input[type="email"]', EMAIL)
    await page.fill('input[type="password"]', PASSWORD)
    await page.click('button[type="submit"]')
    await page.waitForURL('**/dashboard')
  })

  test('transform page loads with points bar', async ({ page }) => {
    await page.goto('/transform')
    await expect(page.locator('text=Today\'s points')).toBeVisible()
  })

  test('can navigate from transform to food log', async ({ page }) => {
    await page.goto('/transform')
    await page.click('text=Log food')
    await expect(page).toHaveURL(/\/transform\/log/)
  })

  test('food search returns results', async ({ page }) => {
    await page.goto('/transform/log')
    await page.fill('input[placeholder*="Search"]', 'chicken')
    await page.waitForSelector('[data-testid="food-result"], .food-result, text=chicken', { timeout: 5000 })
    // Verify at least one result appeared
    const results = page.locator('text=/chicken/i').first()
    await expect(results).toBeVisible()
  })

  test('viewer nav is present on all viewer pages', async ({ page }) => {
    for (const path of ['/dashboard', '/library', '/bookings', '/transform']) {
      await page.goto(path)
      await expect(page.locator('text=Dashboard')).toBeVisible()
      await expect(page.locator('text=Library')).toBeVisible()
      await expect(page.locator('text=Bookings')).toBeVisible()
      await expect(page.locator('text=Transform')).toBeVisible()
    }
  })
})
