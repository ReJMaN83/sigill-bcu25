// Keeps the ongoing registration in this browser, so that the salt survives a reload.
import type { Registration } from './registration'

const KEY = 'sigill-registration'

export function loadRegistration(): Registration | null {
  const saved = localStorage.getItem(KEY)
  return saved ? JSON.parse(saved) : null
}

export function saveRegistration(registration: Registration) {
  localStorage.setItem(KEY, JSON.stringify(registration))
}

export function removeRegistration() {
  localStorage.removeItem(KEY)
}
