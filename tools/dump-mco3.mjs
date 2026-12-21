import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const map = JSON.parse(readFileSync(join(root, 'vendor/renderer.js.map'), 'utf8'))

for (let i = 0; i < map.sources.length; i++) {
  const s = map.sources[i]
  if (!/base-multi-commit-operation\.tsx$/.test(s)) continue
  const c = map.sourcesContent[i]
  if (!c) continue
  console.log(`===== ${s} =====`)
  c.split('\n').forEach((ln, j) => {
    if (/description|into|from|Merging|Rebasing|Squashing|Cherry|onProgress|operationDetail|kind/i.test(ln) && /["'`]/.test(ln)) {
      console.log(`${j + 1}: ${ln.trim()}`)
    }
  })
}
