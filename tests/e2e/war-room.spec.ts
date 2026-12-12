import { expect, test } from '@playwright/test'

test('runs the deterministic incident through approval', async ({ page }) => {
  const runtimeErrors: string[] = []
  page.on('pageerror', (error) => runtimeErrors.push(error.message))

  await page.goto('/incidents/INC-904')
  await expect(page.getByRole('button', { name: /Trigger INC-904/i })).toBeVisible()
  expect(runtimeErrors).not.toContainEqual(expect.stringMatching(/HTMLElement is not defined/i))
  expect(runtimeErrors).not.toContainEqual(expect.stringMatching(/Switched to client rendering/i))

  await page.getByRole('button', { name: /Trigger INC-904/i }).click()
  await expect(page.getByTestId('a2ui-metric-card')).toBeVisible({ timeout: 15_000 })
  await expect(page.getByText(/Connection pool exhaustion/)).toBeVisible()
  await expect(page.getByText(/Break-glass rollback approval/)).toBeVisible()
  await page.getByLabel('Canary traffic').fill('50')
  await expect(page.getByText('12/24')).toBeVisible()
  await page.getByRole('button', { name: /Approve & copy/i }).click()
  await expect(page.getByText('MITIGATED', { exact: true })).toBeVisible()
})
