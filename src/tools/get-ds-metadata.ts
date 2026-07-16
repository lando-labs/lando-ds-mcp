/**
 * get_ds_metadata Tool (new in v3.0.0).
 *
 * One-call "what am I talking to." Returns the DS package identity, the
 * meta schema version, capability totals, exports map, and icon totals so
 * an agent (or a CI guard) can self-orient without having to make
 * multiple introspection calls.
 *
 * Enables issue #11's version/component-count sync guard trivially —
 * `meta.package.version` is canonical.
 */

import { z } from 'zod'
import { getLightMeta } from '../utils/meta-loader.js'

export const getDsMetadataSchema = z.object({})

export type GetDsMetadataParams = z.infer<typeof getDsMetadataSchema>

export async function getDsMetadata(_params: GetDsMetadataParams = {}): Promise<string> {
  const meta = getLightMeta()

  const totalComponents = Object.keys(meta.components).length
  const totalDeprecated = Object.values(meta.components).filter((c) => c.deprecated !== null).length
  const categories = new Set(Object.values(meta.components).map((c) => c.category))

  let out = '# DS Metadata\n\n'
  out += `- **Package**: \`${meta.package.name}\`\n`
  out += `- **Version**: v${meta.package.version}\n`
  out += `- **Homepage**: ${meta.package.homepage}\n`
  out += `- **Meta schema**: v${meta.$schemaVersion}\n\n`

  out += `## Component totals\n\n`
  out += `- **Total components**: ${totalComponents}\n`
  out += `- **Categories**: ${categories.size} (${[...categories].sort().join(', ')})\n`
  out += `- **Deprecated**: ${totalDeprecated}\n\n`

  out += `## Capability totals\n\n`
  out += `- **RSC-safe**: ${meta.capabilities.rscSafe.length}\n`
  out += `- **Client-only**: ${meta.capabilities.clientOnly.length}\n`
  out += `- **Polymorphic** (\`as\` / \`asChild\`): ${meta.capabilities.polymorphic.length}\n`
  out += `- **With forwarded ref**: ${meta.capabilities.withRef.length}\n\n`

  out += `## Icon totals\n\n`
  out += `- **DS brand registry**: ${meta.icons.totalCount}\n\n`

  // Hooks — added to meta in schema 1.3 (DS#504). Absent on older meta.
  const hooks = meta.hooks
  if (hooks && Object.keys(hooks).length > 0) {
    const hookNames = Object.keys(hooks)
    const byCategory = new Map<string, number>()
    for (const name of hookNames) {
      const cat = hooks[name].category
      byCategory.set(cat, (byCategory.get(cat) ?? 0) + 1)
    }
    const catBreakdown = [...byCategory.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([c, n]) => `${c} (${n})`)
      .join(', ')
    out += `## Hook totals\n\n`
    out += `- **Total hooks**: ${hookNames.length}\n`
    out += `- **By category**: ${catBreakdown}\n`
    out += `- Use \`list_hooks\` / \`get_hook\` to introspect.\n\n`
  }

  out += `## Exports\n\n`
  out += `- **Main**: \`${meta.exports.main}\`\n`
  out += `- **Subpaths** (${meta.exports.subpaths.length}):\n`
  for (const s of meta.exports.subpaths.slice(0, 30)) {
    out += `  - \`${s}\`\n`
  }
  if (meta.exports.subpaths.length > 30) {
    out += `  - _…and ${meta.exports.subpaths.length - 30} more_\n`
  }

  return out
}
