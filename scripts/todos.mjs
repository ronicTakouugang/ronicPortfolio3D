// Lists the content still missing from the site, with file:line: the [TODO(Ronic): …] marks in the
// content (shown on preview builds, left out of production) and the // TODO(Ronic): … comments.
// Run: npm run todos
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const MARK = /\[TODO\(Ronic\):\s*([^\]]*)\]|\/\/\s*TODO\(Ronic\):\s*(.*)/g

function* sources(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name)
    if (entry.isDirectory()) yield* sources(p)
    else if (/\.(js|jsx|mjs|css|html)$/.test(entry.name)) yield p
  }
}

const byFile = new Map()
for (const file of [...sources(path.join(root, 'src')), path.join(root, 'index.html')]) {
  const text = fs.readFileSync(file, 'utf8')
  for (const m of text.matchAll(MARK)) {
    const note = (m[1] ?? m[2]).replace(/\s+/g, ' ').trim()
    if (note === 'note') continue // a comment describing the syntax, not a missing piece
    const line = text.slice(0, m.index).split('\n').length
    const rel = path.relative(root, file).replaceAll('\\', '/')
    if (!byFile.has(rel)) byFile.set(rel, [])
    byFile.get(rel).push({ line, note })
  }
}

let count = 0
for (const [file, marks] of byFile) {
  console.log(file)
  for (const { line, note } of marks) console.log(`  ${String(line).padStart(4)}  ${note}`)
  count += marks.length
}
console.log(`\n${count} TODO(Ronic) in ${byFile.size} files`)
