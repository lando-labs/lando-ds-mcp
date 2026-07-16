/**
 * get_composition_hints Tool (new in v3.0.0).
 *
 * Returns the DS's authoritative composition hints for a component —
 * `meta.verbose.components[X].composes` — which prop of X naturally
 * accepts which other component as its value. Populated for the obvious
 * cases (Button.leftIcon → Icon, Card → CardHeader/Body/Footer, etc.).
 *
 * Agents use this to know what other components officially pair with the
 * one they're rendering, without having to grep through examples.
 */

import { z } from 'zod'
import { getVerboseComponent, getComponentNames } from '../utils/meta-loader.js'

const componentNames = getComponentNames() as [string, ...string[]]

export const getCompositionHintsSchema = z.object({
  componentName: z
    .enum(componentNames)
    .describe('PascalCase name of the component (e.g. "Button", "Card") to fetch composition hints for.'),
})

export type GetCompositionHintsParams = z.infer<typeof getCompositionHintsSchema>

export async function getCompositionHints(params: GetCompositionHintsParams): Promise<string> {
  const { componentName } = params

  const cmp = getVerboseComponent(componentName)
  if (!cmp) {
    return `Error: \`${componentName}\` is not registered in DS meta.`
  }

  let out = `# Composition Hints: ${componentName}\n\n`

  if (!cmp.composes || Object.keys(cmp.composes).length === 0) {
    out += '_No formal composition hints in DS meta for this component. This does not necessarily mean nothing pairs with it — the DS only populates the obvious cases (e.g. `Button.leftIcon → Icon`)._\n'
    return out
  }

  out += 'These are the DS-authoritative composition hints — for each of the listed props, the DS expects the specified component (or shape) as the value.\n\n'

  for (const [prop, hint] of Object.entries(cmp.composes)) {
    out += `- **\`${prop}\`** accepts a \`${hint.accepts}\` (as \`${hint.as}\`)\n`
  }

  out += '\n'
  out += 'Use `get_component_reference` for the full component reference including these hints and examples.\n'

  return out
}
