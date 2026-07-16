/**
 * list_components Tool — meta-backed (v3.0.0; RN param stripped in v4.0.0).
 *
 * Enumerates DS components with optional filters against meta.
 * Filters are additive — omitting all returns everything.
 */

import { z } from 'zod'
import { getLightMeta } from '../utils/meta-loader.js'

export const listComponentsSchema = z.object({
  category: z.string().max(100).optional().describe('Filter by category (e.g. "Core & Form"). Matches meta.components[X].category exactly.'),
  deprecated: z.boolean().optional().describe('If true, include ONLY deprecated components. If false, exclude deprecated. Omit to include both.'),
  serverSafe: z.boolean().optional().describe('If true, only components with no "use client" directive (safe in React Server Components).'),
  polymorphic: z.boolean().optional().describe('If true, only components that accept an `as` / `asChild` prop.'),
  kind: z.enum(['component']).optional().describe('Filter by kind. Currently only "component"; reserved for future non-component entries.'),
})

export type ListComponentsParams = z.infer<typeof listComponentsSchema>

export async function listComponents(params: ListComponentsParams = {}): Promise<string> {
  const meta = getLightMeta()
  const { category, deprecated, serverSafe, polymorphic, kind } = params

  const entries = Object.entries(meta.components).filter(([, cmp]) => {
    if (category && cmp.category !== category) return false
    if (deprecated === true && cmp.deprecated === null) return false
    if (deprecated === false && cmp.deprecated !== null) return false
    if (serverSafe !== undefined && cmp.serverSafe !== serverSafe) return false
    if (polymorphic !== undefined && cmp.polymorphic !== polymorphic) return false
    if (kind && cmp.kind !== kind) return false
    return true
  })

  entries.sort(([a], [b]) => a.localeCompare(b))

  const byCategory = new Map<string, string[]>()
  for (const [name, cmp] of entries) {
    const bucket = byCategory.get(cmp.category) ?? []
    bucket.push(name)
    byCategory.set(cmp.category, bucket)
  }

  const filterSummary: string[] = []
  if (category) filterSummary.push(`category="${category}"`)
  if (deprecated !== undefined) filterSummary.push(`deprecated=${deprecated}`)
  if (serverSafe !== undefined) filterSummary.push(`serverSafe=${serverSafe}`)
  if (polymorphic !== undefined) filterSummary.push(`polymorphic=${polymorphic}`)
  if (kind) filterSummary.push(`kind="${kind}"`)

  let response = '# Available Components\n\n'
  response += `Total: ${entries.length} of ${Object.keys(meta.components).length} components`
  if (filterSummary.length > 0) {
    response += ` (filtered: ${filterSummary.join(', ')})`
  }
  response += `\nDS: ${meta.package.name}@${meta.package.version}\n\n`

  if (entries.length === 0) {
    response += '_No components match these filters._\n'
    return response
  }

  const categoriesSorted = [...byCategory.keys()].sort()
  for (const cat of categoriesSorted) {
    const names = byCategory.get(cat)!.sort()
    response += `## ${cat}\n\n`
    for (const name of names) {
      const cmp = meta.components[name]
      const flags: string[] = []
      if (cmp.deprecated) flags.push(`deprecated since ${cmp.deprecated.since}`)
      if (cmp.polymorphic) flags.push('polymorphic')
      if (cmp.serverSafe) flags.push('rsc-safe')
      const flagStr = flags.length > 0 ? ` _(${flags.join('; ')})_` : ''
      response += `- **${name}**${flagStr}\n`
    }
    response += '\n'
  }

  response += '## Usage\n\n'
  response += '- `get_component` — generate JSX for a component\n'
  response += '- `get_component_props` — props schema for a component\n'
  response += '- `get_component_reference` — description + examples + composes + props in one call\n'
  response += '- `get_composition_hints` — which components officially pair with this one\n'
  response += '- `get_component_capabilities` — rsc-safety, polymorphism, ref-forwarding\n'

  return response
}
