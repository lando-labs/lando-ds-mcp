/**
 * get_design_tokens Tool — meta-backed (v3.0.0; RN branch stripped in v4.0.0).
 *
 * Returns DS tokens (colors, spacing, typography, radius, shadows, motion)
 * from `meta.tokens`. Post-brand-neutralization: no baked brand framing —
 * output describes what meta actually declares.
 *
 * Format parameter:
 *   - 'css'  (default) — CSS variable references (`var(--color-*)`).
 *                        Resolves to OKLCH values at runtime in the browser.
 *   - 'hex'            — Raw hex strings from meta (source of truth in JS).
 *   - 'both'           — Both forms per token for agents that need to pick.
 */

import { z } from 'zod'
import { getLightMeta } from '../utils/meta-loader.js'

export const getDesignTokensSchema = z.object({
  format: z
    .enum(['css', 'hex', 'both'])
    .optional()
    .describe(
      "Output format for color values (default 'css'). 'css' returns var(--color-*) references (resolve to OKLCH at runtime). 'hex' returns sRGB hex strings. 'both' returns both."
    ),
})

export type GetDesignTokensParams = z.infer<typeof getDesignTokensSchema>

/**
 * Given a nested token value (which may be a scalar like "#123456" or an
 * object of scalars keyed by shade), yield (path, value) entries.
 * Path is joined with `-` and used both as the tail of the CSS var name
 * and as the display key.
 */
function* walkTokens(node: unknown, path: string[] = []): Generator<{ path: string[]; value: string }> {
  if (node === null || node === undefined) return
  if (typeof node === 'string' || typeof node === 'number') {
    yield { path, value: String(node) }
    return
  }
  if (typeof node === 'object' && !Array.isArray(node)) {
    for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
      yield* walkTokens(v, [...path, k])
    }
    return
  }
  if (Array.isArray(node)) {
    yield { path, value: JSON.stringify(node) }
  }
}

function formatValue(value: string, format: 'css' | 'hex' | 'both', cssVar: string): string {
  if (format === 'css') return `var(${cssVar})`
  if (format === 'hex') return value
  return `var(${cssVar}) — ${value}`
}

function renderCategory(
  title: string,
  root: Record<string, unknown> | undefined,
  cssPrefix: string,
  format: 'css' | 'hex' | 'both'
): string {
  if (!root || Object.keys(root).length === 0) return ''
  let out = `## ${title}\n\n`
  for (const { path, value } of walkTokens(root)) {
    const key = path.join('-')
    const cssVar = `--${cssPrefix}${key}`
    out += `- \`${key}\`: ${formatValue(value, format, cssVar)}\n`
  }
  return out + '\n'
}

export async function getDesignTokens(params: GetDesignTokensParams = {}): Promise<string> {
  const format = params.format ?? 'css'
  const meta = getLightMeta()
  const t = meta.tokens

  let response = `# Design Tokens (${meta.package.name}@${meta.package.version})\n\n`
  response += `Format: \`${format}\`. `
  if (format === 'css') {
    response += 'CSS variable references resolve to OKLCH values at runtime in supporting browsers.\n\n'
  } else if (format === 'hex') {
    response += 'sRGB hex strings (source of truth in JS). CSS runtime form is OKLCH; see `format: "css"` for those references.\n\n'
  } else {
    response += 'Both CSS variable references and hex source values.\n\n'
  }

  response += renderCategory('Colors — semantic', t.colors.semantic as Record<string, unknown>, 'color-', format)
  response += renderCategory('Colors — brand', t.colors.brand as Record<string, unknown>, 'color-', format)
  response += renderCategory('Spacing', t.spacing as Record<string, unknown>, 'spacing-', format)
  response += renderCategory('Typography', t.typography as Record<string, unknown>, 'font-', format)
  response += renderCategory('Radius', t.radius as Record<string, unknown>, 'radius-', format)
  response += renderCategory('Shadows', t.shadows as Record<string, unknown>, 'shadow-', format)
  response += renderCategory('Motion', t.motion as Record<string, unknown>, '', format)

  response += '## Usage\n\n'
  response += '```css\n'
  response += '.my-component {\n'
  response += '  color: var(--color-primary);\n'
  response += '  padding: var(--spacing-md);\n'
  response += '  border-radius: var(--radius-lg);\n'
  response += '  box-shadow: var(--shadow-md);\n'
  response += '}\n'
  response += '```\n'

  return response
}
