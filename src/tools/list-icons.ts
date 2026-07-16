/**
 * list_icons Tool — meta-backed sources.
 *
 * Two icon sources:
 *   - 'ds-brand' — DS-authoritative brand icons (meta.icons.registry, ~70)
 *   - 'lucide'   — the full Lucide catalog (~1,500 icons). ~80 have hand-authored
 *                  metadata (categories, tags, aliases, usage notes); the rest
 *                  are exposed by name and import example only.
 *   - 'all'      — union of both, deduped by name
 */

import { z } from 'zod'
import {
  allIconMetadata,
  type IconMetadata,
  categoryDescriptions,
} from '../data/icon-metadata.js'
import { lucideIconNames } from '../data/lucide-icons.js'
import { resolveLibraryInfo, type IconLibraryInfo } from '../utils/icon-library.js'
import { getLightMeta } from '../utils/meta-loader.js'
import type { IconRegistryEntry } from '@lando-labs/lando-ds-meta/types'

export const listIconsSchema = z.object({
  query: z.string().max(8_000).optional().describe('Search query to filter icons by name, description, or tags.'),
  category: z
    .string()
    .max(100)
    .optional()
    .describe('Filter by icon category. Only annotated Lucide entries and ds-brand entries have categories; non-annotated Lucide entries are skipped by this filter.'),
  source: z
    .enum(['ds-brand', 'lucide', 'all'])
    .optional()
    .describe("Icon source (default 'all'). 'ds-brand' = DS's authoritative named icons from meta.icons.registry. 'lucide' = the full Lucide catalog (~1,500)."),
  limit: z
    .number()
    .int()
    .min(1)
    .max(200)
    .optional()
    .describe('Maximum icons to return (default: 50, max: 200).'),
})

export type ListIconsParams = z.infer<typeof listIconsSchema>

// Internal unified icon shape. `annotated` distinguishes the ~80 hand-authored
// Lucide entries (with tags/description/etc.) from bare Lucide names.
export interface UnifiedIcon {
  name: string
  source: 'ds-brand' | 'lucide'
  annotated: boolean
  category: string
  description: string
  tags: string[]
  lucideName?: string
  commonUsage?: string
  aliases?: string[]
}

function dsBrandIcons(): UnifiedIcon[] {
  const registry = getLightMeta().icons.registry
  return Object.values(registry).map((entry: IconRegistryEntry) => ({
    name: entry.name,
    source: 'ds-brand' as const,
    annotated: true,
    category: entry.category,
    description: `${entry.name} (DS brand icon, maps to Lucide \`${entry.lucideName}\`)`,
    tags: [entry.name, entry.category, entry.lucideName],
    lucideName: entry.lucideName,
  }))
}

export function lucideIcons(): UnifiedIcon[] {
  const byName = new Map<string, IconMetadata>()
  for (const meta of allIconMetadata) {
    if (meta.source === 'lucide') byName.set(meta.name, meta)
  }
  return lucideIconNames.map((name) => {
    const meta = byName.get(name)
    if (meta) {
      return {
        name,
        source: 'lucide' as const,
        annotated: true,
        category: meta.category,
        description: meta.description,
        tags: meta.tags,
        lucideName: name,
        commonUsage: meta.commonUsage,
        aliases: meta.aliases,
      }
    }
    return {
      name,
      source: 'lucide' as const,
      annotated: false,
      category: '',
      description: '',
      tags: [],
      lucideName: name,
    }
  })
}

export function collectIcons(source: 'ds-brand' | 'lucide' | 'all'): UnifiedIcon[] {
  if (source === 'ds-brand') return dsBrandIcons()
  if (source === 'lucide') return lucideIcons()
  // 'all' — union, dedup by name (ds-brand takes precedence on collision)
  const brand = dsBrandIcons()
  const brandNames = new Set(brand.map((i) => i.name))
  const lucide = lucideIcons().filter((i) => !brandNames.has(i.name))
  return [...brand, ...lucide]
}

function matchesQuery(icon: UnifiedIcon, lowerQuery: string): boolean {
  if (icon.name.toLowerCase().includes(lowerQuery)) return true
  if (icon.description && icon.description.toLowerCase().includes(lowerQuery)) return true
  if (icon.tags.some((t) => t.toLowerCase().includes(lowerQuery))) return true
  if (icon.aliases?.some((a) => a.toLowerCase().includes(lowerQuery))) return true
  return false
}

export async function listIcons(params: ListIconsParams): Promise<string> {
  const { query, category, limit } = params
  const source = params.source ?? 'all'
  const safeLimit = limit ?? 50

  let icons = collectIcons(source)
  if (category) icons = icons.filter((i) => i.annotated && i.category === category)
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
    source: 'ds-brand' | 'lucide' | 'all'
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
    out += `_Showing first ${icons.length} results (limit: ${filters.limit}). Raise \`limit\` or narrow with \`query\` / \`category\` for more._\n\n`
  }

  if (filters.category && (categoryDescriptions as Record<string, string>)[filters.category]) {
    out += `**${filters.category}**: ${(categoryDescriptions as Record<string, string>)[filters.category]}\n\n`
  }

  const brand = icons.filter((i) => i.source === 'ds-brand')
  const annotated = icons.filter((i) => i.source === 'lucide' && i.annotated)
  const bare = icons.filter((i) => i.source === 'lucide' && !i.annotated)

  if (brand.length > 0) {
    out += `## DS Brand Icons (${brand.length})\n\n`
    out += 'Authoritative brand icons from `meta.icons.registry`.\n\n'
    for (const icon of brand) out += renderRichEntry(icon, libraryInfo)
  }
  if (annotated.length > 0) {
    out += `## Lucide — annotated (${annotated.length})\n\n`
    out += 'Lucide icons with hand-authored metadata (category, tags, usage notes).\n\n'
    for (const icon of annotated) out += renderRichEntry(icon, libraryInfo)
  }
  if (bare.length > 0) {
    out += `## Lucide — additional (${bare.length})\n\n`
    out += `All other icons in the Lucide catalog — usable directly by name via \`${libraryInfo.libraryName}\`.\n\n`
    for (const icon of bare) out += renderCompactEntry(icon, libraryInfo)
    out += '\n'
  }

  out += `\n---\n`
  out += `Browse the full Lucide catalog: ${libraryInfo.browseUrl}\n`
  out += 'Use `search_icons` for purpose-driven / semantic search.\n'
  return out
}

function renderRichEntry(icon: UnifiedIcon, libraryInfo: IconLibraryInfo): string {
  let entry = `### ${icon.name}\n\n`
  if (icon.description) entry += `- **Description**: ${icon.description}\n`
  if (icon.category) entry += `- **Category**: ${icon.category}\n`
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

function renderCompactEntry(icon: UnifiedIcon, libraryInfo: IconLibraryInfo): string {
  return `- **${icon.name}** — \`import { ${icon.name} } from '${libraryInfo.libraryName}'\`\n`
}
