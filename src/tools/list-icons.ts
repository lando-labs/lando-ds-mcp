/**
 * list_icons Tool — meta-backed sources (v3.0.0).
 *
 * Two icon sources:
 *   - 'ds-brand'       — DS-authoritative brand icons (meta.icons.registry, ~70)
 *   - 'lucide-curated' — MCP's curated Lucide subset (icon-metadata.ts, ~120)
 *   - 'all'            — union of both, deduped by name
 */

import { z } from 'zod'
import {
  allIconMetadata,
  type IconMetadata,
  categoryDescriptions,
} from '../data/icon-metadata.js'
import { resolveLibraryInfo, type IconLibraryInfo } from '../utils/icon-library.js'
import { getLightMeta } from '../utils/meta-loader.js'
import type { IconRegistryEntry } from '@lando-labs/lando-ds-meta/types'

export const listIconsSchema = z.object({
  query: z.string().max(8_000).optional().describe('Search query to filter icons by name, description, or tags.'),
  category: z
    .string()
    .max(100)
    .optional()
    .describe('Filter by icon category. Values differ per source (ds-brand uses DS categories; lucide-curated uses MCP categories).'),
  source: z
    .enum(['ds-brand', 'lucide-curated', 'all'])
    .optional()
    .describe("Icon source (default 'all'). 'ds-brand' = DS's authoritative named icons from meta.icons.registry. 'lucide-curated' = MCP's curated Lucide subset."),
  limit: z
    .number()
    .int()
    .min(1)
    .max(200)
    .optional()
    .describe('Maximum icons to return (default: 50, max: 200).'),
})

export type ListIconsParams = z.infer<typeof listIconsSchema>

// Internal unified icon shape used across both sources.
interface UnifiedIcon {
  name: string
  source: 'ds-brand' | 'lucide-curated'
  category: string
  description: string
  tags: string[]
  lucideName?: string  // present for ds-brand icons and lucide-curated
  commonUsage?: string
  aliases?: string[]
}

function dsBrandIcons(): UnifiedIcon[] {
  const registry = getLightMeta().icons.registry
  return Object.values(registry).map((entry: IconRegistryEntry) => ({
    name: entry.name,
    source: 'ds-brand' as const,
    category: entry.category,
    description: `${entry.name} (DS brand icon, maps to Lucide \`${entry.lucideName}\`)`,
    tags: [entry.name, entry.category, entry.lucideName],
    lucideName: entry.lucideName,
  }))
}

function lucideCuratedIcons(): UnifiedIcon[] {
  return allIconMetadata
    .filter((i) => i.source === 'lucide')
    .map((i: IconMetadata) => ({
      name: i.name,
      source: 'lucide-curated' as const,
      category: i.category,
      description: i.description,
      tags: i.tags,
      lucideName: i.name, // Lucide-curated names ARE the Lucide component name
      commonUsage: i.commonUsage,
      aliases: i.aliases,
    }))
}

function collectIcons(source: 'ds-brand' | 'lucide-curated' | 'all'): UnifiedIcon[] {
  if (source === 'ds-brand') return dsBrandIcons()
  if (source === 'lucide-curated') return lucideCuratedIcons()
  // 'all' — union, dedup by name (ds-brand takes precedence on collision)
  const brand = dsBrandIcons()
  const brandNames = new Set(brand.map((i) => i.name))
  const curated = lucideCuratedIcons().filter((i) => !brandNames.has(i.name))
  return [...brand, ...curated]
}

function matchesQuery(icon: UnifiedIcon, lowerQuery: string): boolean {
  if (icon.name.toLowerCase().includes(lowerQuery)) return true
  if (icon.description.toLowerCase().includes(lowerQuery)) return true
  if (icon.tags.some((t) => t.toLowerCase().includes(lowerQuery))) return true
  if (icon.aliases?.some((a) => a.toLowerCase().includes(lowerQuery))) return true
  return false
}

