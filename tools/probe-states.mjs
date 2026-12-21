import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const map = JSON.parse(readFileSync(join(root, 'vendor/renderer.js.map'), 'utf8'))
const terms = ['Dead', 'Active', 'Closed', 'Disposed', 'Reachable', 'Unreachable', 'Unlimited', 'Type', 'Name', 'Discard', 'Create']

for (let i = 0; i < map.sources.length; i++) {
  const s = map.sources[i]
  const c = map.sourcesContent && map.sourcesContent[i]
  if (!c) continue
  for (const t of terms) {
    if (new RegExp(`["'\`]${t}["'\`]`).test(c)) {
      const idx = c.indexOf(`"${t}"`)
      const idx2 = c.indexOf(`'${t}'`)
      const idx3 = c.indexOf(`\`${t}\``)
      const i2 = Math.max(idx, idx2, idx3)
      if (i2 >= 0) {
        const seg = c.slice(Math.max(0, i2 - 40), i2 + t.length + 40).replace(/\n/g, '\\n')
        console.log(`[${t}] ${s}: ...${seg}...`)
      }
    }
  }
}
