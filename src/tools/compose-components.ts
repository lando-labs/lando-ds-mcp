/**
 * compose_components Tool — meta-backed (v3.0.0; RN param stripped in v4.0.0).
 *
 * Composes multiple DS components into one snippet with a merged import.
 * Uses meta.package.name to build the import, meta.components[X] to
 * validate names, and jsx-safety helpers to reject unsafe values.
 * Post-#19: no regex-based import merge — component names come from the
 * validated Zod enum, not from parsed source strings.
 */

import { z } from 'zod'
import { getComponent } from './get-component.js'
import {
  getComponent as metaGetComponent,
  getComponentNames,
  getDsPackageName,
} from '../utils/meta-loader.js'
import { propsRecordSchema } from '../utils/jsx-safety.js'

const componentNames = getComponentNames() as [string, ...string[]]

export const composeComponentsSchema = z.object({
  components: z
    .array(
      z.object({
        componentName: z.enum(componentNames),
        props: propsRecordSchema.optional(),
        children: z.string().max(8_000).optional(),
      })
    )
    .max(25)
    .describe('Array of components to compose (max 25 per request).'),
})

export type ComposeComponentsParams = z.infer<typeof composeComponentsSchema>

export async function composeComponents(params: ComposeComponentsParams): Promise<string> {
  const { components } = params

  // Refuse the whole request up front if ANY component is not in DS meta —
  // composing means producing a single buildable block, so a partial answer
  // would mislead consumers.
  const unknown = components
    .map((c) => ({ name: c.componentName, cmp: metaGetComponent(c.componentName) }))
    .filter((r) => !r.cmp)
  if (unknown.length > 0) {
    const lines = unknown.map((u) => `  - \`${u.name}\` (not in DS meta)`)
    return `Error: cannot compose — the following components are unavailable:\n${lines.join('\n')}`
  }

  // Generate each component snippet. get_component already handles prop
  // validation + JSX safety, so we let it own that.
  const componentCodes = await Promise.all(
    components.map((c) => getComponent(c))
  )

  // Build the merged import from the validated componentName list — no
  // regex-parsing of generated source (see v2.7.1 #19).
  const importNames = Array.from(new Set(components.map((c) => c.componentName))).sort()
  const mergedImport = `import { ${importNames.join(', ')} } from '${getDsPackageName()}'`

  // Strip each snippet's leading import line (we replace with the merged
  // one). Leading deprecation/warning comment lines survive so agents see
  // them.
  const jsxParts = componentCodes.map((code) => {
    const lines = code.split('\n')
    const jsxStart = lines.findIndex((line) => line.startsWith('<'))
    if (jsxStart === -1) return code
    const commentPrefix = lines
      .slice(0, jsxStart)
      .filter((l) => l.startsWith('//'))
      .join('\n')
    const jsxBlock = lines.slice(jsxStart).join('\n')
    return commentPrefix ? `${commentPrefix}\n${jsxBlock}` : jsxBlock
  })

  return `${mergedImport}\n\n${jsxParts.join('\n\n')}`
}