export async function listIcons(params: ListIconsParams): Promise<string> {
  const { query, category, limit } = params
  const source = params.source ?? 'all'
  const safeLimit = limit ?? 50

  let icons = collectIcons(source)
  if (category) icons = icons.filter((i) => i.category === category)
  if (query) {
    const q = query.toLowerCase()
    icons = icons.filter((i) => matchesQuery(i, q))
  }

  const totalMatching = icons.length
  icons = icons.slice(0, safeLimit)

  const libraryInfo = resolveLibraryInfo()
  return renderResponse(icons, {
    query,
    category,
    source,
    limit: safeLimit,
    totalMatching,
    libraryInfo,
  })
}

function renderResponse(
  icons: UnifiedIcon[],
  filters: {
    query?: string
    category?: string
    source: 'ds-brand' | 'lucide-curated' | 'all'
    limit: number
    totalMatching: number
    libraryInfo: IconLibraryInfo
  }
): string {
  const { libraryInfo } = filters
  let out = '# Available Icons\n\n'

  const filterSummary: string[] = []
  if (filters.source !== 'all') filterSummary.push(`source="${filters.source}"`)
  if (filters.category) filterSummary.push(`category="${filters.category}"`)
  if (filters.query) filterSummary.push(`query="${filters.query}"`)

  out += `Total: ${filters.totalMatching} icons`
  if (filterSummary.length > 0) out += ` (filtered: ${filterSummary.join(', ')})`
  out += `\n\n`
  if (icons.length < filters.totalMatching) {
    out += `_Showing first ${icons.length} results (limit: ${filters.limit}). Raise \`limit\` to see more._\n\n`
  }

  if (filters.category && (categoryDescriptions as Record<string, string>)[filters.category]) {
    out += `**${filters.category}**: ${(categoryDescriptions as Record<string, string>)[filters.category]}\n\n`
  }

  // Availability banner — the full Lucide library is always reachable.
  out += '## Full Lucide Library Available\n\n'
  out += `Any icon from the Lucide library (~${libraryInfo.totalIcons.toLocaleString()} icons) can be used via \`${libraryInfo.libraryName}\`.\n\n`
  out += `- **Browse all**: ${libraryInfo.browseUrl}\n\n`

  // Grouped output — brand first, then curated
  const brand = icons.filter((i) => i.source === 'ds-brand')
  const curated = icons.filter((i) => i.source === 'lucide-curated')

  if (brand.length > 0) {
    out += `## DS Brand Icons (${brand.length})\n\n`
    out += 'Authoritative brand icons from `meta.icons.registry`.\n\n'
    for (const icon of brand) out += renderIconEntry(icon, libraryInfo)
  }
  if (curated.length > 0) {
    out += `## Lucide Curated (${curated.length})\n\n`
    out += 'MCP-curated Lucide subset — battle-tested with DS components.\n\n'
    for (const icon of curated) out += renderIconEntry(icon, libraryInfo)
  }

  out += '\n---\n'
  out += 'Use `search_icons` for purpose-driven / semantic search.\n'
  return out
}

function renderIconEntry(icon: UnifiedIcon, libraryInfo: IconLibraryInfo): string {
  let entry = `### ${icon.name}\n\n`
  entry += `- **Description**: ${icon.description}\n`
  if (icon.tags.length > 0) entry += `- **Tags**: ${icon.tags.join(', ')}\n`
  if (icon.commonUsage) entry += `- **Common usage**: ${icon.commonUsage}\n`
  if (icon.aliases && icon.aliases.length > 0) entry += `- **Aliases**: ${icon.aliases.join(', ')}\n`

  const lucideName = icon.lucideName ?? icon.name
  entry += `\n**Usage**:\n\`\`\`tsx\n`
  entry += `import { ${lucideName} } from '${libraryInfo.libraryName}'\n\n`
  entry += `<Icon size="md"><${lucideName} /></Icon>\n`
  entry += `\`\`\`\n\n`
  return entry
}
