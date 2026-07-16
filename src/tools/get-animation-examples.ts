/**
 * get_animation_examples Tool (RN branch stripped in v4.0.0).
 *
 * Canonical DS animation patterns (CSS keyframes + usage). Brand-neutral;
 * animations are technique-based (wave-dots, ripple, fade, slide, pulse,
 * shimmer, bounce, spin), not tied to any specific brand.
 */

import { z } from 'zod'

export const getAnimationExamplesSchema = z.object({
  animationType: z.enum([
    'wave-dots',
    'ripple',
    'fade-in',
    'fade-out',
    'slide-up',
    'slide-down',
    'slide-left',
    'slide-right',
    'pulse',
    'shimmer',
    'bounce',
    'spin',
    'all'
  ]).optional().describe('Type of animation to get. Omit or use "all" to see all available animations.'),
})

export type GetAnimationExamplesParams = z.infer<typeof getAnimationExamplesSchema>

export interface AnimationExample {
  name: string
  description: string
  cssKeyframes: string
  usage: string
  timing: {
    duration: string
    easing: string
  }
  example: string
  useCases: string[]
}

const animations: Record<string, AnimationExample> = {
  'wave-dots': {
    name: 'Wave Dots',
    description: 'Three bouncing dots animation, perfect for loading indicators.',
    cssKeyframes: `@keyframes waveDots {
  0%, 60%, 100% {
    transform: translateY(0);
  }
  30% {
    transform: translateY(-10px);
  }
}`,
    usage: `Apply to three dot elements with staggered animation-delay:
.dot:nth-child(1) { animation-delay: 0s; }
.dot:nth-child(2) { animation-delay: 0.15s; }
.dot:nth-child(3) { animation-delay: 0.3s; }`,
    timing: {
      duration: '1.4s (var(--duration-slow))',
      easing: 'ease-in-out'
    },
    example: `.waveDots {
  display: flex;
  gap: var(--spacing-4);
  align-items: center;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--color-primary);
  animation: waveDots 1.4s ease-in-out infinite;
}

.dot:nth-child(1) { animation-delay: 0s; }
.dot:nth-child(2) { animation-delay: 0.15s; }
.dot:nth-child(3) { animation-delay: 0.3s; }`,
    useCases: [
      'Loading states in chat interfaces',
      'Processing indicators',
      'Thinking states for AI responses',
      'Generic loading indicators'
    ]
  },

  'ripple': {
    name: 'Ripple Effect',
    description: 'Button click ripple effect expanding from click point.',
    cssKeyframes: `@keyframes ripple {
  0% {
    transform: scale(0);
    opacity: 0.6;
  }
  100% {
    transform: scale(4);
    opacity: 0;
  }
}`,
    usage: `Create ripple element on click and position at click coordinates:
const ripple = document.createElement('span');
ripple.style.left = \`\${x}px\`;
ripple.style.top = \`\${y}px\`;
ripple.classList.add('ripple');`,
    timing: {
      duration: '600ms',
      easing: 'ease-out'
    },
    example: `.button {
  position: relative;
  overflow: hidden;
}

.ripple {
  position: absolute;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  background: rgba(255, 255, 255, 0.6);
  transform: translate(-50%, -50%);
  pointer-events: none;
  animation: ripple 600ms ease-out;
}`,
    useCases: [
      'Button click feedback',
      'Interactive element feedback',
      'Touch feedback on mobile',
      'Card click interactions'
    ]
  },

  'fade-in': {
    name: 'Fade In',
    description: 'Smooth fade in animation for entering elements.',
    cssKeyframes: `@keyframes fadeIn {
  from { opacity: 0; }
  to   { opacity: 1; }
}`,
    usage: `Apply to elements that need to fade in on mount or appearance.`,
    timing: {
      duration: '200ms (var(--duration-normal))',
      easing: 'ease-out'
    },
    example: `.fadeIn {
  animation: fadeIn 200ms ease-out;
}

@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
}

.fadeInUp {
  animation: fadeInUp var(--duration-normal) ease-out;
}`,
    useCases: [
      'Modal entrances',
      'Toast notifications',
      'Dropdown menus',
      'Tooltip appearances',
      'Content reveals'
    ]
  },

  'fade-out': {
    name: 'Fade Out',
    description: 'Smooth fade out animation for exiting elements.',
    cssKeyframes: `@keyframes fadeOut {
  from { opacity: 1; }
  to   { opacity: 0; }
}`,
    usage: `Apply to elements before removal from DOM.`,
    timing: {
      duration: '150ms (var(--duration-fast))',
      easing: 'ease-in'
    },
    example: `.fadeOut {
  animation: fadeOut 150ms ease-in;
}

@keyframes fadeOutDown {
  from { opacity: 1; transform: translateY(0); }
  to   { opacity: 0; transform: translateY(8px); }
}

.fadeOutDown {
  animation: fadeOutDown var(--duration-fast) ease-in;
}`,
    useCases: [
      'Modal exits',
      'Toast dismissals',
      'Dropdown closures',
      'Element removal',
      'Hiding content'
    ]
  },

  'slide-up': {
    name: 'Slide Up',
    description: 'Slide up from bottom animation, perfect for modals and sheets.',
    cssKeyframes: `@keyframes slideUp {
  from { transform: translateY(100%); opacity: 0; }
  to   { transform: translateY(0);    opacity: 1; }
}`,
    usage: `Apply to elements that slide up from bottom of screen.`,
    timing: {
      duration: '300ms (var(--duration-slow))',
      easing: 'ease-out'
    },
    example: `.slideUp {
  animation: slideUp 300ms ease-out;
}

.bottomSheet {
  position: fixed;
  bottom: 0; left: 0; right: 0;
  transform: translateY(100%);
  transition: transform 300ms ease-out;
}

.bottomSheet.open { transform: translateY(0); }`,
    useCases: [
      'Bottom sheets on mobile',
      'Modal entrances from bottom',
      'Mobile menu slides',
      'Action sheets',
      'Bottom notifications'
    ]
  },

  'slide-down': {
    name: 'Slide Down',
    description: 'Slide down from top animation, perfect for dropdowns and alerts.',
    cssKeyframes: `@keyframes slideDown {
  from { transform: translateY(-100%); opacity: 0; }
  to   { transform: translateY(0);     opacity: 1; }
}`,
    usage: `Apply to elements that slide down from top.`,
    timing: {
      duration: '200ms (var(--duration-normal))',
      easing: 'ease-out'
    },
    example: `.slideDown {
  animation: slideDown 200ms ease-out;
}

.dropdown {
  transform-origin: top;
  animation: slideDown var(--duration-normal) ease-out;
}`,
    useCases: [
      'Dropdown menus',
      'Top navigation slides',
      'Alert banners from top',
      'Header expansions',
      'Accordion content reveals'
    ]
  },

  'slide-left': {
    name: 'Slide Left',
    description: 'Slide in from right animation.',
    cssKeyframes: `@keyframes slideLeft {
  from { transform: translateX(100%); opacity: 0; }
  to   { transform: translateX(0);    opacity: 1; }
}`,
    usage: `Apply to elements that slide in from the right.`,
    timing: {
      duration: '300ms (var(--duration-slow))',
      easing: 'ease-out'
    },
    example: `.slideLeft {
  animation: slideLeft 300ms ease-out;
}

.sidebar {
  transform: translateX(100%);
  transition: transform 300ms ease-out;
}

.sidebar.open { transform: translateX(0); }`,
    useCases: [
      'Side drawers from right',
      'Mobile navigation panels',
      'Detail panels',
      'Notification panels',
      'Settings panels'
    ]
  },

  'slide-right': {
    name: 'Slide Right',
    description: 'Slide in from left animation.',
    cssKeyframes: `@keyframes slideRight {
  from { transform: translateX(-100%); opacity: 0; }
  to   { transform: translateX(0);     opacity: 1; }
}`,
    usage: `Apply to elements that slide in from the left.`,
    timing: {
      duration: '300ms (var(--duration-slow))',
      easing: 'ease-out'
    },
    example: `.slideRight {
  animation: slideRight 300ms ease-out;
}

.sidebar {
  transform: translateX(-100%);
  transition: transform 300ms ease-out;
}

.sidebar.open { transform: translateX(0); }`,
    useCases: [
      'Side navigation from left',
      'Filter panels',
      'Menu drawers',
      'Sidebar navigation',
      'Secondary content panels'
    ]
  },

  'pulse': {
    name: 'Pulse',
    description: 'Subtle pulsing animation for attention or status indicators.',
    cssKeyframes: `@keyframes pulse {
  0%, 100% { opacity: 1;   transform: scale(1);    }
  50%      { opacity: 0.6; transform: scale(0.95); }
}`,
    usage: `Apply to elements that need subtle attention, like status badges or new message indicators.`,
    timing: {
      duration: '2s',
      easing: 'ease-in-out'
    },
    example: `.pulse {
  animation: pulse 2s ease-in-out infinite;
}

.notificationDot {
  width: 8px; height: 8px;
  border-radius: 50%;
  background: var(--color-danger);
  animation: pulse 2s ease-in-out infinite;
}`,
    useCases: [
      'Online status indicators',
      'Notification badges',
      'Recording indicators',
      'Active state indicators',
      'New content indicators'
    ]
  },

  'shimmer': {
    name: 'Shimmer',
    description: 'Shimmer loading effect, perfect for skeleton screens.',
    cssKeyframes: `@keyframes shimmer {
  0%   { background-position: -1000px 0; }
  100% { background-position:  1000px 0; }
}`,
    usage: `Apply to skeleton loading placeholders with gradient background.`,
    timing: {
      duration: '2s',
      easing: 'linear'
    },
    example: `.skeleton {
  background: var(--color-surface-muted);
  border-radius: var(--radius-md);
  position: relative;
  overflow: hidden;
}

.skeleton::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.6),
    transparent
  );
  animation: shimmer 2s linear infinite;
}`,
    useCases: [
      'Skeleton screens',
      'Loading placeholders',
      'Image loading states',
      'Content loading indicators',
      'Card loading states'
    ]
  },

  'bounce': {
    name: 'Bounce',
    description: 'Gentle bounce animation for playful interactions.',
    cssKeyframes: `@keyframes bounce {
  0%, 100% { transform: translateY(0);   }
  25%      { transform: translateY(-8px); }
  50%      { transform: translateY(0);   }
  75%      { transform: translateY(-4px); }
}`,
    usage: `Apply to elements that need a playful bounce on interaction.`,
    timing: {
      duration: '600ms',
      easing: 'ease-out'
    },
    example: `.bounce {
  animation: bounce 600ms ease-out;
}`,
    useCases: [
      'Success feedback',
      'Button interactions',
      'Icon animations',
      'Playful microinteractions',
      'Achievement notifications'
    ]
  },

  'spin': {
    name: 'Spin',
    description: 'Continuous rotation animation for loading spinners.',
    cssKeyframes: `@keyframes spin {
  from { transform: rotate(0deg);   }
  to   { transform: rotate(360deg); }
}`,
    usage: `Apply to circular loading indicators.`,
    timing: {
      duration: '1s',
      easing: 'linear'
    },
    example: `.spinner {
  width: 24px;
  height: 24px;
  border: 2px solid var(--color-surface-muted);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}`,
    useCases: [
      'Loading spinners',
      'Refresh icons',
      'Processing indicators',
      'Sync indicators',
      'Generic loading states'
    ]
  }
}

