/**
 * get_theme_presets Tool — meta-backed since v3.1.1.
 *
 * Reads DS theme presets directly from `meta.themePresets` (schema 1.1+,
 * DS#437). Falls back to a minimal informational message when the loaded
 * meta predates schema 1.1 — that path is defensive only; the shipped MCP
 * always bundles current meta.
 */

import { z } from 'zod'
import { getLightMeta } from '../utils/meta-loader.js'

export const getThemePresetsSchema = z.object({})

export type GetThemePresetsParams = z.infer<typeof getThemePresetsSchema>

export async function getThemePresets(_params: GetThemePresetsParams = {}): Promise<string> {
  const meta = getLightMeta()

  let out = `# Theme Presets (${meta.package.name}@${meta.package.version})\n\n`
  out += 'The DS ships opt-in theme presets rather than baking a brand identity as the default. Pick one when generating themed code, or apply your own ramps against the neutral base.\n\n'

  if (!meta.themePresets || Object.keys(meta.themePresets.presets).length === 0) {
    out += '_This meta snapshot predates the `themePresets` block (schema 1.1). Refresh the MCP by running `npm run copy:ds-meta && npm run build && npm pack && npm install -g <tgz>` to pick up the current preset list._\n'
    return out
  }

  const { default: defaultId, presets } = meta.themePresets
  const ids = Object.keys(presets).sort((a, b) => {
    // Default preset first, then alphabetical
    if (a === defaultId) return -1
    if (b === defaultId) return 1
    return a.localeCompare(b)
  })

  out += `**Default preset**: \`${defaultId}\`\n\n`

  for (const id of ids) {
    const p = presets[id]
    const badge = p.isDefault ? ' _(default)_' : ''
    out += `## \`${p.id}\`${badge}\n\n`
    if (p.description) out += `${p.description}\n\n`
  }

  out += '## Applying a preset\n\n'
  out += 'Preset selection is handled by the DS `themePresets` module; consumers import the preset they want and set it via the theme provider (see the DS README for the current API).\n'

  return out
}
