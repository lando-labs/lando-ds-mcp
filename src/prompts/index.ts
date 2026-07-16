/**
 * MCP Prompts
 * Reusable prompt templates for common component generation tasks
 */

export interface Prompt {
  name: string
  description: string
  arguments: Array<{
    name: string
    description: string
    required: boolean
  }>
}

export const prompts: Prompt[] = [
  {
    name: 'create_form',
    description: 'Create a form with specified fields using design system components',
    arguments: [
      {
        name: 'fields',
        description: 'Comma-separated list of field types (e.g., "email,password,checkbox")',
        required: true
      },
      {
        name: 'submitLabel',
        description: 'Label for the submit button',
        required: false
      },
      {
        name: 'includeValidation',
        description: 'Whether to include validation logic',
        required: false
      }
    ]
  },
  {
    name: 'create_card_layout',
    description: 'Create a card-based layout with multiple cards',
    arguments: [
      {
        name: 'numberOfCards',
        description: 'Number of cards to create',
        required: true
      },
      {
        name: 'contentType',
        description: 'Type of content (product, user, article, etc.)',
        required: true
      },
      {
        name: 'variant',
        description: 'Card variant (default, outlined, elevated)',
        required: false
      }
    ]
  },
  {
    name: 'create_loading_state',
    description: 'Create loading state UI with spinner and optional skeleton',
    arguments: [
      {
        name: 'type',
        description: 'Type of loading (fullpage, inline, card)',
        required: true
      },
      {
        name: 'message',
        description: 'Loading message to display',
        required: false
      }
    ]
  }
]

export function getPromptTemplate(name: string, args: Record<string, string>): string {
  switch (name) {
    case 'create_form':
      return createFormPrompt(args)
    case 'create_card_layout':
      return createCardLayoutPrompt(args)
    case 'create_loading_state':
      return createLoadingStatePrompt(args)
    default:
      throw new Error(`Unknown prompt: ${name}`)
  }
}

function createFormPrompt(args: Record<string, string>): string {
  const fields = args.fields?.split(',').map(f => f.trim()) || []
  const submitLabel = args.submitLabel || 'Submit'
  const includeValidation = args.includeValidation === 'true'

  return `Create a form using Lando Labs Design System components with the following fields:

${fields.map(field => `- ${field}`).join('\n')}

Requirements:
- Use the Input component for text fields
- Use the Checkbox component for checkbox fields
- Use the Switch component for toggle fields
- Use the RadioGroup and Radio components for radio button groups
- Use the Button component for the submit button with label "${submitLabel}"
- Wrap the form in a Card component for proper styling
${includeValidation ? '- Include validation logic with error states' : ''}
- Use controlled components with React state
- Include proper TypeScript types

Import all components from '@lando-labs/lando-ds'`
}

function createCardLayoutPrompt(args: Record<string, string>): string {
  const numberOfCards = parseInt(args.numberOfCards || '3')
  const contentType = args.contentType || 'generic'
  const variant = args.variant || 'elevated'

  return `Create a responsive card grid layout using Lando Labs Design System components.

Requirements:
- Create ${numberOfCards} Card components with variant="${variant}"
- Each card should display ${contentType} information
- Use CardHeader, CardBody, and CardFooter for proper structure
- Include appropriate badges, avatars, or other components based on content type
- Use CSS Grid with responsive breakpoints
- Import all components from '@lando-labs/lando-ds'
- Include proper TypeScript types for data

Example structure:
- CardHeader: Title and badges
- CardBody: Main content and description
- CardFooter: Action buttons`
}

function createLoadingStatePrompt(args: Record<string, string>): string {
  const type = args.type || 'inline'
  const message = args.message || 'Loading...'

  const templates = {
    fullpage: `Create a full-page loading state:
- Center the Spinner component on the page
- Use size="xl" for the spinner
- Include the message "${message}"
- Style with proper centering and spacing`,

    inline: `Create an inline loading state:
- Use the Spinner component with size="md"
- Display the message "${message}" next to the spinner
- Suitable for inline placement in content`,

    card: `Create a loading card state:
- Use the Card component with loading={true} prop
- This will display the built-in skeleton loading state
- No additional spinner needed`
  }

  const template = templates[type as keyof typeof templates] || templates.inline

  return `Create a loading state UI using Lando Labs Design System components.

Type: ${type}

${template}

Import components from '@lando-labs/lando-ds'`
}
