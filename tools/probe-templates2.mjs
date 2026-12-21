import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const src = readFileSync(join(root, 'vendor/renderer.js'), 'utf8')

const terms = [
  'Merging ', 'Squashing ', 'Cherry-picking ', 'Reordering ', 'Rebasing ', 'Committing as', 'Committed ',
  'Last fetched ', 'Current branch is', 'Current branch', 'Current worktree', 'Fetching ', 'Pushing ', 'Pulling ',
  'A branch named', 'A tag named', 'Fast-forwarding', 'Checking out',
]

for (const t of terms) {
  const idx = src.indexOf(t)
  if (idx >= 0) {
    console.log(`\n--- "${t}" @ ${idx} ---`)
    console.log(src.slice(Math.max(0, idx - 70), idx + t.length + 70))
  } else {
    console.log(`\n--- "${t}" NOT FOUND ---`)
  }
}
