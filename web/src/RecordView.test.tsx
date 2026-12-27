// Tests what the verify page shows for each of the four states.
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { expect, test, vi } from 'vitest'
import { RecordView } from './RecordView'
import type { DocumentRecord } from './registry'

vi.mock('./wagmiConfig', () => ({ wagmiConfig: {} }))
vi.mock('./OwnerActions', () => ({ OwnerActions: () => 'Owner actions' }))

const commitment = `0x${'33'.repeat(32)}` as const
const newer = `0x${'44'.repeat(32)}` as const
const witnesses = ['0x00000000000000000000000000000000000000b1', '0x00000000000000000000000000000000000000b2'] as const

function render(status: DocumentRecord['status']) {
  const queryClient = new QueryClient()
  const owner = '0x00000000000000000000000000000000000000A1'
  queryClient.setQueryData(['record', commitment], { status, owner, registeredAt: 1, witnesses, supersededBy: newer })
  return renderToStaticMarkup(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <RecordView commitment={commitment} />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

test('an active record shows both witnesses and a link to Basescan', () => {
  const view = render('active')
  expect(view).toContain('Active:')
  expect(view).toContain(witnesses[0])
  expect(view).toContain(witnesses[1])
  expect(view).toContain('https://sepolia.basescan.org/address/')
  expect(view).toContain('Owner actions')
})

test('a superseded record links to the newer one', () => {
  const view = render('superseded')
  expect(view).toContain('Superseded:')
  expect(view).toContain(`/verify#commitment=${newer}`)
})

test('a revoked record is shown as revoked and cannot be changed', () => {
  const view = render('revoked')
  expect(view).toContain('Revoked:')
  expect(view).not.toContain('Owner actions')
})

test('a record that is not found lists the likely causes', () => {
  const view = render('notFound')
  expect(view).toContain('saved again')
  expect(view).toContain('converted')
  expect(view).toContain('salt is wrong')
})
