/**
 * get_component_reference Tool — merged docs + examples (v3.0.0).
 *
 * Single-call full component context, replacing v2.x's split between
 * `get_component_docs` and `get_usage_example`. Reads from verbose meta
 * (description, examples, composes, appliesClassNames) and augments with
 * light meta (category, platforms, deprecation).
 *
 * The `include` array is optional; omitting it returns all sections.
 * Consumers who need a lighter payload can pass e.g. `include: ['examples']`.
 */

import { z } from 'zod'
import {
  getVerboseComponent,
  getComponentNames,
  renderHtmlAttrsFooter,
} from '../utils/meta-loader.js'

const componentNames = getComponentNames() as [string, ...string[]]

export const getComponentReferenceSchema = z.object({
  componentName: z.enum(componentNames).describe('PascalCase name of the component (e.g. "Button", "DatePicker").'),
  include: z
    .array(z.enum(['description', 'examples', 'composes', 'props', 'appliesClassNames']))
    .max(5)
    .optional()
    .describe(
      "Sections to include (default: description + examples + composes + props). Omit or pass all values for full reference. 'appliesClassNames' is only present for components whose maintainer chose to expose theming class-name maps."
    ),
})

export type GetComponentReferenceParams = z.infer<typeof getComponentReferenceSchema>

const DEFAULT_INCLUDE = ['description', 'examples', 'composes', 'props'] as const

function renderPropsSection(props: Record<string, { type: string; required: boolean; default: string | null; description?: string }>): string {
  const names = Object.keys(props).sort()
  if (names.length === 0) return '_No props._\n'
  let out = ''
  for (const name of names) {
    const p = props[name]
    const req = p.required ? '**required**' : 'optional'
    out += `- \`${name}\` (${req}, type: \`${p.type}\`)`
    if (p.default) out += `, default: \`${p.default}\``
    out += `\n`
    if (p.description) out += `  - ${p.description}\n`
  }
  return out
}

function renderComposesSection(composes: Record<string, { accepts: string; as: string }> | null): string {
  if (!composes || Object.keys(composes).length === 0) return '_No formal composition hints._\n'
  let out = ''
  for (const [prop, hint] of Object.entries(composes)) {
    out += `- \`${prop}\` accepts a \`${hint.accepts}\` (as \`${hint.as}\`)\n`
  }
  return out
}

function renderAppliesClassNames(map: Record<string, Record<string, string>> | null): string {
  if (!map || Object.keys(map).length === 0) return '_No theming class-name maps exposed._\n'
  let out = ''
  for (const [variantProp, classMap] of Object.entries(map)) {
    out += `- **${variantProp}**\n`
    for (const [variant, className] of Object.entries(classMap)) {
      out += `  - \`${variant}\` → \`${className}\`\n`
    }
  }
  return out
}

export async function getComponentReference(params: GetComponentReferenceParams): Promise<string> {
  const { componentName } = params
  const include = new Set(params.include ?? DEFAULT_INCLUDE)

  const cmp = getVerboseComponent(componentName)
  if (!cmp) {
    return `Error: \`${componentName}\` is not registered in DS meta.`
  }

  let out = `# ${componentName}\n\n`
  out += `**Category**: ${cmp.category}\n`
  out += `**Subpath**: \`${cmp.subpath}\`\n`
  if (cmp.ref) out += `**Ref**: forwards to \`${cmp.ref}\`\n`
  if (cmp.polymorphic) out += `**Polymorphic**: yes (\`as\` / \`asChild\`)\n`
  if (cmp.serverSafe) out += `**RSC-safe**: yes\n`
  if (cmp.deprecated) {
    out += `**⚠ Deprecated**: since v${cmp.deprecated.since}; use \`${cmp.deprecated.replacedBy}\`; removal at v${cmp.deprecated.removeAt}\n`
  }
  out += '\n'

  if (include.has('description')) {
    out += `## Description\n\n${cmp.description || '_No description in meta._'}\n\n`
  }

  if (include.has('examples')) {
    out += `## Examples\n\n`
    if (cmp.examples.length === 0) {
      out += '_No examples in meta yet._\n\n'
    } else {
      cmp.examples.forEach((ex, idx) => {
        out += `### ${idx + 1}. ${ex.name}\n\n`
        out += '```tsx\n'
        out += ex.code + '\n'
        out += '```\n\n'
      })
    }
  }

  if (include.has('composes')) {
    out += `## Composition\n\n${renderComposesSection(cmp.composes)}\n`
  }

  if (include.has('props')) {
    out += `## Props\n\n${renderPropsSection(cmp.props)}`
    out += renderHtmlAttrsFooter(cmp)
    out += '\n'
  }

  if (include.has('appliesClassNames')) {
    out += `## Theming Class Names\n\n${renderAppliesClassNames(cmp.appliesClassNames)}\n`
  }

  return out
}
