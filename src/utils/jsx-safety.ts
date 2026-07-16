/**
 * JSX prop safety helpers.
 *
 * Tool output is JSX SOURCE CODE consumed by downstream agents — it is
 * never rendered by this server. That means a string prop value containing
 * `"`, `<`, `>`, `{`, `}`, or `\` can break out of the attribute and inject
 * arbitrary JSX into the consumer's tree. Smuggled `}` also previously
 * broke the regex-based import-merge in compose-components (closes #19).
 *
 * Policy: reject, don't escape. Rejecting gives the AI caller an
 * actionable error; escaping silently transforms intent.
 */

import { z } from 'zod'
import { McpError, ErrorCode } from '@modelcontextprotocol/sdk/types.js'

const DISALLOWED_JSX_ATTR_CHARS = /[<>"{}\\]/

/**
 * Throw an InvalidParams McpError if a string prop value contains any
 * character that would break out of a JSX attribute.
 */
export function assertSafeJsxAttrString(value: string, propName: string): void {
  if (DISALLOWED_JSX_ATTR_CHARS.test(value)) {
    throw new McpError(
      ErrorCode.InvalidParams,
      `Prop "${propName}" contains a JSX-unsafe character (one of: < > " { } \\). ` +
        `Pass complex content via "children" or compose the JSX yourself.`
    )
  }
}

const JSX_PROP_KEY = /^[a-zA-Z_][a-zA-Z0-9_-]*$/

/**
 * Throw an InvalidParams McpError if a prop name isn't a plausible JSX
 * attribute identifier. Permissive enough for camelCase, kebab-case,
 * data-*, and aria-*; strict enough to reject whitespace and JSX syntax.
 */
export function assertSafeJsxPropKey(key: string): void {
  if (!JSX_PROP_KEY.test(key)) {
    throw new McpError(
      ErrorCode.InvalidParams,
      `Prop name "${key}" is not a valid JSX attribute identifier.`
    )
  }
}

/**
 * Recursive schema for prop values: scalars only at the leaves, with
 * nested objects/arrays of scalars allowed (so {style: {color: 'red'}}
 * still works). Excludes functions, symbols, null, undefined, BigInt.
 */
export type PropValue =
  | string
  | number
  | boolean
  | { [key: string]: PropValue }
  | PropValue[]

const propPrimitiveSchema = z.union([
  z.string().max(8_000),
  z.boolean(),
  z.number(),
])

export const propValueSchema: z.ZodType<PropValue> = z.lazy(() =>
  z.union([propPrimitiveSchema, z.record(propValueSchema), z.array(propValueSchema)])
)

/**
 * Record schema for the `props` argument on get_component and
 * compose_components. Replaces `z.record(z.any())`.
 */
export const propsRecordSchema = z.record(propValueSchema)

/**
 * Reflect a user-supplied string back into markdown output safely.
 * Strips/replaces characters that would let the value escape its
 * surrounding context (backticks, angle brackets, template-literal
 * markers, control chars). Truncates to keep echoes bounded even if
 * the upstream Zod cap is removed.
 */
export function escapeForMarkdownEcho(value: string): string {
  return value
    .slice(0, 200)
    .replace(/[\r\n\t]+/g, ' ')
    // eslint-disable-next-line no-control-regex
    .replace(/[\x00-\x1f\x7f]/g, '')
    .replace(/[`<>]/g, '?')
}
