/**
 * Icon library — surface info for the Lucide catalog.
 *
 * v4.0.0: RN support removed with the rest of the platform code; this
 * module now returns a single fixed shape referencing `lucide-react` for
 * the web. If the DS ever ships an RN sibling package again, add a
 * variant here.
 */

export interface IconLibraryInfo {
  libraryName: 'lucide-react'
  /** Approximate icon count published by Lucide (canonical, deduped) */
  totalIcons: number
  browseUrl: string
  importPattern: string
}

/**
 * Verified against `lucide-react@0.548.0`: ~1,640 PascalCase icon exports.
 * Rounded to 1,500 for agent-facing copy so we don't have to cut a new MCP
 * release every time Lucide adds a handful of new glyphs.
 */
const TOTAL_ICONS = 1500
const LUCIDE_BROWSE_URL = 'https://lucide.dev/icons'

export function resolveLibraryInfo(): IconLibraryInfo {
  return {
    libraryName: 'lucide-react',
    totalIcons: TOTAL_ICONS,
    browseUrl: LUCIDE_BROWSE_URL,
    importPattern: "import { IconName } from 'lucide-react'",
  }
}
