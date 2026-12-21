import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const map = JSON.parse(readFileSync(join(root, 'vendor/renderer.js.map'), 'utf8'))

for (let i = 0; i < map.sources.length; i++) {
  const s = map.sources[i]
  const c = map.sourcesContent && map.sourcesContent[i]
  if (!c) continue
  if (/models\/multi-commit-operation\.ts$/.test(s) || /lib\/multi-commit-operation\.ts$/.test(s)) {
    console.log(`===== ${s} =====`)
    c.split('\n').forEach((ln, j) => {
      if (/Kind|merge|rebase|squash|cherry|reorder|enum|type |as const|===|=== /.test(ln) && /["'`]/.test(ln)) {
        console.log(`${j + 1}: ${ln.trim()}`)
      }
    })
  }
}
