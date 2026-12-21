import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const map = JSON.parse(readFileSync(join(root, 'vendor/renderer.js.map'), 'utf8'))

for (let i = 0; i < map.sources.length; i++) {
  const s = map.sources[i]
  if (!/multi-commit-operation\.tsx$/.test(s)) continue
  const c = map.sourcesContent[i]
  if (!c) continue
  const lines = c.split('\n')
  lines.forEach((ln, j) => {
    if (/into|from|Merging|Rebasing|Squashing|Cherry|Reorder|dragAndDrop|title|description/i.test(ln) && /["'`]/.test(ln)) {
      console.log(`${j + 1}: ${ln.trim()}`)
    }
  })
}
