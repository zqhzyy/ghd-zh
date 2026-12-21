import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const map = JSON.parse(readFileSync(join(root, 'vendor/renderer.js.map'), 'utf8'))
const want = /menu-labels|context-menu|branch-list|app-menu|repository-list|repositories-list/

for (let i = 0; i < map.sources.length; i++) {
  const s = map.sources[i]
  const c = map.sourcesContent && map.sourcesContent[i]
  if (!c || !want.test(s)) continue
  const LIT = /["']([^"'\n]{1,140})["']/g
  const out = new Set()
  let x
  while ((x = LIT.exec(c))) {
    const v = x[1]
    if (!/[A-Za-z]/.test(v)) continue
    if (v.includes('${') || v.includes('\\') || v.length < 2) continue
    if (/^(role|type|id|accelerator|command|action|key|class|path|value|name|get|set)$/.test(v)) continue
    out.add(v)
  }
  console.log(`== ${s} (${out.size}) ==`)
  console.log([...out].sort().join(' | '))
  console.log('')
}
