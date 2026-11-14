import { expect, test } from '@playwright/test'

test('runs the deterministic incident through approval', async ({ page }) => {
  await page.goto('/incidents/INC-904')
  await page.getByRole('button', { name: /Trigger INC-904/i }).click()
  await expect(page.getByTestId('a2ui-metric-card')).toBeVisible({ timeout: 15_000 })
  await expect(page.getByText(/Connection pool exhaustion/)).toBeVisible()
  await expect(page.getByText(/Break-glass rollback approval/)).toBeVisible()
  await page.getByLabel('Canary traffic').fill('50')
  await expect(page.getByText('12/24')).toBeVisible()
  await page.getByRole('button', { name: /Approve & copy/i }).click()
  await expect(page.getByText('MITIGATED', { exact: true })).toBeVisible()
})
