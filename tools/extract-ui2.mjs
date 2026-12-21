import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const vendor = join(root, 'vendor')

// key prefixes that denote user-visible copy in object literals
const KEY = 'label|text|title|tooltip|description|message|placeholder|summary|detail|name|instructions|emptyState|primaryText|secondaryText|accessibilityLabel|aria-label|ariaLabel|caption|hint|buttonText|content|body|header|note|errorMessage|successMessage|warnMessage|infoMessage|defaultMessage|confirmationText|cancelButtonText|confirmButtonText|okButtonText|subtext|emptyText|helpText|emptyListMessage|noMatchesMessage'

function extractFromSource(content) {
  const out = []
  const seen = new Set()
  const push = (s) => {
    if (typeof s !== 'string') return
    s = s.trim()
    if (!s || s.length > 260) return
    if (!/[A-Za-z\u4e00-\u9fff]/.test(s)) return
    if (/[\r\n]/.test(s)) return
    if (seen.has(s)) return
    seen.add(s)
    out.push(s)
  }
  // JSX text nodes
  let m
  const jsx = />([^<>{}]*?)</g
  while ((m = jsx.exec(content))) push(m[1])
  // key: "value" / key: 'value'
  const propRe = new RegExp(`\\b(${KEY})\\s*:\\s*(["'])([^"']*?)\\2`, 'g')
  while ((m = propRe.exec(content))) push(m[3])
  // key: `template` (static part; skip if has ${)
  const tplRe = new RegExp(`\\b(${KEY})\\s*:\\s*\`([^\`]*)\``, 'g')
  while ((m = tplRe.exec(content))) {
    if (!/\$\{/.test(m[2])) push(m[2])
  }
  // JSX attr key="value"
  const attrRe = new RegExp(`\\b(${KEY})\\s*=\\s*(["'])([^"']*?)\\2`, 'g')
  while ((m = attrRe.exec(content))) push(m[3])
  return out
}

for (const file of ['main.js', 'renderer.js']) {
  const map = JSON.parse(readFileSync(join(vendor, file + '.map'), 'utf8'))
  const sources = map.sources || []
  const contents = map.sourcesContent || []
  const all = new Set()
  const byFile = {}
  for (let i = 0; i < sources.length; i++) {
    const s = sources[i], c = contents[i]
    if (!c) continue
    const isUi = /\/ui\//.test(s)
    const isMain = file === 'main.js' && /main-process\//.test(s)
    if (!isUi && !isMain) continue
    const found = extractFromSource(c)
    if (found.length) { byFile[s] = found; for (const f of found) all.add(f) }
  }
  const sorted = [...all].sort()
  writeFileSync(join(root, `tools/${file}.ui-strings2.json`), JSON.stringify(sorted, null, 1))
  console.log(`=== ${file} === distinct: ${sorted.length}`)
}
