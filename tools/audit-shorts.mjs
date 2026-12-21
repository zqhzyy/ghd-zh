import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { dictionary } from '../dict/zh-CN.mjs'

const root = join(import.meta.dirname, '..')
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// 可疑的短词（易成为枚举/状态/身份值）
const shorts = Object.keys(dictionary).filter((k) => k.length <= 9 && /^[A-Z][A-Za-z ]*$/.test(k))

for (const file of ['main.js', 'renderer.js']) {
  const map = JSON.parse(readFileSync(join(root, 'vendor', file + '.map'), 'utf8'))
  const all = (map.sourcesContent || []).filter(Boolean).join('\n')
  console.log(`\n########## ${file} ##########`)
  for (const k of shorts) {
    const e = esc(k)
    const enumCmp = new RegExp(`(===|!==|==|!=)\\s*["']${e}["']|case\\s+["']${e}["']|=\\s*["']${e}["']`)
    const arr = new RegExp(`\\[\\s*["'][^\\]\\n]*["']${e}["'][^\\]\\n]*\\]`)
    const flags = []
    if (enumCmp.test(all)) flags.push('enum/compare')
    if (arr.test(all)) flags.push('array')
    if (flags.length) console.log(`  ${JSON.stringify(k)}: ${flags.join(' + ')}`)
  }
}
