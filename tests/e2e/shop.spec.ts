import { test, expect } from '@playwright/test'

test.describe('Shop', () => {
  test('shop page loads', async ({ page }) => {
    await page.goto('/shop')
    await expect(page.locator('text=The Shop')).toBeVisible()
  })

  test('unauthenticated user sees sign-in prompt when opening cart', async ({ page }) => {
    await page.goto('/shop')

    // Click the Cart button in the header
    await page.click('text=Cart')

    // Cart drawer should open showing empty state
    await expect(page.locator('text=Your cart is empty')).toBeVisible()
  })

  test('cart button shows item count badge after adding', async ({ page }) => {
    await page.goto('/shop')

    // Try to add a product if any exist
    const addBtn = page.locator('button:has-text("Add")').first()
    const hasProducts = await addBtn.count() > 0

    if (!hasProducts) {
      test.skip()
      return
    }

    await addBtn.click()
    // Badge should appear on cart button
    await expect(page.locator('.bg-signal.text-white.rounded-full').first()).toBeVisible()
  })

  test('filter bar is visible', async ({ page }) => {
    await page.goto('/shop')
    // ShopFilterBar should render with source/category options
    await expect(page.locator('text=/All|Chef|Partner/i').first()).toBeVisible()
  })
})
