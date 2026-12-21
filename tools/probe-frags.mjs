import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const src = readFileSync(join(root, 'vendor/renderer.js'), 'utf8')

// 精确检查带前后空格的片段是否存在（整段字面量）
const frags = [
  'Merging ', 'Cherry-picking from ', ' into ', 'Committing as ', 'Committed ',
  'Last fetched ', 'Checking out files', 'A branch named ', 'A tag named ',
  ' already exists', ' already exists on the remote.', ' is not a valid name.',
  ' current branch', 'Current branch ', 'Current branch is ', 'Current worktree',
  'Default branch', 'New branch', 'Never fetched', 'Pushing to ', 'Pulling ',
  'Fetching ', 'Rebasing branch', 'View ', 'The current branch',
]

for (const t of frags) {
  const dq = src.split(JSON.stringify(t)).length - 1
  const sq = src.split("'" + t.replace(/'/g, "\\'") + "'").length - 1
  console.log(`${JSON.stringify(t)}: 双引号=${dq} 单引号=${sq}`)
}
