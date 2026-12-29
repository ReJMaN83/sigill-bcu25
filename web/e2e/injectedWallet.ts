// An external wallet with a random test key, which the page finds in the same way as a browser extension.
import type { Page } from '@playwright/test'
import { numberToHex, type Hex } from 'viem'
import { generatePrivateKey, privateKeyToAccount, type PrivateKeyAccount } from 'viem/accounts'
import { baseSepolia } from 'viem/chains'

interface WalletRequest {
  method: string
  params: [Hex, string]
}

export async function injectWallet(page: Page) {
  const account = privateKeyToAccount(generatePrivateKey())
  // The key stays in the test. The page can only send requests, as to a real wallet.
  await page.exposeFunction('sendToWallet', (request: WalletRequest) => answerRequest(account, request))
  await page.addInitScript(announceWallet)
}

function answerRequest(account: PrivateKeyAccount, { method, params }: WalletRequest) {
  switch (method) {
    case 'eth_requestAccounts':
    case 'eth_accounts':
      return [account.address]
    case 'eth_chainId':
      return numberToHex(baseSepolia.id)
    case 'personal_sign':
      return account.signMessage({ message: { raw: params[0] } })
    case 'eth_signTypedData_v4':
      return account.signTypedData(JSON.parse(params[1]))
    default:
      throw new Error(`The test wallet does not support ${method}`)
  }
}

// Runs in the page. Like an extension, the wallet sets window.ethereum and announces itself (EIP-6963).
function announceWallet() {
  const { sendToWallet } = window as unknown as { sendToWallet: (request: unknown) => Promise<unknown> }
  const provider = { request: sendToWallet, on: () => {}, removeListener: () => {} }
  Object.assign(window, { ethereum: provider })
  const info = { uuid: crypto.randomUUID(), name: 'Test Wallet', icon: 'data:image/svg+xml,<svg/>', rdns: 'test.wallet' }
  const announce = () =>
    window.dispatchEvent(new CustomEvent('eip6963:announceProvider', { detail: Object.freeze({ info, provider }) }))
  window.addEventListener('eip6963:requestProvider', announce)
  announce()
}
