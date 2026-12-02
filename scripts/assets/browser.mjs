// Shared by the asset scripts in this folder: a Vite dev server for the project and a headless Chrome.
// These scripts are run by hand when an asset changes, not during the build. They need two packages
// that the site itself does not: npm install --no-save playwright sharp
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { chromium } from 'playwright'

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

export async function withBrowser(fn) {
  const server = await createServer({ root, logLevel: 'error', server: { port: 5199 } })
  await server.listen()
  const base = server.resolvedUrls.local[0].replace(/\/$/, '')
  // PW_CHANNEL=chromium uses Playwright's own browser instead of the installed Chrome.
  const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'chrome' })
  try {
    return await fn({ browser, base })
  } finally {
    await browser.close()
    await server.close()
  }
}
