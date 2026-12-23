import { test, expect } from '@playwright/test'

test('opens app and shows browse', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('Radio')).toBeVisible()
})