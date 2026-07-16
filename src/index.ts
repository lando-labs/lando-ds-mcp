#!/usr/bin/env node

/**
 * Lando Labs Design System MCP Server
 *
 * Provides AI agents with access to the Lando Labs Design System through
 * the Model Context Protocol. Meta-backed since v3.0.0 — reads component,
 * token, icon, and capability metadata from the DS-emitted meta artifacts
 * (see src/utils/meta-loader.ts).
 *
 * Version: 4.1.0
 * Tools: 15 (list_components, get_component, get_component_props,
 *            get_component_reference, compose_components, get_design_tokens,
 *            get_animation_examples, list_icons, search_icons,
 *            get_component_capabilities, get_composition_hints,
 *            get_theme_presets, get_ds_metadata, list_hooks, get_hook)
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import {
  CallToolRequestSchema,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  ReadResourceRequestSchema,
  ListPromptsRequestSchema,
  GetPromptRequestSchema,
  ErrorCode,
  McpError,
} from '@modelcontextprotocol/sdk/types.js'
import { handleError } from './utils/error-envelope.js'
import { getComponentNames, getDsVersion, getHookNames } from './utils/meta-loader.js'

// Tools
import { listComponents, listComponentsSchema } from './tools/list-components.js'
import { getComponent, getComponentSchema } from './tools/get-component.js'
import { getComponentProps, getComponentPropsSchema } from './tools/get-component-props.js'
import { getComponentReference, getComponentReferenceSchema } from './tools/get-component-reference.js'
import { composeComponents, composeComponentsSchema } from './tools/compose-components.js'
import { getDesignTokens, getDesignTokensSchema } from './tools/get-design-tokens.js'
import { getAnimationExamples, getAnimationExamplesSchema } from './tools/get-animation-examples.js'
import { listIcons, listIconsSchema } from './tools/list-icons.js'
import { searchIcons, searchIconsSchema } from './tools/search-icons.js'
import { getComponentCapabilities, getComponentCapabilitiesSchema } from './tools/get-component-capabilities.js'
import { getCompositionHints, getCompositionHintsSchema } from './tools/get-composition-hints.js'
import { getThemePresets, getThemePresetsSchema } from './tools/get-theme-presets.js'
import { getDsMetadata, getDsMetadataSchema } from './tools/get-ds-metadata.js'
import { listHooks, listHooksSchema } from './tools/list-hooks.js'
import { getHook_tool, getHookSchema } from './tools/get-hook.js'

// Resources
import { getResource, listResources } from './resources/index.js'

// Prompts
import { prompts, getPromptTemplate } from './prompts/index.js'

const server = new Server(
  {
    name: 'lando-ds',
    version: '4.1.0',
  },
  {
    capabilities: {
      tools: {},
      resources: {},
      prompts: {},
    },
  }
)

// Error envelope lives in utils/error-envelope.ts so it can be unit-tested
// without spinning up the stdio transport. See that file for the policy.

// ============================================================================
// Tool Handlers
// ============================================================================

server.setRequestHandler(ListToolsRequestSchema, async () => {
  // Dynamic component enum — derived from DS meta at startup so we don't
  // maintain a hardcoded list per tool (closes #10).
  const componentEnum = getComponentNames()
  const componentName = {
    type: 'string',
    enum: componentEnum,
    description: 'PascalCase component name (e.g. "Button", "DatePicker").',
  } as const
  // Dynamic hook enum — derived at startup. Omit the enum when the loaded
  // meta has no hooks (schema ≤ 1.2) so clients get a permissive string.
  const hookNamesEnum = getHookNames()
  const hookNameProp: Record<string, unknown> =
    hookNamesEnum.length > 0
      ? { type: 'string', enum: hookNamesEnum, description: 'Hook name (e.g. "useDisclosure", "useDebouncedValue").' }
      : { type: 'string', description: 'Hook name — loaded meta has no hooks (needs DS meta schema 1.3+).' }

  return {
    tools: [
      {
        name: 'list_components',
        description:
          'List DS components with optional filters (category, deprecated, serverSafe, polymorphic, kind). Meta-backed since v3.0.0.',
        inputSchema: {
          type: 'object',
          properties: {
            category: { type: 'string', description: 'Filter by category (matches meta.components[X].category).' },
            deprecated: { type: 'boolean', description: 'If true, ONLY deprecated components; if false, exclude them.' },
            serverSafe: { type: 'boolean', description: 'If true, only RSC-safe components.' },
            polymorphic: { type: 'boolean', description: 'If true, only components with `as` / `asChild`.' },
            kind: { type: 'string', enum: ['component'], description: 'Reserved for future non-component kinds.' },
          },
          required: [],
        },
      },
      {
        name: 'get_component',
        description:
          'Generate a JSX snippet (import + element) for a DS component with the given props/children. Rejects JSX-unsafe prop values.',
        inputSchema: {
          type: 'object',
          properties: {
            componentName,
            props: { type: 'object', description: 'Component props (string|number|boolean primitives; nested objects/arrays allowed).', additionalProperties: true },
            children: { type: 'string', description: 'Children content for the component (JSX or text).' },
          },
          required: ['componentName'],
        },
      },
      {
        name: 'get_component_props',
        description:
          'Return a TypeScript-interface view of a component\'s props, derived from meta.components[X].props.',
        inputSchema: {
          type: 'object',
          properties: { componentName },
          required: ['componentName'],
        },
      },
      {
        name: 'get_component_reference',
        description:
          'Full component reference in one call — description, examples, composition hints, props, and (optionally) theming class-name maps. Replaces v2.x get_component_docs + get_usage_example.',
        inputSchema: {
          type: 'object',
          properties: {
            componentName,
            include: {
              type: 'array',
              items: { type: 'string', enum: ['description', 'examples', 'composes', 'props', 'appliesClassNames'] },
              description: 'Sections to include (default: description + examples + composes + props).',
            },
          },
          required: ['componentName'],
        },
      },
      {
        name: 'compose_components',
        description:
          'Compose multiple DS components into a single snippet with a merged import block. Refuses composition if any component is not in DS meta.',
        inputSchema: {
          type: 'object',
          properties: {
            components: {
              type: 'array',
              maxItems: 25,
              description: 'Array of components to compose (max 25).',
              items: {
                type: 'object',
                properties: {
                  componentName,
                  props: { type: 'object', additionalProperties: true },
                  children: { type: 'string' },
                },
                required: ['componentName'],
              },
            },
          },
          required: ['components'],
        },
      },
      {
        name: 'get_design_tokens',
        description:
          'DS design tokens (colors, spacing, typography, radius, shadows, motion). `format`: `css` (default, CSS var references — resolve to OKLCH at runtime), `hex` (sRGB hex from meta), or `both`.',
        inputSchema: {
          type: 'object',
          properties: {
            format: { type: 'string', enum: ['css', 'hex', 'both'], default: 'css', description: 'Output format for color values.' },
          },
          required: [],
        },
      },
      {
        name: 'get_animation_examples',
        description:
          'Canonical DS animation patterns (CSS keyframes + usage). Brand-neutral.',
        inputSchema: {
          type: 'object',
          properties: {
            animationType: {
              type: 'string',
              enum: ['wave-dots', 'ripple', 'fade-in', 'fade-out', 'slide-up', 'slide-down', 'slide-left', 'slide-right', 'pulse', 'shimmer', 'bounce', 'spin', 'all'],
              description: 'Type of animation to get. Omit or use "all" for all animations.',
            },
          },
          required: [],
        },
      },
      {
        name: 'list_icons',
        description:
          'List available icons. `source: "ds-brand"` = DS-authoritative brand icons (from meta.icons.registry, ~70). `source: "lucide"` = the full Lucide catalog (~1,500); ~80 have hand-authored metadata, the rest are exposed by name + import example. `source: "all"` unions both.',
        inputSchema: {
          type: 'object',
          properties: {
            query: { type: 'string', description: 'Search query.' },
            category: { type: 'string', description: 'Filter by icon category (only applies to annotated entries).' },
            source: { type: 'string', enum: ['ds-brand', 'lucide', 'all'], description: 'Icon source (default: all).' },
            limit: { type: 'number', description: 'Maximum icons to return (default 50, max 200).', default: 50 },
          },
          required: [],
        },
      },
      {
        name: 'search_icons',
        description:
          'Semantic icon search by purpose. Searches across DS-brand + full Lucide catalog; metadata-annotated icons rank higher (richer signal), bare Lucide names still match via name similarity.',
        inputSchema: {
          type: 'object',
          properties: {
            query: { type: 'string', description: 'What you want to accomplish (e.g. "user profile", "indicate success").' },
            category: { type: 'string', description: 'Optional: filter to this category (only applies to annotated entries).' },
            source: { type: 'string', enum: ['ds-brand', 'lucide', 'all'], description: 'Icon source (default: all).' },
            limit: { type: 'number', description: 'Maximum matches (default 10, max 200).', default: 10 },
          },
          required: ['query'],
        },
      },
      {
        name: 'get_component_capabilities',
        description:
          'DS capability introspection. Full matrix by default; pass filters (rscSafe, clientOnly, polymorphic, withRef, deprecated) or `component` for a single entry.',
        inputSchema: {
          type: 'object',
          properties: {
            component: { type: 'string', description: 'Optional: single component name (PascalCase) to query.' },
            rscSafe: { type: 'boolean' },
            clientOnly: { type: 'boolean' },
            polymorphic: { type: 'boolean' },
            withRef: { type: 'boolean' },
            deprecated: { type: 'boolean' },
          },
          required: [],
        },
      },
      {
        name: 'get_composition_hints',
        description:
          'DS-authoritative composition hints for a component — for each documented prop, which component (or shape) it expects. Sourced from meta.verbose.composes.',
        inputSchema: {
          type: 'object',
          properties: { componentName },
          required: ['componentName'],
        },
      },
      {
        name: 'get_theme_presets',
        description:
          'Available DS theme presets. Post-v0.34 brand-neutralization: consumers pick a preset (or apply their own ramps) rather than getting a baked brand default.',
        inputSchema: { type: 'object', properties: {}, required: [] },
      },
      {
        name: 'get_ds_metadata',
        description:
          'One-call "what am I talking to" — DS package name/version, meta schema version, component/capability/icon/hook totals, exports map. Useful for CI version guards and self-orientation.',
        inputSchema: { type: 'object', properties: {}, required: [] },
      },
      {
        name: 'list_hooks',
        description:
          'List DS utility hooks (state, dom, browser, a11y, etc.) with optional filters (category, serverSafe). Meta-backed since v3.3.0 (DS meta schema 1.3).',
        inputSchema: {
          type: 'object',
          properties: {
            category: { type: 'string', description: 'Filter by category (matches meta.hooks[X].category).' },
            serverSafe: { type: 'boolean', description: 'If true, only RSC-safe hooks.' },
          },
          required: [],
        },
      },
      {
        name: 'get_hook',
        description:
          'Full detail for a DS utility hook — signature, returns, category, RSC safety, subpath, description, and an import snippet.',
        inputSchema: {
          type: 'object',
          properties: { hookName: hookNameProp },
          required: ['hookName'],
        },
      },
    ],
  }
})

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  try {
    const { name, arguments: args } = request.params

    switch (name) {
      case 'list_components': {
        const params = listComponentsSchema.parse(args ?? {})
        const result = await listComponents(params)
        return { content: [{ type: 'text', text: result }] }
      }
      case 'get_component': {
        const params = getComponentSchema.parse(args)
        const result = await getComponent(params)
        return { content: [{ type: 'text', text: result }] }
      }
      case 'get_component_props': {
        const params = getComponentPropsSchema.parse(args)
        const result = await getComponentProps(params)
        return { content: [{ type: 'text', text: result }] }
      }
      case 'get_component_reference': {
        const params = getComponentReferenceSchema.parse(args)
        const result = await getComponentReference(params)
        return { content: [{ type: 'text', text: result }] }
      }
      case 'compose_components': {
        const params = composeComponentsSchema.parse(args)
        const result = await composeComponents(params)
        return { content: [{ type: 'text', text: result }] }
      }
      case 'get_design_tokens': {
        const params = getDesignTokensSchema.parse(args ?? {})
        const result = await getDesignTokens(params)
        return { content: [{ type: 'text', text: result }] }
      }
      case 'get_animation_examples': {
        const params = getAnimationExamplesSchema.parse(args ?? {})
        const result = await getAnimationExamples(params)
        return { content: [{ type: 'text', text: result }] }
      }
      case 'list_icons': {
        const params = listIconsSchema.parse(args ?? {})
        const result = await listIcons(params)
        return { content: [{ type: 'text', text: result }] }
      }
      case 'search_icons': {
        const params = searchIconsSchema.parse(args)
        const result = await searchIcons(params)
        return { content: [{ type: 'text', text: result }] }
      }
      case 'get_component_capabilities': {
        const params = getComponentCapabilitiesSchema.parse(args ?? {})
        const result = await getComponentCapabilities(params)
        return { content: [{ type: 'text', text: result }] }
      }
      case 'get_composition_hints': {
        const params = getCompositionHintsSchema.parse(args)
        const result = await getCompositionHints(params)
        return { content: [{ type: 'text', text: result }] }
      }
      case 'get_theme_presets': {
        const params = getThemePresetsSchema.parse(args ?? {})
        const result = await getThemePresets(params)
        return { content: [{ type: 'text', text: result }] }
      }
      case 'get_ds_metadata': {
        const params = getDsMetadataSchema.parse(args ?? {})
        const result = await getDsMetadata(params)
        return { content: [{ type: 'text', text: result }] }
      }
      case 'list_hooks': {
        const params = listHooksSchema.parse(args ?? {})
        const result = await listHooks(params)
        return { content: [{ type: 'text', text: result }] }
      }
      case 'get_hook': {
        const params = getHookSchema.parse(args)
        const result = await getHook_tool(params)
        return { content: [{ type: 'text', text: result }] }
      }
      default:
        throw new McpError(ErrorCode.MethodNotFound, `Unknown tool: ${name}`)
    }
  } catch (error) {
    throw handleError(error)
  }
})

// ============================================================================
// Resource Handlers
// ============================================================================

server.setRequestHandler(ListResourcesRequestSchema, async () => {
  return { resources: listResources() }
})

server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  try {
    const { uri } = request.params
    const resource = await getResource(uri)
    return {
      contents: [
        { uri: resource.uri, mimeType: resource.mimeType, text: resource.text },
      ],
    }
  } catch (error) {
    throw handleError(error)
  }
})

// ============================================================================
// Prompt Handlers
// ============================================================================

server.setRequestHandler(ListPromptsRequestSchema, async () => {
  return {
    prompts: prompts.map((p) => ({ name: p.name, description: p.description, arguments: p.arguments })),
  }
})

server.setRequestHandler(GetPromptRequestSchema, async (request) => {
  try {
    const { name, arguments: args } = request.params
    const promptText = getPromptTemplate(name, args || {})
    return {
      messages: [
        { role: 'user', content: { type: 'text', text: promptText } },
      ],
    }
  } catch (error) {
    throw handleError(error)
  }
})

// ============================================================================
// Server Startup
// ============================================================================

async function main() {
  const transport = new StdioServerTransport()
  await server.connect(transport)

  console.error('Lando Labs Design System MCP Server running on stdio')
  console.error(`Version: 4.1.0 (backed by @lando-labs/lando-ds-meta v${getDsVersion()})`)
  console.error(`Components: ${getComponentNames().length} | Hooks: ${getHookNames().length}`)
  console.error('Tools: 15 (list_components, get_component, get_component_props, get_component_reference,')
  console.error('          compose_components, get_design_tokens, get_animation_examples, list_icons,')
  console.error('          search_icons, get_component_capabilities, get_composition_hints,')
  console.error('          get_theme_presets, get_ds_metadata, list_hooks, get_hook)')
}

main().catch((error) => {
  console.error('Fatal error:', error)
  process.exit(1)
})
