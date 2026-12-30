import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: 'http://localhost:4321',
    launchOptions: { channel: process.env.BROWSER_CHANNEL },
  },
  webServer: {
    reuseExistingServer: true,
    command: 'npm run preview --workspace @kwu/web -- --port 4321',
    url: 'http://localhost:4321',
  },
})
