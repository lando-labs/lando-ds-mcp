/**
 * get_hook Tool — meta-backed (v3.3.0).
 *
 * Full detail for a single DS utility hook — signature, returns, category,
 * RSC safety, subpath, description, and an import snippet. Mirrors the
 * `get_component` shape for the hooks side of the DS meta (schema 1.3,
 * DS#504).
 */

import { z } from 'zod'
import { getHook, getHookNames } from '../utils/meta-loader.js'

// Dynamic hook enum — derived from meta at module load. If meta pre-dates
// schema 1.3 (no hooks), fall back to a placeholder so the Zod enum still
// constructs; the runtime call will surface a clean "hooks unavailable" error.
const _hookNames = getHookNames()
const hookNameEnum = (_hookNames.length > 0 ? _hookNames : ['__none__']) as [string, ...string[]]

export const getHookSchema = z.object({
  hookName: z
    .enum(hookNameEnum)
    .describe('Name of the hook to fetch (e.g. "useDisclosure", "useDebouncedValue").'),
})

export type GetHookParams = z.infer<typeof getHookSchema>

export async function getHook_tool(params: GetHookParams): Promise<string> {
  const { hookName } = params

  const h = getHook(hookName)
  if (!h) {
    if (_hookNames.length === 0) {
      return `Error: no hooks in loaded DS meta. The DS emits hooks starting with meta schema 1.3 (DS v0.56.0+).`
    }
    return `Error: \`${hookName}\` is not registered in DS meta.`
  }

  const rscTag = h.serverSafe ? 'rsc-safe' : 'client-only'
  const importStatement = `import { ${hookName} } from '${h.subpath}'`

  let out = `# ${hookName}\n\n`
  out += `- **Category**: ${h.category}\n`
  out += `- **Signature**: \`${h.signature}\`\n`
  out += `- **Returns**: \`${h.returns}\`\n`
  out += `- **RSC safety**: ${rscTag}${h.useClient ? ' (requires "use client" boundary)' : ''}\n`
  out += `- **Subpath**: \`${h.subpath}\`\n\n`

  out += '## Import\n\n'
  out += '```tsx\n'
  out += `${importStatement}\n`
  out += '```\n\n'

  out += '## Description\n\n'
  out += `${h.description.trim()}\n`

  return out
}
