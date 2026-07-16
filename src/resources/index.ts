/**
 * MCP Resources — meta-backed (v3.0.0).
 *
 * Component documentation resources are now sourced from DS meta
 * (light + verbose). Token and code-example resources are unchanged.
 */

import { codeExamples } from './code-examples.js'
import { getComponentNames, getVerboseComponent } from '../utils/meta-loader.js'

export interface ResourceContent {
  uri: string
  mimeType: string
  text: string
}

export async function getResource(uri: string): Promise<ResourceContent> {
  // Component documentation: lando-ds://components/{ComponentName}
  if (uri.startsWith('lando-ds://components/')) {
    const componentName = uri.replace('lando-ds://components/', '')

    const cmp = getVerboseComponent(componentName)
    if (!cmp) {
      throw new Error(`Unknown component: ${componentName}`)
    }

    let text = `# ${componentName}\n\n`
    text += `${cmp.description || '_No description in meta._'}\n\n`
    text += `## Import\n\n\`\`\`tsx\nimport { ${componentName} } from '@lando-labs/lando-ds'\n\`\`\`\n\n`

    text += `## Category\n\n`
    text += `- **Category**: ${cmp.category}\n`
    text += `- **Subpath**: \`${cmp.subpath}\`\n\n`

    text += `## Props\n\n`
    const propNames = Object.keys(cmp.props).sort()
    for (const name of propNames) {
      const p = cmp.props[name]
      const required = p.required ? '(required)' : '(optional)'
      const defaultVal = p.default ? ` — default: \`${p.default}\`` : ''
      text += `- **${name}** ${required}: \`${p.type}\`${defaultVal}\n`
      if (p.description) text += `  - ${p.description}\n`
    }
    text += '\n'

    if (cmp.examples.length > 0) {
      text += `## Examples\n\n`
      cmp.examples.forEach((ex) => {
        text += `### ${ex.name}\n\n\`\`\`tsx\n${ex.code}\n\`\`\`\n\n`
      })
    }

    if (cmp.composes && Object.keys(cmp.composes).length > 0) {
      text += `## Composition\n\n`
      for (const [prop, hint] of Object.entries(cmp.composes)) {
        text += `- \`${prop}\` accepts \`${hint.accepts}\` (as \`${hint.as}\`)\n`
      }
      text += '\n'
    }

    if (cmp.deprecated) {
      text += `## ⚠ Deprecated\n\n`
      text += `Deprecated since v${cmp.deprecated.since}. Use \`${cmp.deprecated.replacedBy}\`. Scheduled removal: v${cmp.deprecated.removeAt}.\n\n`
    }

    return { uri, mimeType: 'text/markdown', text }
  }

  if (uri.startsWith('lando-ds://examples/')) {
    const pattern = uri.replace('lando-ds://examples/', '')
    return { uri, mimeType: 'text/plain', text: codeExamples(pattern) }
  }

  throw new Error(`Unknown resource URI: ${uri}`)
}

export function listResources(): Array<{ uri: string; name: string; description: string; mimeType: string }> {
  const resources: Array<{ uri: string; name: string; description: string; mimeType: string }> = []

  for (const name of getComponentNames()) {
    resources.push({
      uri: `lando-ds://components/${name}`,
      name: `${name} Component`,
      description: `Complete documentation for the ${name} component`,
      mimeType: 'text/markdown',
    })
  }

  const examplePatterns = ['login-form', 'card-grid', 'user-profile', 'settings-page', 'data-table']
  examplePatterns.forEach((pattern) => {
    resources.push({
      uri: `lando-ds://examples/${pattern}`,
      name: `Example: ${pattern}`,
      description: `Complete code example for ${pattern.replace('-', ' ')}`,
      mimeType: 'text/plain',
    })
  })

  return resources
}
