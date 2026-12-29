// Tests that each address shows the right page and that the legal disclaimer is visible.
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { expect, test, vi } from 'vitest'
import { App } from './App'

vi.mock('./LoginPanel', () => ({ LoginPanel: () => 'Login panel' }))
vi.mock('./wagmiConfig', () => ({ wagmiConfig: {} }))
vi.mock('./registrationStorage', () => ({ loadRegistration: () => null }))
vi.mock('wagmi', () => ({ useConnection: () => ({}) }))

const session = {
  commitment: `0x${'ab'.repeat(32)}`,
  testator: '0x00000000000000000000000000000000000000A1',
  deadline: 4_000_000_000,
  signatures: [],
}

function renderPage(path: string) {
  const queryClient = new QueryClient()
  queryClient.setQueryData(['session', 'some-session-id'], session)
  return renderToStaticMarkup(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

test('the start page says that a registration is not a valid will', () => {
  expect(renderPage('/')).toContain('does not create or replace a valid will')
})

test('the start page links to register and verify', () => {
  expect(renderPage('/')).toMatch(/href="\/register"[^>]*>Register a document</)
  expect(renderPage('/')).toMatch(/href="\/verify"[^>]*>Verify a document</)
})

test('the register page asks for login', () => {
  const page = renderPage('/register')
  expect(page).toContain('<h1>Register a document</h1>')
  expect(page).toContain('Login panel')
})

test('the register page says that the file must be kept unchanged', () => {
  expect(renderPage('/register')).toContain('Keep the registered file unchanged')
})

test('a witness link shows what to attest to and asks for login', () => {
  const page = renderPage('/witness/some-session-id')
  expect(page).toContain(session.commitment)
  expect(page).toContain(session.testator)
  expect(page).toContain('Login panel')
})

test('the verify page does not ask for login', () => {
  const page = renderPage('/verify')
  expect(page).toContain('<h1>Verify a document</h1>')
  expect(page).not.toContain('Login panel')
})

test('the guide says that the file must be kept unchanged and covers every task', () => {
  const page = renderPage('/guide')
  for (const heading of ['Register', 'Keep the file unchanged', 'Attest', 'Verify', 'Replace or revoke']) {
    expect(page).toContain(`<h2>${heading}`)
  }
})

test('an unknown address shows a message', () => {
  expect(renderPage('/unknown')).toContain('Page not found')
})
