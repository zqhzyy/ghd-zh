import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const map = JSON.parse(readFileSync(join(root, 'vendor/renderer.js.map'), 'utf8'))

for (let i = 0; i < map.sources.length; i++) {
  const s = map.sources[i]
  const c = map.sourcesContent && map.sourcesContent[i]
  if (!c) continue
  if (!/lib\/app-state\.ts$/.test(s)) continue
  const lines = c.split('\n')
  for (let j = 0; j < lines.length; j++) {
    if (/RepositorySectionTab/.test(lines[j])) {
      // 打印该行及后续 12 行
      for (let k = j; k < Math.min(j + 14, lines.length); k++) console.log(`${k + 1}: ${lines[k]}`)
      console.log('---')
    }
  }
}
