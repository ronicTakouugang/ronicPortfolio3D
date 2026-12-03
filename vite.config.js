import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'

// The site is rendered to static HTML at build time (scripts/prerender.mjs), with React islands that
// hydrate in the browser (src/entry-client.jsx). In development, this middleware renders every page
// request the same way, so `npm run dev` shows what the build will write.
function devRender() {
  return {
    name: 'dev-render',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = (req.originalUrl || req.url || '/').split('?')[0]
        const wantsHtml = (req.headers.accept || '').includes('text/html')
        const isAsset = url.startsWith('/@') || (path.extname(url) !== '' && !url.endsWith('.html'))
        if (req.method !== 'GET' || !wantsHtml || isAsset) return next()
        try {
          const raw = fs.readFileSync(path.resolve(server.config.root, 'index.html'), 'utf8')
          const template = await server.transformIndexHtml(url, raw)
          const { render, fillTemplate } = await server.ssrLoadModule('/src/entry-server.jsx')
          const page = render(decodeURIComponent(url))
          res.statusCode = page.status
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.end(fillTemplate(template, page))
        } catch (error) {
          server.ssrFixStacktrace(error)
          next(error)
        }
      })
    },
  }
}

export default defineConfig(({ ssrBuild }) => ({
  appType: 'mpa',
  plugins: [react(), devRender()],
  // The map worker (src/map/worker.js) is created with { type: 'module' }.
  worker: { format: 'es' },
  build: ssrBuild ? { copyPublicDir: false } : { manifest: true },
}))
