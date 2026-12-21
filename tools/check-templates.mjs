import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const src = readFileSync(join(root, 'vendor/renderer.js'), 'utf8')

const terms = ['Fetch ${', 'Push ${', 'Pull ${', 'Force push ${', 'Current branch', 'Publish this branch to', 'Never fetched', 'Pull, push, or fetch', 'Commit to ']

for (const t of terms) {
  const idx = src.indexOf(t)
  console.log(`\n--- "${t}" found at ${idx} ---`)
  if (idx >= 0) {
    console.log(src.slice(Math.max(0, idx - 60), idx + t.length + 80))
  }
}
