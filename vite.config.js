import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import process from 'node:process'

// Preview deployments also publish the redesign review pages (noindex) under /redesign/,
// generated from src/content by docs/redesign/site/build.mjs. Production builds skip them.
function redesignReview() {
  let root = process.cwd()
  let outDir = 'dist'
  return {
    name: 'redesign-review',
    apply: 'build',
    configResolved(config) {
      root = config.root
      outDir = path.resolve(config.root, config.build.outDir)
    },
    closeBundle() {
      if (process.env.VERCEL_ENV === 'production') return
      const script = path.join(root, 'docs/redesign/site/build.mjs')
      execFileSync(process.execPath, [script, path.join(outDir, 'redesign')], { stdio: 'inherit' })
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), redesignReview()],
})
