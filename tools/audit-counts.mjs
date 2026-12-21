import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { dictionary } from '../dict/zh-CN.mjs'

const root = join(import.meta.dirname, '..')
const files = ['main.js', 'renderer.js'].map((f) => readFileSync(join(root, 'vendor', f), 'utf8'))
const src = files.join('\n')

const qd = (s) => JSON.stringify(s)
const qs = (s) => "'" + s.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'"

const rows = []
for (const [en] of Object.entries(dictionary)) {
  const forms = [qd(en), qs(en)]
  let hits = 0
  for (const f of forms) {
    if (f === qd(en) || true) hits += src.split(f).length - 1
  }
  // avoid double counting identity: if en===zh skip anyway; count both quote forms
  rows.push([hits, en])
}
rows.sort((a, b) => b[0] - a[0])
console.log('=== 命中次数最高的前 80 个词条（用于排查过度替换）===')
for (const [h, en] of rows.slice(0, 80)) console.log(`${h}\t${en}`)
