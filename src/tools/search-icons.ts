/**
 * search_icons Tool — meta-backed sources, brand-neutral.
 *
 * Semantic search across DS-brand + Lucide-curated icons. Same source
 * filter as list_icons ('ds-brand' | 'lucide-curated' | 'all'). Also
 * spills over into the full Lucide library for additional matches that
 * aren't in either curated set.
 */

import { z } from 'zod'
import {
  allIconMetadata,
  type IconMetadata,
} from '../data/icon-metadata.js'
import { resolveLibraryInfo, type IconLibraryInfo } from '../utils/icon-library.js'
import { searchLucideIconNames } from '../data/lucide-icons.js'
import { getLightMeta, type IconRegistryEntry } from '../utils/meta-loader.js'

export const searchIconsSchema = z.object({
  query: z
    .string()
    .max(8_000)
    .describe('What you want to accomplish (e.g. "show user profile", "indicate success", "navigate home").'),
  category: z.string().max(100).optional().describe('Optional: filter to this category.'),
  source: z
    .enum(['ds-brand', 'lucide-curated', 'all'])
    .optional()
    .describe("Icon source (default 'all')."),
  limit: z
    .number()
    .int()
    .min(1)
    .max(200)
    .optional()
    .describe('Maximum curated matches to return (default: 10, max: 200).'),
})

export type SearchIconsParams = z.infer<typeof searchIconsSchema>

// ---------------------------------------------------------------------------
// Purpose → icon-name mappings (brand-neutral)
// ---------------------------------------------------------------------------

const purposeMappings: Record<string, string[]> = {
  'user profile': ['User', 'user', 'UserCircle'],
  'account settings': ['User', 'Settings', 'settings'],
  'user menu': ['UserCircle', 'User', 'user'],

  'navigate home': ['Home', 'house'],
  'go back': ['ArrowLeft', 'arrow-left', 'ChevronLeft', 'chevron-left'],
  'go forward': ['ArrowRight', 'arrow-right', 'ChevronRight', 'chevron-right'],
  'scroll up': ['ChevronUp', 'chevron-up', 'ArrowUp'],
  'scroll down': ['ChevronDown', 'chevron-down', 'ArrowDown'],
  navigate: ['ArrowRight', 'ChevronRight', 'arrow-right', 'chevron-right'],

  'indicate success': ['CheckCircle', 'check', 'success', 'Check'],
  'show error': ['XCircle', 'error', 'AlertCircle', 'X'],
  'show warning': ['AlertTriangle', 'warning', 'AlertCircle'],
  'show info': ['Info', 'info', 'AlertCircle'],
  'loading state': ['Loader2', 'RefreshCw'],
  loading: ['Loader2', 'RefreshCw'],

  'edit content': ['Edit', 'edit', 'Pencil'],
  'delete item': ['Trash2', 'trash', 'X'],
  'download file': ['Download', 'download'],
  'upload file': ['Upload', 'upload'],
  'copy text': ['Copy', 'copy'],
  search: ['Search', 'search'],
  save: ['Save', 'save', 'Download'],

  'close dialog': ['X', 'close', 'XCircle'],
  'dismiss modal': ['X', 'close'],
  'cancel action': ['X', 'close'],

  'send message': ['Send', 'send', 'MessageSquare'],
  chat: ['message', 'MessageSquare', 'MessageCircle'],
  'user list': ['users', 'Users'],
  email: ['Mail', 'send', 'Send'],
  notification: ['Bell', 'AlertCircle'],

  'file upload': ['Upload', 'upload', 'file'],
  folder: ['folder', 'Folder'],
  'image upload': ['image', 'Image', 'Upload'],
  document: ['File', 'file', 'FileText'],

  'open settings': ['Settings', 'settings', 'Sliders'],
  configure: ['Settings', 'settings', 'Sliders'],

  'open menu': ['Menu', 'menu', 'MoreVertical'],
  'more options': ['MoreVertical', 'MoreHorizontal'],

  'show date': ['calendar', 'Calendar'],
  'show time': ['clock', 'Clock'],

  'light mode': ['sun', 'Sun'],
  'dark mode': ['moon', 'Moon'],

  show: ['Eye', 'eye'],
  hide: ['EyeOff', 'eye'],
  visible: ['Eye', 'eye'],

  secure: ['Lock', 'lock'],
  lock: ['Lock', 'lock'],
  unlock: ['Unlock', 'unlock'],

  favorite: ['Star', 'star', 'Heart', 'heart'],
  like: ['Heart', 'heart'],
  bookmark: ['Bookmark', 'bookmark'],

  refresh: ['RefreshCw', 'refresh'],
  reload: ['RefreshCw', 'refresh'],
  sync: ['RefreshCw', 'sync'],

  expand: ['Maximize2', 'maximize', 'plus'],
  collapse: ['Minimize2', 'minimize', 'minus'],
  fullscreen: ['Maximize2', 'maximize'],

  filter: ['Filter', 'filter', 'Sliders'],
  sort: ['Filter', 'filter'],

  'zoom in': ['ZoomIn', 'plus'],
  'zoom out': ['ZoomOut', 'minus'],

  'grid view': ['Grid', 'grid'],
  'list view': ['List', 'list'],

  play: ['Play', 'play'],
  pause: ['Pause', 'pause'],
  volume: ['Volume2', 'volume'],

  ai: ['Sparkles', 'sparkles', 'Zap'],
  magic: ['Sparkles', 'sparkles'],
  fast: ['Zap', 'zap'],
  power: ['Zap', 'zap'],
}

// ---------------------------------------------------------------------------
// Unified icon collection (mirror of list_icons)
// ---------------------------------------------------------------------------

