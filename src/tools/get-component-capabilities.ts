/**
 * get_component_capabilities Tool — meta-backed (v3.0.0; RN axes stripped in v4.0.0).
 *
 * Exposes DS capability axes for AI consumers so they can filter or
 * validate before generating code:
 *
 *   - rscSafe        — no `'use client'` directive; safe in RSC trees
 *   - clientOnly     — inverse of rscSafe
 *   - polymorphic    — accepts `as` / `asChild` prop
 *   - withRef        — wraps with React.forwardRef
 *   - deprecated     — deprecation marker with replacement hint
 *
 * Query modes:
 *   1. Full matrix — no args
 *   2. Single component — `{ component: 'Button' }`
 *   3. Filtered — `{ rscSafe, polymorphic, withRef, deprecated }`
 */

import { z } from 'zod'
import {
  getLightMeta,
  getComponent,
  type LightComponentMeta,
} from '../utils/meta-loader.js'

export const getComponentCapabilitiesSchema = z.object({
  component: z.string().max(200).optional().describe('Optional: PascalCase component name (e.g. "Button", "DatePicker") to query a single entry.'),
  rscSafe: z.boolean().optional().describe('Filter to server-safe components (no "use client" directive).'),
  clientOnly: z.boolean().optional().describe('Filter to client-only components (have "use client" directive).'),
  polymorphic: z.boolean().optional().describe('Filter to components that accept `as` / `asChild` prop.'),
  withRef: z.boolean().optional().describe('Filter to components that expose a forwarded ref.'),
  deprecated: z.boolean().optional().describe('If true, include ONLY deprecated components. If false, exclude them.'),
})

export type GetComponentCapabilitiesParams = z.infer<typeof getComponentCapabilitiesSchema>

function formatEntry(name: string, cmp: LightComponentMeta): string {
  let out = `### ${name}\n\n`
  out += `- **kind**: \`${cmp.kind}\`\n`
  out += `- **category**: ${cmp.category}\n`
  out += `- **rsc-safe**: ${cmp.serverSafe ? 'yes' : 'no'}\n`
  out += `- **client-only**: ${cmp.useClient ? 'yes' : 'no'}\n`
  out += `- **polymorphic**: ${cmp.polymorphic ? 'yes' : 'no'}\n`
  out += `- **ref**: ${cmp.ref ? `forwards to \`${cmp.ref}\`` : 'none'}\n`
  out += `- **subpath**: \`${cmp.subpath}\`\n`
  if (cmp.deprecated) {
    out += `- **deprecated**: since v${cmp.deprecated.since}; use \`${cmp.deprecated.replacedBy}\`; removal at v${cmp.deprecated.removeAt}\n`
  }
  return out
}

export async function getComponentCapabilities(
  params: GetComponentCapabilitiesParams
): Promise<string> {
  const meta = getLightMeta()

  // ---- Single-component mode ---------------------------------------------
  if (params.component) {
    const cmp = getComponent(params.component)
    if (!cmp) {
      const known = Object.keys(meta.components).sort().slice(0, 20).join(', ')
      return `Error: \`${params.component}\` is not registered in DS meta.\n\nSample known components: ${known}, …`
    }
    return `# Capability: ${params.component}\n\n${formatEntry(params.component, cmp)}`
  }

  // ---- Matrix / filtered mode --------------------------------------------
  const { rscSafe, clientOnly, polymorphic, withRef, deprecated } = params

  const withRefSet = new Set(meta.capabilities.withRef)

  const entries = Object.entries(meta.components).filter(([name, cmp]) => {
    if (rscSafe !== undefined && cmp.serverSafe !== rscSafe) return false
    if (clientOnly !== undefined && cmp.useClient !== clientOnly) return false
    if (polymorphic !== undefined && cmp.polymorphic !== polymorphic) return false
    if (withRef !== undefined) {
      if (withRefSet.has(name) !== withRef) return false
    }
    if (deprecated === true && cmp.deprecated === null) return false
    if (deprecated === false && cmp.deprecated !== null) return false
    return true
  })

  entries.sort(([a], [b]) => a.localeCompare(b))

  const filters: string[] = []
  if (rscSafe !== undefined) filters.push(`rscSafe=${rscSafe}`)
  if (clientOnly !== undefined) filters.push(`clientOnly=${clientOnly}`)
  if (polymorphic !== undefined) filters.push(`polymorphic=${polymorphic}`)
  if (withRef !== undefined) filters.push(`withRef=${withRef}`)
  if (deprecated !== undefined) filters.push(`deprecated=${deprecated}`)

  let out = '# Component Capabilities\n\n'
  out += `Showing ${entries.length} of ${Object.keys(meta.components).length} components`
  if (filters.length > 0) out += ` (filtered: ${filters.join(', ')})`
  out += `\nDS: ${meta.package.name}@${meta.package.version}\n\n`

  // Summary counts for the unfiltered matrix
  if (filters.length === 0) {
    out += '## Summary\n\n'
    out += `- rsc-safe: ${meta.capabilities.rscSafe.length}\n`
    out += `- client-only: ${meta.capabilities.clientOnly.length}\n`
    out += `- polymorphic: ${meta.capabilities.polymorphic.length}\n`
    out += `- with-ref: ${meta.capabilities.withRef.length}\n\n`
  }

  if (entries.length === 0) {
    out += '_No components match these filters._\n'
    return out
  }

  for (const [name, cmp] of entries) {
    out += formatEntry(name, cmp)
    out += '\n'
  }

  return out
}
