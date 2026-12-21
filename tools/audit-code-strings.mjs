import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { dictionary } from '../dict/zh-CN.mjs'

const root = join(import.meta.dirname, '..')
const codeStrings = new Set()

for (const file of ['main.js', 'renderer.js']) {
  const map = JSON.parse(readFileSync(join(root, 'vendor', file + '.map'), 'utf8'))
  const sources = map.sources || []
  const contents = map.sourcesContent || []
  for (let i = 0; i < sources.length; i++) {
    const c = contents[i]
    if (!c) continue
    // enum 声明中的字符串值
    let m
    const enumRe = /\benum\s+[\w]+\s*\{([\s\S]*?)\}/g
    while ((m = enumRe.exec(c))) {
      const body = m[1]
      const valRe = /=\s*['"]([^'"\n]{1,60})['"]/g
      let v
      while ((v = valRe.exec(body))) codeStrings.add(v[1])
    }
    // 同一性比较 / switch case
    const cmpRe = /(===|!==|==|!=)\s*['"]([^'"\n]{1,60})['"]/g
    while ((m = cmpRe.exec(c))) codeStrings.add(m[2])
    const caseRe = /case\s+['"]([^'"\n]{1,60})['"]/g
    while ((m = caseRe.exec(c))) codeStrings.add(m[1])
  }
}

console.log('代码字符串（枚举值/比较/case）数量：', codeStrings.size)
const collisions = Object.keys(dictionary).filter((k) => codeStrings.has(k))
console.log('\n=== 词典中与代码字符串冲突的键（应移除，否则会破坏逻辑）===')
for (const c of collisions.sort()) console.log(`  ${JSON.stringify(c)}`)
