// Tests that only the owner's wallet can replace or revoke a record.
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { useConnection } from 'wagmi'
import { expect, test, vi } from 'vitest'
import { OwnerActions } from './OwnerActions'

vi.mock('./wagmiConfig', () => ({ wagmiConfig: {} }))
vi.mock('./LoginPanel', () => ({ LoginPanel: () => 'Login panel' }))
vi.mock('wagmi', () => ({ useConnection: vi.fn() }))

const commitment = `0x${'33'.repeat(32)}` as const
const owner = '0x00000000000000000000000000000000000000A1'
const stranger = '0x00000000000000000000000000000000000000C1'

function renderAs(address: typeof owner | typeof stranger | undefined) {
  vi.mocked(useConnection, { partial: true }).mockReturnValue({ address })
  return renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <OwnerActions commitment={commitment} owner={owner} />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

test('the owner can replace and revoke', () => {
  const view = renderAs(owner)
  expect(view).toContain(`/register?supersedes=${commitment}`)
  expect(view).toContain('<button>Revoke</button>')
})

test.each([
  ['another wallet', stranger],
  ['a visitor without wallet', undefined],
] as const)('%s cannot replace or revoke', (_name, address) => {
  const view = renderAs(address)
  expect(view).not.toContain('supersedes')
  expect(view).not.toContain('<button>Revoke</button>')
})
