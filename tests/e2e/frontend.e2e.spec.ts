import { expect, test } from '@playwright/test'

test.describe('Frontend', () => {
  test('can go on homepage and categories', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle(/SSE Hardware/)
    await expect(page.locator('h1').first()).toBeVisible()
    await expect(page.getByRole('link', { name: 'Categories', exact: true })).toBeVisible()
  })
})
