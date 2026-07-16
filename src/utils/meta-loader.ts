/**
 * DS meta loader — runtime-dep-backed since v4.0.0.
 *
 * Reads the DS meta from the `@lando-labs/lando-ds-meta` npm package
 * (default export is `meta.json`, `/verbose` for the verbose bundle).
 * Types come from the same package. Replaces the v3.x build-time copy
 * workflow (`scripts/copy-ds-meta.ts` + baked `src/data/ds-meta.*.json`).
 *
 * Compat: MCP supports schema version ^1.0. Bumps within 1.x are additive;
 * 2.x would be a breaking change and requires an MCP major bump too.
 */

import { createRequire } from 'module'
import type {
  LightMeta,
  VerboseMeta,
  LightComponentMeta,
  VerboseComponentMeta,
  HookMeta,
  IconRegistryEntry,
  MetaSchemaVersion,
} from '@lando-labs/lando-ds-meta/types'

// The meta subpackage's `exports` map serves JSON at `.` and `./verbose`.
// TypeScript's static `import ... with { type: 'json' }` friction here is
// that the package's types.d.ts describes the JSON *shape* but doesn't
// declare a `default` export. Using `createRequire` bypasses the typing
// mismatch and reads the JSON directly (the package explicitly declares
// `"type": "module"` on its own, but `createRequire` works fine in ESM
// consumers for the "give me the JSON blob" case).
const requireJson = createRequire(import.meta.url)
const meta = requireJson('@lando-labs/lando-ds-meta') as LightMeta
const verboseMetaRaw = requireJson('@lando-labs/lando-ds-meta/verbose') as VerboseMeta

// Re-export types so consumers keep importing from meta-loader (avoids a
// churn ripple across every tool file just to change the import origin).
export type {
  LightMeta,
  VerboseMeta,
  LightComponentMeta,
  VerboseComponentMeta,
  HookMeta,
  IconRegistryEntry,
  MetaSchemaVersion,
}

const lightMeta = meta

// ---------------------------------------------------------------------------
// Compat
// ---------------------------------------------------------------------------

const SUPPORTED_SCHEMA_MAJOR = 1

export class MetaCompatError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'MetaCompatError'
  }
}

function assertCompatibleSchema(schemaVersion: unknown, source: string): void {
  if (typeof schemaVersion !== 'string') {
    throw new MetaCompatError(
      `Meta from "${source}" is missing $schemaVersion. Cannot verify compatibility.`
    )
  }
  const match = /^(\d+)\.(\d+)$/.exec(schemaVersion)
  if (!match) {
    throw new MetaCompatError(
      `Meta from "${source}" has malformed $schemaVersion "${schemaVersion}" (expected MAJOR.MINOR).`
    )
  }
  const major = Number(match[1])
  if (major !== SUPPORTED_SCHEMA_MAJOR) {
    throw new MetaCompatError(
      `Meta from "${source}" declares schema v${schemaVersion}; MCP supports v${SUPPORTED_SCHEMA_MAJOR}.x only. Bump the MCP major to support a newer schema.`
    )
  }
}

assertCompatibleSchema(lightMeta.$schemaVersion, '@lando-labs/lando-ds-meta')

const verboseMeta = verboseMetaRaw
assertCompatibleSchema(verboseMeta.$schemaVersion, '@lando-labs/lando-ds-meta/verbose')

/**
 * The light meta — always available. Prefer this for anything that doesn't
 * need descriptions, examples, composes, or appliesClassNames.
 */
export function getLightMeta(): LightMeta {
  return lightMeta
}

/**
 * The verbose meta. Use when the tool needs descriptions, examples,
 * composes, or appliesClassNames.
 */
export function getVerboseMeta(): VerboseMeta {
  return verboseMeta
}

// ---------------------------------------------------------------------------
// Convenience accessors used across tools.
// ---------------------------------------------------------------------------

export function getComponentNames(): string[] {
  return Object.keys(lightMeta.components).sort()
}

export function getComponent(name: string): LightComponentMeta | undefined {
  return lightMeta.components[name]
}

export function getVerboseComponent(name: string): VerboseComponentMeta | undefined {
  return verboseMeta.components[name]
}

export function getDsPackageName(): string {
  return lightMeta.package.name
}

export function getDsVersion(): string {
  return lightMeta.package.version
}

export function getSchemaVersion(): MetaSchemaVersion {
  return lightMeta.$schemaVersion
}

export function getHookNames(): string[] {
  return lightMeta.hooks ? Object.keys(lightMeta.hooks).sort() : []
}

export function getHook(name: string): HookMeta | undefined {
  return lightMeta.hooks?.[name]
}

// ---------------------------------------------------------------------------
// HTML-attrs pass-through helpers — MCP-specific rendering logic, not part
// of the DS meta shape. Kept as-is from v3.x.
// ---------------------------------------------------------------------------

const HTML_ATTRS_FOOTER_OWN_PROPS_THRESHOLD = 3

export function likelySpreadsHtmlAttrs(cmp: LightComponentMeta): boolean {
  const ownPropsCount = Object.keys(cmp.props).length
  if (ownPropsCount >= HTML_ATTRS_FOOTER_OWN_PROPS_THRESHOLD) return false
  return cmp.polymorphic || cmp.ref !== null
}

export function renderHtmlAttrsFooter(cmp: LightComponentMeta): string {
  if (cmp.extends && cmp.extends.length > 0) {
    const chain = cmp.extends.map((t) => `\`${t}\``).join(', ')
    return (
      `\n> _Also accepts everything in: ${chain}. ` +
      `(Standard React/HTML attributes like className, id, aria-\\*, and event handlers propagate through.)_\n`
    )
  }
  if (!likelySpreadsHtmlAttrs(cmp)) return ''
  const refPart = cmp.ref ? ` (forwards to \`${cmp.ref}\`)` : ''
  return (
    `\n> _Note: this component may accept additional standard React/HTML attributes${refPart} ` +
    `(className, id, aria-\\*, event handlers) not enumerated here. See the component source in the DS for the full extends chain._\n`
  )
}
