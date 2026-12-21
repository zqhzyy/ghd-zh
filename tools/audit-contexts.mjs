import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { dictionary } from '../dict/zh-CN.mjs'

const root = join(import.meta.dirname, '..')
const flagged = [
  'Authentication', 'Cherry-pick', 'Context', 'Copilot', 'Delete', 'Done', 'Error',
  'GitHub Copilot', 'History', 'Local', 'Merge', 'New', 'None', 'Organization', 'Other',
  'Path', 'Preferences', 'Rebase', 'Reorder', 'Squash', 'Stash',
]

const hits = {}
for (const f of flagged) hits[f] = new Set()

for (const file of ['main.js', 'renderer.js']) {
  const map = JSON.parse(readFileSync(join(root, 'vendor', file + '.map'), 'utf8'))
  const sources = map.sources || []
  const contents = map.sourcesContent || []
  for (let i = 0; i < sources.length; i++) {
    const c = contents[i]
    if (!c) continue
    for (const f of flagged) {
      const esc = f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const re = new RegExp(`(===|!==|==|!=)\\s*['"]${esc}['"]|case\\s+['"]${esc}['"]|=\\s*['"]${esc}['"]`)
      if (re.test(c)) hits[f].add(`${file} :: ${sources[i]}`)
    }
  }
}

for (const f of flagged) {
  const files = [...hits[f]]
  console.log(`\n=== ${JSON.stringify(f)} — 出现在 ${files.length} 个源码文件 ===`)
  for (const x of files.slice(0, 12)) console.log('   ' + x)
}
