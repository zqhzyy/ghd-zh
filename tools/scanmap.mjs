import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const vendor = join(root, 'vendor')

for (const file of ['main.js', 'renderer.js']) {
  const map = JSON.parse(readFileSync(join(vendor, file + '.map'), 'utf8'))
  const sources = map.sources || []
  const contents = map.sourcesContent || []
  console.log(`=== ${file}.map: ${sources.length} sources ===`)
  const ui = sources.filter(s => /\/ui\//.test(s))
  const lib = sources.filter(s => /\/lib\//.test(s))
  const other = sources.length - ui.length - lib.length
  console.log(`ui: ${ui.length}, lib: ${lib.length}, other: ${other}`)
  // list UI source dirs
  const dirs = {}
  for (const s of sources) {
    const d = s.split('/').slice(0, -1).join('/')
    dirs[d] = (dirs[d] || 0) + 1
  }
  const uiDirs = Object.entries(dirs).filter(([d]) => /\/ui\//.test(d)).sort((a,b)=>b[1]-a[1])
  console.log('top UI dirs:')
  for (const [d, c] of uiDirs.slice(0, 30)) console.log(`  ${c}\t${d}`)
  writeFileSync(join(root, `tools/${file}.sources.json`), JSON.stringify(sources.map((s,i)=>({s, hasContent: !!contents[i], len: (contents[i]||'').length})), null, 0))
}
