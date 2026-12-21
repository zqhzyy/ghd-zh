import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const vendor = join(root, 'vendor')

const LIT = /(["'`])((?:\\.|(?!\1)[^\\])*?)\1/g

function collect(file) {
  const src = readFileSync(join(vendor, file), 'utf8')
  const map = new Map()
  let m
  while ((m = LIT.exec(src))) {
    let raw = m[2]
    let quote = m[1]
    // unescape only the common ones
    let v
    if (quote === "'") v = raw.replace(/\\'/g, "'").replace(/\\\\/g, '\\')
    else v = raw.replace(/\\"/g, '"').replace(/\\\\/g, '\\').replace(/\\n/g, '\n').replace(/\\t/g, '\t')
    map.set(v, (map.get(v) || 0) + 1)
  }
  return map
}

for (const file of ['main.js', 'renderer.js']) {
  const map = collect(file)
  const all = [...map.entries()].sort((a, b) => b[1] - a[1])
  // UI-looking: has a space OR starts uppercase with length>=2, contains a letter, not a path/url/key
  const ui = all.filter(([v]) => {
    if (v.length < 2 || v.length > 200) return false
    if (!/[A-Za-z]/.test(v)) return false
    if (/^(https?:|\.|\/|#|:)/.test(v)) return false
    if (/^[a-z_$][\w$]*(\.|\[|\(|\s*[=:]|\s*$)/.test(v) && !/\s/.test(v)) return false
    const hasSpace = /\s/.test(v)
    const caps = /^[A-Z0-9]/.test(v)
    return hasSpace || (caps && v.length >= 3)
  })
  const out = {
    totalUnique: all.length,
    uiCandidateCount: ui.length,
    samples: ui.slice(0, 60),
  }
  writeFileSync(join(root, `tools/${file}.ui.json`), JSON.stringify(ui, null, 0))
  console.log(`=== ${file} ===`)
  console.log(`unique literals: ${all.length}, UI candidates: ${ui.length}`)
}
