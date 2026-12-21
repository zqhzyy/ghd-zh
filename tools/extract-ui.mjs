import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const vendor = join(root, 'vendor')

function extractFromSource(content) {
  const out = []
  const seen = new Set()
  const push = (s) => {
    if (typeof s !== 'string') return
    s = s.trim()
    if (!s || s.length > 200) return
    if (!/[A-Za-z]/.test(s)) return
    if (s.includes('\n')) return
    if (seen.has(s)) return
    seen.add(s)
    out.push(s)
  }
  // JSX text nodes between tags
  const jsx = />([^<>{}]*?)</g
  let m
  while ((m = jsx.exec(content))) push(m[1])
  // common UI props
  const propRe = /\b(aria-label|placeholder|title|alt|label|description|tooltip|hint|value|name|text|summary|instructions|message|error|warning|emptyMessage|note|helpText|caption)\s*=\s*(["'])(.*?)\2/g
  while ((m = propRe.exec(content))) {
    const val = m[3]
    if (/^[A-Za-z][A-Za-z0-9 ]{2,}$/.test(val) || val.length > 3) push(val)
  }
  return out
}

for (const file of ['main.js', 'renderer.js']) {
  const map = JSON.parse(readFileSync(join(vendor, file + '.map'), 'utf8'))
  const sources = map.sources || []
  const contents = map.sourcesContent || []
  const byFile = {}
  const all = new Set()
  for (let i = 0; i < sources.length; i++) {
    const s = sources[i]
    const c = contents[i]
    if (!c) continue
    const isUi = /\/ui\//.test(s)
    const isMain = file === 'main.js' && /app\/src\/(main-process|main)/.test(s)
    if (!isUi && !isMain) continue
    const found = extractFromSource(c)
    if (found.length) {
      byFile[s] = found
      for (const f of found) all.add(f)
    }
  }
  const sorted = [...all].sort()
  writeFileSync(join(root, `tools/${file}.ui-strings.json`), JSON.stringify(sorted, null, 1))
  const byFileOut = Object.fromEntries(Object.entries(byFile).sort((a,b)=>a[0].localeCompare(b[0])))
  writeFileSync(join(root, `tools/${file}.ui-byfile.json`), JSON.stringify(byFileOut, null, 1))
  console.log(`=== ${file} === distinct UI strings: ${sorted.length}, files with UI: ${Object.keys(byFile).length}`)
}
