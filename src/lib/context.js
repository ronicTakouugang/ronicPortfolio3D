// Build context for the server render: production or preview, and which public files exist.
import { site } from '../content/site.js'

const ctx = { production: false, publicFileExists: () => true }

export function setBuildContext(next) {
  Object.assign(ctx, next)
}

export const isProduction = () => ctx.production

// CV links. Production builds only link the PDFs that are really in public/cv/, so a missing file
// never becomes a broken link; preview builds keep every link so the gap stays visible.
export const cvFiles = (lang) =>
  site[lang].cv.files.filter((file) => !ctx.production || ctx.publicFileExists(file.href))
