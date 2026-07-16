/**
 * search_icons Tool — meta-backed sources, brand-neutral.
 *
 * Semantic search across DS-brand + full Lucide catalog. Same source
 * filter as list_icons ('ds-brand' | 'lucide' | 'all'). Purpose mappings
 * boost recall; metadata-annotated icons score higher (richer signal);
 * bare Lucide names still match via name substring for long-tail queries.
 */

import { z } from 'zod'
import { collectIcons, type UnifiedIcon } from './list-icons.js'
import { resolveLibraryInfo, type IconLibraryInfo } from '../utils/icon-library.js'

export const searchIconsSchema = z.object({
  query: z
    .string()
    .max(8_000)
    .describe('What you want to accomplish (e.g. "show user profile", "indicate success", "navigate home").'),
  category: z.string().max(100).optional().describe('Optional: filter to this category (only matches icons with categorized metadata).'),
  source: z
    .enum(['ds-brand', 'lucide', 'all'])
    .optional()
    .describe("Icon source (default 'all')."),
  limit: z
    .number()
    .int()
    .min(1)
    .max(200)
    .optional()
    .describe('Maximum matches to return (default: 10, max: 200).'),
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
      (icon.description && icon.description.toLowerCase().includes(q)) ||
      icon.commonUsage?.toLowerCase().includes(q) ||
      icon.aliases?.some((a) => q.includes(a.toLowerCase()))
    ) {
      matches.add(icon)
    }
  }

  let results = [...matches]
  if (category) results = results.filter((i) => i.annotated && i.category === category)
  return results
}

function score(icon: UnifiedIcon, q: string, category?: string): number {
  let s = 0
  const name = icon.name.toLowerCase()
  if (name === q) s += 100
  if (name.includes(q)) s += 50
  if (icon.tags.some((t) => t.toLowerCase() === q)) s += 80
  if (icon.tags.some((t) => t.toLowerCase().includes(q))) s += 40
  if (icon.description && icon.description.toLowerCase().includes(q)) s += 30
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

  const libraryInfo = resolveLibraryInfo()
  return format(results, query, category, source, libraryInfo)
}

function format(
  results: UnifiedIcon[],
  query: string,
  category: string | undefined,
  source: 'ds-brand' | 'lucide' | 'all',
  libraryInfo: IconLibraryInfo
): string {
  let out = '# Icon Search Results\n\n'
  out += `**Query**: "${query}"\n`
  if (category) out += `**Category**: ${category}\n`
  if (source !== 'all') out += `**Source**: ${source}\n`
  out += `**Library**: \`${libraryInfo.libraryName}\`\n\n`

  if (results.length === 0) {
    out += 'No icons found. Try different keywords, or browse the full Lucide library: '
    out += `${libraryInfo.browseUrl}\n`
    return out
  }

  out += `## Matches (${results.length})\n\n`
  results.forEach((icon, idx) => {
    const rank = idx + 1
    if (icon.annotated) {
      out += `### ${rank}. **${icon.name}** _(${icon.source})_\n\n`
      if (icon.description) out += `- Description: ${icon.description}\n`
      if (icon.category) out += `- Category: ${icon.category}\n`
      if (icon.commonUsage) out += `- Common usage: ${icon.commonUsage}\n`
      const lucideName = icon.lucideName ?? icon.name
      out += `\n\`\`\`tsx\nimport { ${lucideName} } from '${libraryInfo.libraryName}'\n\n`
      out += `<Icon size="md"><${lucideName} /></Icon>\n\`\`\`\n\n`
    } else {
      out += `${rank}. **${icon.name}** — \`import { ${icon.name} } from '${libraryInfo.libraryName}'\`\n`
    }
  })

  out += `\n---\n\nBrowse the full Lucide catalog (~${libraryInfo.totalIcons.toLocaleString()} icons): ${libraryInfo.browseUrl}\n`
  return out
}
