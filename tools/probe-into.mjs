import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const src = readFileSync(join(root, 'vendor/renderer.js'), 'utf8')

// 打印所有 " into " 上下文
let idx = -1
while ((idx = src.indexOf(JSON.stringify(' into '), idx + 1)) !== -1) {
  console.log('INTO:', src.slice(idx - 50, idx + 50))
}

// 精确打印模板字符串（反引号）里含 ${ 的关键片段
for (const t of ['Rebasing $', 'Current branch is $', 'Current worktree is $', 'Pushing to $', 'Pulling $', 'Fetching $']) {
  const i = src.indexOf(t)
  if (i >= 0) console.log('\nTEMPLATE:', src.slice(Math.max(0, i - 5), i + t.length + 20))
}
