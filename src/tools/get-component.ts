/**
 * get_component Tool — meta-backed (v3.0.0; RN param stripped in v4.0.0).
 *
 * Generates a ready-to-use JSX snippet: import + component element with
 * the supplied props/children. Prop keys and string values are validated
 * against jsx-safety before interpolation (v2.7.1 #19). Component name +
 * import package come from DS meta (v3.0.0 #47).
 */

import { z } from 'zod'
import {
  getComponent as metaGetComponent,
  getComponentNames,
  getDsPackageName,
} from '../utils/meta-loader.js'
import {
  assertSafeJsxAttrString,
  assertSafeJsxPropKey,
  propsRecordSchema,
} from '../utils/jsx-safety.js'

const componentNames = getComponentNames() as [string, ...string[]]

export const getComponentSchema = z.object({
  componentName: z.enum(componentNames).describe('PascalCase name of the component to generate (e.g. "Button", "DatePicker").'),
  props: propsRecordSchema.optional().describe('Component props as key-value pairs (string|number|boolean primitives, optionally nested in objects/arrays).'),
  children: z.string().max(8_000).optional().describe('Children content for the component (JSX or text).'),
})

export type GetComponentParams = z.infer<typeof getComponentSchema>

function buildPropsString(props: Record<string, unknown>): string {
  return Object.entries(props)
    .map(([key, value]) => {
      assertSafeJsxPropKey(key)
      if (typeof value === 'string') {
        assertSafeJsxAttrString(value, key)
        return `${key}="${value}"`
      } else if (typeof value === 'boolean') {
        return value ? key : ''
      } else if (typeof value === 'number') {
        return `${key}={${value}}`
      } else if (typeof value === 'object' && value !== null) {
        return `${key}={${JSON.stringify(value)}}`
      }
      return ''
    })
    .filter(Boolean)
    .join(' ')
}

export async function getComponent(params: GetComponentParams): Promise<string> {
  const { componentName, props = {}, children } = params

  const cmp = metaGetComponent(componentName)
  if (!cmp) {
    return `Error: \`${componentName}\` is not registered in DS meta.`
  }

  const propsString = buildPropsString(props)
  const propsWithSpace = propsString ? ` ${propsString}` : ''
  const importStatement = `import { ${componentName} } from '${getDsPackageName()}'`

  // Deprecation warning header (surfaces meta.deprecated so agents don't
  // silently emit deprecated components).
  const deprecationHeader = cmp.deprecated
    ? `// ⚠ ${componentName} is deprecated since v${cmp.deprecated.since}; use ${cmp.deprecated.replacedBy} (removal at v${cmp.deprecated.removeAt}).\n`
    : ''

  const hasChildren = children && children.trim().length > 0
  const snippet = hasChildren
    ? `${importStatement}\n\n<${componentName}${propsWithSpace}>\n  ${children}\n</${componentName}>`
    : `${importStatement}\n\n<${componentName}${propsWithSpace} />`

  return `${deprecationHeader}${snippet}`
}
