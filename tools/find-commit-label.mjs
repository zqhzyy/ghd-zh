import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const map = JSON.parse(readFileSync(join(root, 'vendor/renderer.js.map'), 'utf8'))

const targets = [
  /changes-list\.tsx/,
  /push-pull-button\.tsx/,
  /repository-indicator/,
  /commit-list\.tsx/,
  /toolbar\//,
]

for (let i = 0; i < map.sources.length; i++) {
  const s = map.sources[i]
  const c = map.sourcesContent && map.sourcesContent[i]
  if (!c) continue
  if (!targets.some((t) => t.test(s))) continue
  const lines = c.split('\n')
  const hits = []
  lines.forEach((ln, j) => {
    if (/Commit|Fetch|Pull|Push|branch/i.test(ln) && /["'`]/.test(ln)) {
      hits.push(`${j + 1}: ${ln.trim()}`)
    }
  })
  if (hits.length) {
    console.log(`===== ${s} =====`)
    console.log(hits.join('\n'))
    console.log('')
  }
}
