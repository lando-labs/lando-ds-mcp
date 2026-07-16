/**
 * list_hooks Tool — meta-backed (v3.3.0).
 *
 * Enumerates DS utility hooks with optional filters against meta.hooks
 * (schema 1.3, DS#504). Filters are additive — omitting all returns
 * everything. Groups by category for scan-ability (matches list_components
 * shape).
 */

import { z } from 'zod'
import { getLightMeta, type HookMeta } from '../utils/meta-loader.js'

export const listHooksSchema = z.object({
  category: z
    .string()
    .max(100)
    .optional()
    .describe(
      'Filter by category (e.g. "state", "dom", "browser", "a11y"). Matches meta.hooks[X].category exactly.'
    ),
  serverSafe: z
    .boolean()
    .optional()
    .describe(
      'If true, only hooks safe in React Server Components (no "use client" required).'
    ),
})

export type ListHooksParams = z.infer<typeof listHooksSchema>

export async function listHooks(params: ListHooksParams = {}): Promise<string> {
  const meta = getLightMeta()
  const hooks = meta.hooks ?? {}
  const { category, serverSafe } = params

  const entries: Array<[string, HookMeta]> = Object.entries(hooks).filter(([, h]) => {
    if (category && h.category !== category) return false
    if (serverSafe !== undefined && h.serverSafe !== serverSafe) return false
    return true
  })

  entries.sort(([a], [b]) => a.localeCompare(b))

  const byCategory = new Map<string, string[]>()
  for (const [name, h] of entries) {
    const bucket = byCategory.get(h.category) ?? []
    bucket.push(name)
    byCategory.set(h.category, bucket)
  }

  const filterSummary: string[] = []
  if (category) filterSummary.push(`category="${category}"`)
  if (serverSafe !== undefined) filterSummary.push(`serverSafe=${serverSafe}`)

  const totalHooks = Object.keys(hooks).length

  let response = '# Available Hooks\n\n'
  response += `Total: ${entries.length} of ${totalHooks} hooks`
  if (filterSummary.length > 0) {
    response += ` (filtered: ${filterSummary.join(', ')})`
  }
  response += `\nDS: ${meta.package.name}@${meta.package.version}\n\n`

  if (totalHooks === 0) {
    response += '_No hooks in loaded meta._ '
    response += `The DS emits hooks starting with meta schema 1.3 (DS v0.56.0+); current schema is v${meta.$schemaVersion}.\n`
    return response
  }

  if (entries.length === 0) {
    response += '_No hooks match these filters._\n'
    return response
  }

  const categoriesSorted = [...byCategory.keys()].sort()
  for (const cat of categoriesSorted) {
    const names = byCategory.get(cat)!.sort()
    response += `## ${cat}\n\n`
    for (const name of names) {
      const h = hooks[name]
      const flags: string[] = []
      if (h.serverSafe) flags.push('rsc-safe')
      const flagStr = flags.length > 0 ? ` _(${flags.join('; ')})_` : ''
      response += `- **${name}**${flagStr} — \`${h.signature}\`\n`
    }
    response += '\n'
  }

  response += '## Usage\n\n'
  response += `- All hooks import from \`${Object.values(hooks)[0]?.subpath ?? '@lando-labs/lando-ds/hooks'}\`\n`
  response += '- `get_hook` — full detail for a single hook (signature, returns, description, RSC safety)\n'

  return response
}
