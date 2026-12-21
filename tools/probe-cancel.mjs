import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const map = JSON.parse(readFileSync(join(root, 'vendor/main.js.map'), 'utf8'))
const all = (map.sourcesContent || []).filter(Boolean).join('\n')

// 找 "Cancel" 出现在数组中的上下文
const re = /\[[^\]\n]*["']Cancel["'][^\]\n]*\]/g
let m
while ((m = re.exec(all))) console.log('ARRAY:', m[0].slice(0, 120))