interface UnifiedIcon {
  name: string
  source: 'ds-brand' | 'lucide-curated'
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
    category: entry.category,
    description: `${entry.name} (DS brand icon)`,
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
      lucideName: i.name,
      commonUsage: i.commonUsage,
      aliases: i.aliases,
    }))
}

function collectIcons(source: 'ds-brand' | 'lucide-curated' | 'all'): UnifiedIcon[] {
  if (source === 'ds-brand') return dsBrandIcons()
  if (source === 'lucide-curated') return lucideCuratedIcons()
  const brand = dsBrandIcons()
  const brandNames = new Set(brand.map((i) => i.name))
  const curated = lucideCuratedIcons().filter((i) => !brandNames.has(i.name))
  return [...brand, ...curated]
}

// ---------------------------------------------------------------------------
// Ranking
// ---------------------------------------------------------------------------

function findByPurpose(pool: UnifiedIcon[], query: string, category?: string): UnifiedIcon[] {
  const q = query.toLowerCase()
  const matches = new Set<UnifiedIcon>()

  for (const [key, names] of Object.entries(purposeMappings)) {
    if (q.includes(key) || key.includes(q)) {
      for (const name of names) {
        const hit = pool.find((i) => i.name === name || i.lucideName === name)
        if (hit) matches.add(hit)
      }
    }
  }

  for (const icon of pool) {
    if (
      icon.name.toLowerCase().includes(q) ||
      icon.tags.some((t) => q.includes(t.toLowerCase()) || t.toLowerCase().includes(q)) ||
      icon.description.toLowerCase().includes(q) ||
      icon.commonUsage?.toLowerCase().includes(q) ||
      icon.aliases?.some((a) => q.includes(a.toLowerCase()))
    ) {
      matches.add(icon)
    }
  }

  let results = [...matches]
  if (category) results = results.filter((i) => i.category === category)
  return results
}

function score(icon: UnifiedIcon, q: string, category?: string): number {
  let s = 0
  const name = icon.name.toLowerCase()
  if (name === q) s += 100
  if (name.includes(q)) s += 50
  if (icon.tags.some((t) => t.toLowerCase() === q)) s += 80
  if (icon.tags.some((t) => t.toLowerCase().includes(q))) s += 40
  if (icon.description.toLowerCase().includes(q)) s += 30
  if (icon.commonUsage?.toLowerCase().includes(q)) s += 60
  if (icon.aliases?.some((a) => a.toLowerCase() === q)) s += 70
  if (icon.aliases?.some((a) => a.toLowerCase().includes(q))) s += 35
  if (category && icon.category === category) s += 30
  // DS-brand icons get a small preference — they're the DS-canonical set.
  if (icon.source === 'ds-brand') s += 5
  return s
}

// ---------------------------------------------------------------------------
// Handler
// ---------------------------------------------------------------------------

export async function searchIcons(params: SearchIconsParams): Promise<string> {
  const { query, category, limit } = params
  const source = params.source ?? 'all'
  const safeLimit = limit ?? 10

  const pool = collectIcons(source)
  const raw = findByPurpose(pool, query, category)
  const q = query.toLowerCase()
  const ranked = raw
    .map((icon) => ({ icon, s: score(icon, q, category) }))
    .sort((a, b) => b.s - a.s)
    .map((entry) => entry.icon)

  const results = ranked.slice(0, safeLimit)
  const curatedNames = new Set(results.map((r) => r.name))
  const lucideExtras = searchLucideIconNames(query)
    .filter((name) => !curatedNames.has(name))
    .slice(0, safeLimit)

  const libraryInfo = resolveLibraryInfo()
  return format(results, lucideExtras, query, category, source, libraryInfo)
}

function format(
  results: UnifiedIcon[],
  lucideExtras: string[],
  query: string,
  category: string | undefined,
  source: 'ds-brand' | 'lucide-curated' | 'all',
  libraryInfo: IconLibraryInfo
): string {
  let out = '# Icon Search Results\n\n'
  out += `**Query**: "${query}"\n`
  if (category) out += `**Category**: ${category}\n`
  if (source !== 'all') out += `**Source**: ${source}\n`
  out += `**Library**: \`${libraryInfo.libraryName}\`\n\n`

  if (results.length === 0 && lucideExtras.length === 0) {
    out += 'No icons found. Try different keywords, or browse the full Lucide library: '
    out += `${libraryInfo.browseUrl}\n`
    return out
  }

  if (results.length > 0) {
    out += `## Recommended (${results.length})\n\n`
    results.forEach((icon, idx) => {
      const rank = idx + 1
      out += `### ${rank}. **${icon.name}** _(${icon.source})_\n\n`
      out += `- Description: ${icon.description}\n`
      out += `- Category: ${icon.category}\n`
      if (icon.commonUsage) out += `- Common usage: ${icon.commonUsage}\n`
      const lucideName = icon.lucideName ?? icon.name
      out += `\n\`\`\`tsx\nimport { ${lucideName} } from '${libraryInfo.libraryName}'\n\n`
      out += `<Icon size="md"><${lucideName} /></Icon>\n\`\`\`\n\n`
    })
  }

  if (lucideExtras.length > 0) {
    out += `## Additional Lucide Matches (${lucideExtras.length})\n\n`
    out += `Names from the full Lucide library (not curated but supported via \`${libraryInfo.libraryName}\`):\n\n`
    lucideExtras.forEach((name) => {
      out += `- **${name}** — \`import { ${name} } from '${libraryInfo.libraryName}'\`\n`
    })
    out += '\n'
  }

  out += `---\n\nBrowse the full Lucide library (~${libraryInfo.totalIcons.toLocaleString()} icons): ${libraryInfo.browseUrl}\n`
  return out
}
