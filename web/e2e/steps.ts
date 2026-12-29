// The steps that the end-to-end test is made of.
import { expect, type Browser, type Page } from '@playwright/test'
import { injectWallet } from './injectedWallet'
import { approveTransaction, loginAsWitness } from './privyDialog'

export interface TestFile {
  name: string
  mimeType: string
  buffer: Buffer
}

// Goes from a selected file to a finished certificate. The testator is already logged in.
export async function registerDocument(browser: Browser, testator: Page, file: TestFile) {
  await testator.getByLabel('Signed and scanned document').setInputFiles(file)
  await testator.getByRole('button', { name: 'Create witness link' }).click()
  const witnessLink = await testator.getByRole('link', { name: '/witness/' }).innerText()
  await Promise.all([signAsWitness(browser, witnessLink), signAsWitness(browser, witnessLink)])

  await testator.getByRole('button', { name: 'Register on Base Sepolia' }).click()
  await approveTransaction(testator)
  const commitment = await readCertificate(testator, 'Commitment (fingerprint of the file and the salt)')
  const salt = await readCertificate(testator, 'Salt')
  await testator.getByRole('button', { name: 'I have saved the certificate' }).click()
  return { commitment, salt }
}

// Each witness has their own browser session and their own wallet.
async function signAsWitness(browser: Browser, witnessLink: string) {
  const witness = await browser.newPage()
  await injectWallet(witness)
  await witness.goto(witnessLink)
  await loginAsWitness(witness)
  await witness.getByRole('button', { name: 'Sign as witness' }).click()
  await expect(witness.getByText('Your signature has been saved')).toBeVisible()
  await witness.close()
}

function readCertificate(page: Page, label: string) {
  return page.locator('.certificate').getByText(label, { exact: true }).locator('+ dd').innerText()
}

export async function verifyFile(browser: Browser, file: TestFile, salt: string, expectedHeading: string) {
  const visitor = await browser.newPage()
  await visitor.goto('/verify')
  await visitor.getByLabel('Registered file').setInputFiles(file)
  await visitor.getByLabel('Salt from the certificate').fill(salt)
  await visitor.getByRole('button', { name: 'Verify the file' }).click()
  await expect(visitor.getByRole('heading', { name: expectedHeading })).toBeVisible()
  return visitor
}

export async function openOwnerActions(owner: Page, commitment: string) {
  await owner.goto(`/verify#commitment=${commitment}`)
  await owner.getByText('Are you the owner?').click()
}
