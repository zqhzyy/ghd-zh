import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const map = JSON.parse(readFileSync(join(root, 'vendor/renderer.js.map'), 'utf8'))

const needles = [
  'find that branch',
  'find that pull request',
  'find that remote branch',
  'find that repository',
  'write access to',
  'all set',
  're done',
  'Let',
  'what',
  'provider',
  'secret',
  'insert here',
  's default branch',
]

for (let i = 0; i < map.sources.length; i++) {
  const c = map.sourcesContent && map.sourcesContent[i]
  if (!c) continue
  for (const n of needles) {
    const idx = c.indexOf(n)
    if (idx >= 0) {
      const seg = c.slice(Math.max(0, idx - 30), idx + n.length + 30).replace(/\n/g, '\\n')
      console.log(`[${n}] in ${map.sources[i]}: ${seg}`)
    }
  }
}
