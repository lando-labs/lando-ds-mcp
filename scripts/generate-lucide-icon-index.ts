#!/usr/bin/env npx tsx
/**
 * Generate the static Lucide icon name index used by `search_icons`.
 *
 * Reads the local `lucide-react` package's bundled `.d.ts` declarations,
 * extracts every `declare const FooBar: ...` icon export, filters out
 * non-icon exports (helpers like `Icon`, the wrapper component), and writes
 * the result to `src/data/lucide-icon-names.ts`.
 *
 * Issue: #246
 *
 * Usage:
 *     npm run generate:lucide-icons
 *
 * Output:
 *     src/data/lucide-icon-names.ts
 */

import * as fs from 'fs'
import * as path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const mcpRoot = path.resolve(__dirname, '..')
const lucideDtsPath = path.resolve(mcpRoot, '../node_modules/lucide-react/dist/lucide-react.d.ts')
const outputPath = path.join(mcpRoot, 'src/data/lucide-icon-names.ts')

// Non-icon exports that show up as `declare const` in the .d.ts but are not
// individual icons. The `Icon` re-export is the wrapper component, not an
// actual icon glyph.
const EXCLUDED_NAMES = new Set<string>([
  'Icon',
  'createLucideIcon',
  'LucideIcon',
  'LucideProps'
])

function main() {
  if (!fs.existsSync(lucideDtsPath)) {
    console.error(`lucide-react .d.ts not found at ${lucideDtsPath}`)
    console.error('Run `npm install` at the repo root first.')
    process.exit(1)
  }

  const dts = fs.readFileSync(lucideDtsPath, 'utf8')

  // Match `declare const Foo: ...` lines and capture the PascalCase name.
  // Lucide icons are always PascalCase exports.
  const declareRegex = /^declare const ([A-Z][A-Za-z0-9]*)\s*:/gm
  const names = new Set<string>()

  let match: RegExpExecArray | null
  while ((match = declareRegex.exec(dts)) !== null) {
    const name = match[1]
    if (!EXCLUDED_NAMES.has(name)) {
      names.add(name)
    }
  }

  const sorted = Array.from(names).sort()

  if (sorted.length === 0) {
    console.error('No icon names extracted — check the .d.ts format.')
    process.exit(1)
  }

  // Read the lucide-react version from its package.json for the header
  // comment so consumers can see which release the index was built against.
  const lucidePkgPath = path.resolve(mcpRoot, '../node_modules/lucide-react/package.json')
  const lucideVersion = (() => {
    try {
      const pkg = JSON.parse(fs.readFileSync(lucidePkgPath, 'utf8'))
      return pkg.version as string
    } catch {
      return 'unknown'
    }
  })()

  const lines: string[] = []
  lines.push('/**')
  lines.push(' * Lucide icon name index — auto-generated, do not hand-edit.')
  lines.push(' *')
  lines.push(` * Source: lucide-react@${lucideVersion}`)
  lines.push(' * Regenerate with:')
  lines.push(' *')
  lines.push(' *     npm run generate:lucide-icons')
  lines.push(' *')
  lines.push(' * Issue: #246')
  lines.push(' */')
  lines.push('')
  lines.push('export const lucideIconNames: readonly string[] = [')
  for (const name of sorted) {
    lines.push(`  '${name}',`)
  }
  lines.push('] as const')
  lines.push('')

  fs.mkdirSync(path.dirname(outputPath), { recursive: true })
  fs.writeFileSync(outputPath, lines.join('\n'))

  const sizeKb = (fs.statSync(outputPath).size / 1024).toFixed(1)
  console.log(`Wrote ${sorted.length} icon names to ${outputPath} (${sizeKb} KB)`)
}

main()