export async function getAnimationExamples(params: GetAnimationExamplesParams = {}): Promise<string> {
  const { animationType = 'all' } = params

  let result = `# Design System Animation Examples\n\n`
  result += `Canonical animation patterns for smooth, natural motion. Example snippets reference semantic color tokens (\`--color-primary\`, \`--color-danger\`, etc.); with a specific theme preset applied, they resolve to the preset's palette.\n\n`

  result += `## Design Token Reference\n\n`
  result += `Use these CSS variables for consistent timing:\n\n`
  result += '```css\n'
  result += `--duration-fast: 150ms      /* Quick interactions */\n`
  result += `--duration-normal: 200ms    /* Standard animations */\n`
  result += `--duration-slow: 300ms      /* Deliberate animations */\n`
  result += '```\n\n'

  const animationsToShow: Array<[string, AnimationExample]> = animationType === 'all'
    ? Object.entries(animations)
    : animationType && animations[animationType]
      ? [[animationType, animations[animationType]]]
      : []

  if (animationType !== 'all' && !animations[animationType as keyof typeof animations]) {
    return `Error: Animation type "${animationType}" not found.\n\nAvailable animations: ${Object.keys(animations).join(', ')}`
  }

  for (const [, animation] of animationsToShow) {
    result += `---\n\n`
    result += `## ${animation.name}\n\n`
    result += `${animation.description}\n\n`

    result += `### Keyframes\n\n`
    result += `\`\`\`css\n${animation.cssKeyframes}\n\`\`\`\n\n`

    result += `### Timing\n\n`
    result += `- **Duration**: ${animation.timing.duration}\n`
    result += `- **Easing**: ${animation.timing.easing}\n\n`

    result += `### Usage\n\n`
    result += `${animation.usage}\n\n`

    result += `### Complete Example\n\n`
    result += `\`\`\`css\n${animation.example}\n\`\`\`\n\n`

    result += `### Use Cases\n\n`
    animation.useCases.forEach((useCase: string) => {
      result += `- ${useCase}\n`
    })
    result += `\n`
  }

  result += `---\n\n`
  result += `## Animation Best Practices\n\n`
  result += `1. **Use Design Tokens**: Always use \`var(--duration-*)\` for consistent timing\n`
  result += `2. **Performance**: Use \`transform\` and \`opacity\` for better performance (GPU-accelerated)\n`
  result += `3. **Accessibility**: Respect \`prefers-reduced-motion\` media query\n`
  result += `4. **Purposeful**: Every animation should serve a purpose (feedback, attention, state change)\n\n`

  result += `### Reduced Motion\n\n`
  result += `Always include reduced motion support:\n\n`
  result += '```css\n'
  result += `@media (prefers-reduced-motion: reduce) {\n`
  result += `  *,\n`
  result += `  *::before,\n`
  result += `  *::after {\n`
  result += `    animation-duration: 0.01ms !important;\n`
  result += `    animation-iteration-count: 1 !important;\n`
  result += `    transition-duration: 0.01ms !important;\n`
  result += `  }\n`
  result += `}\n`
  result += '```\n\n'

  if (animationType === 'all') {
    result += `---\n\n`
    result += `**Tip**: Call this tool with a specific \`animationType\` to see details for just one animation.\n`
  }

  return result
}
