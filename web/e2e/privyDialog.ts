// Logs in through Privy's own dialog, as a user does.
import { expect, type Page } from '@playwright/test'

export async function loginAsTestator(page: Page) {
  const { PRIVY_TEST_EMAIL, PRIVY_TEST_CODE } = process.env
  if (!PRIVY_TEST_EMAIL || !PRIVY_TEST_CODE) {
    throw new Error('PRIVY_TEST_EMAIL and PRIVY_TEST_CODE are missing in web/.env.')
  }
  await page.getByRole('button', { name: 'Log in' }).click()
  await page.getByPlaceholder('your@email.com').fill(PRIVY_TEST_EMAIL)
  await page.getByRole('button', { name: 'Submit' }).click()
  // The code has one box per digit, and the focus moves on by itself.
  await page.locator('input[name=code-0]').click()
  await page.keyboard.type(PRIVY_TEST_CODE, { delay: 100 })
  await waitForWallet(page)
}

export async function loginAsWitness(page: Page) {
  await page.getByRole('button', { name: 'Log in' }).click()
  await page.getByRole('button', { name: 'Continue with a wallet' }).click()
  await page.getByRole('button', { name: 'Test Wallet' }).click()
  await waitForWallet(page)
}

async function waitForWallet(page: Page) {
  await expect(page.getByText('Logged in. Your wallet address: 0x')).toBeVisible()
}

// Privy asks the owner of an e-mail wallet to approve each transaction, and then shows a receipt.
export async function approveTransaction(page: Page) {
  await page.getByRole('button', { name: 'Approve', exact: true }).click()
  await page.getByRole('button', { name: 'All Done' }).click()
}
