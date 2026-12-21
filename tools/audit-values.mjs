import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { dictionary } from '../dict/zh-CN.mjs'

const root = join(import.meta.dirname, '..')
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

for (const file of ['main.js', 'renderer.js']) {
  const map = JSON.parse(readFileSync(join(root, 'vendor', file + '.map'), 'utf8'))
  const all = (map.sourcesContent || []).filter(Boolean).join('\n')
  const risky = []
  for (const k of Object.keys(dictionary)) {
    const e = esc(k)
    if (new RegExp(`value\\s*=\\s*["'\`]${e}["'\`]`).test(all)) risky.push(k)
  }
  console.log(`\n[${file}] 作为 value= 出现的词条（可能是数据值，有风险）:`)
  for (const k of risky) console.log('  ' + JSON.stringify(k))
}
