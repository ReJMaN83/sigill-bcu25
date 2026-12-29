// Settings for the end-to-end test, which runs in a real browser against Base Sepolia.
import { existsSync } from 'node:fs'
import { defineConfig } from '@playwright/test'

// The keys come from .env on a developer's computer and from the environment in CI.
if (existsSync('.env')) {
  process.loadEnvFile('.env')
}

export default defineConfig({
  testDir: 'e2e',
  // Not .test.ts, because Vitest would then run the file too.
  testMatch: '*.e2e.ts',
  timeout: 5 * 60_000,
  expect: { timeout: 60_000 },
  use: { baseURL: 'http://localhost:5173', actionTimeout: 60_000 },
  webServer: {
    command: 'npm run dev -- --port 5173 --strictPort',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
  },
})
