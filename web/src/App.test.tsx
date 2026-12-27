// Tests that each address shows the right page and that the legal disclaimer is visible.
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { expect, test, vi } from 'vitest'
import { App } from './App'

vi.mock('./LoginPanel', () => ({ LoginPanel: () => 'Login panel' }))

function renderPage(path: string) {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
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

test('a witness link opens the witness page and asks for login', () => {
  const page = renderPage('/witness/some-session-id')
  expect(page).toContain('<h1>Attest as a witness</h1>')
  expect(page).toContain('Login panel')
})

test('the verify page does not ask for login', () => {
  const page = renderPage('/verify')
  expect(page).toContain('<h1>Verify a document</h1>')
  expect(page).not.toContain('Login panel')
})

test('an unknown address shows a message', () => {
  expect(renderPage('/unknown')).toContain('Page not found')
})
