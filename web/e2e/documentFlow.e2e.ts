// The full flow against Base Sepolia: register, attest twice, verify, replace and revoke.
import { expect, test } from '@playwright/test'
import { approveTransaction, loginAsTestator } from './privyDialog'
import { openOwnerActions, registerDocument, verifyFile, type TestFile } from './steps'

function createPdf(name: string, content: string): TestFile {
  return { name, mimeType: 'application/pdf', buffer: Buffer.from(`%PDF-1.7\n% ${content}\n%%EOF\n`) }
}

const will = createPdf('will.pdf', 'first version')
const renamedWill = { ...will, name: 'renamed copy.pdf' }
const resavedWill = createPdf('will.pdf', 'first version, saved again')
const newWill = createPdf('new will.pdf', 'second version')

test('a document is registered, verified, replaced and revoked', async ({ browser, page: testator }) => {
  await testator.goto('/register')
  await loginAsTestator(testator)
  const first = await registerDocument(browser, testator, will)

  await verifyFile(browser, renamedWill, first.salt, 'Active')
  const visitor = await verifyFile(browser, resavedWill, first.salt, 'Not found')
  await expect(visitor.getByText('The file has been opened and saved again.')).toBeVisible()

  await openOwnerActions(testator, first.commitment)
  await testator.getByRole('link', { name: 'Replace with a new document' }).click()
  const second = await registerDocument(browser, testator, newWill)
  const reader = await verifyFile(browser, will, first.salt, 'Superseded')
  await reader.getByRole('link', { name: 'See the newer registration' }).click()
  await expect(reader.getByText(second.commitment)).toBeVisible()
  await expect(reader.getByRole('heading', { name: 'Active' })).toBeVisible()

  await openOwnerActions(testator, second.commitment)
  testator.on('dialog', (dialog) => dialog.accept())
  await testator.getByRole('button', { name: 'Revoke' }).click()
  await approveTransaction(testator)
  await verifyFile(browser, newWill, second.salt, 'Revoked')
})
