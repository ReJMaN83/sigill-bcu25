// Build and development server settings for the web app.
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { devApi } from './devApi'

export default defineConfig({
  plugins: [react(), devApi],
})
