import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const src = readFileSync(join(root, 'vendor/renderer.js'), 'utf8')

const checks = [
  'Edit', 'Git', 'URL', 'Atom', 'Copilot', 'GitHub Copilot', 'GPT-4o', 'Anthropic', 'Azure',
  'Model', 'Models', 'Merging', 'Committed', 'Committing as', 'Current Branch', 'Default Branch',
  'New Branch', 'Last fetched', 'Applications', 'A branch named', 'A tag named', 'File', 'View',
  'Help', 'Changes', 'History', 'Branches', 'Account', 'Recent', 'Other', 'Local', 'Remote',
  'Checkout', 'Merge', 'Rebase', 'Squash', 'Cherry-pick', 'Stash', 'Amend', 'Summary', 'Description',
]

const qd = (s) => JSON.stringify(s)
const qs = (s) => "'" + s.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'"
const qb = (s) => '`' + s.replace(/`/g, '\\`').replace(/\$\{/g, '\\${') + '`'

for (const c of checks) {
  const forms = [qd(c), qs(c), qb(c)]
  const counts = forms.map((f) => src.split(f).length - 1)
  console.log(`${JSON.stringify(c)}: 双引号=${counts[0]} 单引号=${counts[1]} 反引号=${counts[2]}`)
}
