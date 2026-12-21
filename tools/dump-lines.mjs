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
  for (const target of [794, 905]) {
    console.log(`===== 行 ${target} 附近 =====`)
    for (let k = target - 8; k < target + 3; k++) console.log(`${k + 1}: ${lines[k] ?? ''}`)
    console.log('')
  }
}
