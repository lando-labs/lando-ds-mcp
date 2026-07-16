/**
 * get_component_props Tool — meta-backed (v3.0.0).
 *
 * Returns a TypeScript interface for the requested component's props,
 * derived from `meta.components[X].props`. Names in meta are PascalCase
 * (Button, DatePicker) — this tool accepts them as-is.
 *
 * Post-#40: props already come from meta in structured form (type,
 * required, default, description). This tool renders that as a TS
 * interface for AI consumers who want a familiar shape. A future
 * `format: 'jsonSchema'` param can expose the raw structured form.
 */

import { z } from 'zod'
import { getComponent, getComponentNames, renderHtmlAttrsFooter } from '../utils/meta-loader.js'

const componentNames = getComponentNames() as [string, ...string[]]

export const getComponentPropsSchema = z.object({
  componentName: z.enum(componentNames).describe('PascalCase name of the component (e.g. "Button", "DatePicker"). Must be a name in `list_components`.'),
})

export type GetComponentPropsParams = z.infer<typeof getComponentPropsSchema>

function renderPropLine(name: string, prop: { type: string; required: boolean; default: string | null; description?: string }): string {
  const optional = prop.required ? '' : '?'
  const jsdocParts: string[] = []
  if (prop.description) jsdocParts.push(prop.description)
  if (prop.default) jsdocParts.push(`@default ${prop.default}`)

  const jsdoc = jsdocParts.length > 0 ? `  /** ${jsdocParts.join(' — ')} */\n` : ''
  return `${jsdoc}  ${name}${optional}: ${prop.type}\n`
}

export async function getComponentProps(params: GetComponentPropsParams): Promise<string> {
  const { componentName } = params
  const cmp = getComponent(componentName)
  if (!cmp) {
    // Should be prevented by the Zod enum, but keep the guard for safety.
    throw new Error(`Component "${componentName}" not found in DS meta.`)
  }

  const propNames = Object.keys(cmp.props).sort()
  const propLines = propNames.map((n) => renderPropLine(n, cmp.props[n])).join('')

  let out = `/**\n * ${componentName}Props\n * Category: ${cmp.category}\n`
  if (cmp.deprecated) {
    out += ` * DEPRECATED since ${cmp.deprecated.since} — use ${cmp.deprecated.replacedBy} (removal ${cmp.deprecated.removeAt})\n`
  }
  out += ` */\ninterface ${componentName}Props {\n${propLines}}\n`
  out += renderHtmlAttrsFooter(cmp)

  return out
}
