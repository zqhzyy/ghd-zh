import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const map = JSON.parse(readFileSync(join(root, 'vendor/renderer.js.map'), 'utf8'))

for (let i = 0; i < map.sources.length; i++) {
  const s = map.sources[i]
  if (!/multi-commit-operation\/(merge|rebase|squash|cherry-pick|reorder)\.tsx$/.test(s)) continue
  const c = map.sourcesContent[i]
  if (!c) continue
  console.log(`\n===== ${s} =====`)
  c.split('\n').forEach((ln) => {
    if (/description|title|into|from|Merging|Rebasing|Squashing|Cherry|reordering/i.test(ln) && /["'`]/.test(ln)) {
      console.log(ln.trim())
    }
  })
}
