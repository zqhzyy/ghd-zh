import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const map = JSON.parse(readFileSync(join(root, 'vendor/renderer.js.map'), 'utf8'))
const terms = ['Unified', 'Split', '2-up', 'Onion Skin', 'Light', 'Dark', 'System', 'Theme', 'Whitespace', 'Checkout', 'Fetch', 'Push', 'Pull']

for (let i = 0; i < map.sources.length; i++) {
  const s = map.sources[i]
  const c = map.sourcesContent && map.sourcesContent[i]
  if (!c) continue
  if (!/diff-display|appearance|theme|preferences|application-theme|diff-options/.test(s)) continue
  for (const t of terms) {
    if (!new RegExp(`["'\`]${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["'\`]`).test(c)) continue
    // 找 enum 或比较上下文
    const esc = t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const m = c.match(new RegExp(`.{0,30}(enum|===|!==|==|!=|=\\s*["'\`]${esc})|["'\`]${esc}["'\`].{0,20}`, 'g'))
    if (m) console.log(`[${t}] ${s}: ${m.slice(0, 3).join(' ||| ')}`)
  }
}
