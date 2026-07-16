/**
 * Icon Metadata Repository
 * Centralized metadata for all icons in the design system
 *
 * Provides structured metadata for:
 * - 34 custom icons (hand-crafted SVG paths)
 * - Top 100+ curated Lucide icons (1,500+ available)
 *
 * Used by list_icons and search_icons MCP tools for discovery
 */

export interface IconMetadata {
  /** Icon name (exactly as used in code) */
  name: string
  /** Source of the icon */
  source: 'custom' | 'lucide'
  /** Primary category */
  category: 'common' | 'nature' | 'navigation' | 'ui' | 'communication' | 'content' | 'feedback' | 'action'
  /** Human-readable description */
  description: string
  /** Search tags for discovery */
  tags: string[]
  /** Common usage scenarios */
  commonUsage?: string
  /** Alternative names/aliases */
  aliases?: string[]
}

/**
 * Custom icon metadata (all 34 custom icons)
 */
export const customIconMetadata: IconMetadata[] = [
  // UI Icons
  {
    name: 'check',
    source: 'custom',
    category: 'ui',
    description: 'Checkmark for confirmation and success states',
    tags: ['check', 'confirm', 'success', 'done', 'complete', 'tick', 'approve'],
    commonUsage: 'Success states, form validation, task completion, approval buttons',
    aliases: ['checkmark', 'tick', 'approve']
  },
  {
    name: 'close',
    source: 'custom',
    category: 'ui',
    description: 'X icon for closing and dismissing',
    tags: ['close', 'x', 'dismiss', 'cancel', 'exit', 'remove'],
    commonUsage: 'Close buttons, dismiss modals, clear inputs, remove items',
    aliases: ['x', 'cancel', 'dismiss', 'exit']
  },
  {
    name: 'plus',
    source: 'custom',
    category: 'ui',
    description: 'Plus sign for adding new items',
    tags: ['plus', 'add', 'create', 'new', 'expand'],
    commonUsage: 'Add buttons, create new items, expand sections',
    aliases: ['add', 'create', 'new']
  },
  {
    name: 'minus',
    source: 'custom',
    category: 'ui',
    description: 'Minus sign for removing or collapsing',
    tags: ['minus', 'remove', 'collapse', 'subtract', 'delete'],
    commonUsage: 'Remove items, collapse sections, decrement values',
    aliases: ['subtract', 'remove', 'collapse']
  },
  {
    name: 'menu',
    source: 'custom',
    category: 'ui',
    description: 'Hamburger menu icon',
    tags: ['menu', 'hamburger', 'navigation', 'drawer', 'sidebar'],
    commonUsage: 'Mobile navigation toggle, sidebar drawer trigger',
    aliases: ['hamburger', 'nav', 'drawer']
  },

  // Navigation Icons
  {
    name: 'chevron-left',
    source: 'custom',
    category: 'navigation',
    description: 'Chevron pointing left',
    tags: ['chevron', 'left', 'back', 'previous', 'navigate'],
    commonUsage: 'Back buttons, previous page, collapse left panel',
    aliases: ['back', 'previous']
  },
  {
    name: 'chevron-right',
    source: 'custom',
    category: 'navigation',
    description: 'Chevron pointing right',
    tags: ['chevron', 'right', 'forward', 'next', 'navigate'],
    commonUsage: 'Next buttons, expand right panel, navigate forward',
    aliases: ['forward', 'next']
  },
  {
    name: 'chevron-up',
    source: 'custom',
    category: 'navigation',
    description: 'Chevron pointing up',
    tags: ['chevron', 'up', 'collapse', 'scroll'],
    commonUsage: 'Collapse sections, scroll to top',
    aliases: ['collapse', 'up']
  },
  {
    name: 'chevron-down',
    source: 'custom',
    category: 'navigation',
    description: 'Chevron pointing down',
    tags: ['chevron', 'down', 'expand', 'dropdown'],
    commonUsage: 'Dropdown indicators, expand sections',
    aliases: ['expand', 'down', 'dropdown']
  },
  {
    name: 'arrow-left',
    source: 'custom',
    category: 'navigation',
    description: 'Arrow pointing left',
    tags: ['arrow', 'left', 'back', 'return', 'undo'],
    commonUsage: 'Go back, return to previous page',
    aliases: ['back', 'return']
  },
  {
    name: 'arrow-right',
    source: 'custom',
    category: 'navigation',
    description: 'Arrow pointing right',
    tags: ['arrow', 'right', 'forward', 'next', 'proceed'],
    commonUsage: 'Continue, next step, proceed forward',
    aliases: ['forward', 'next', 'continue']
  },

  // Action Icons
  {
    name: 'edit',
    source: 'custom',
    category: 'action',
    description: 'Pencil icon for editing',
    tags: ['edit', 'pencil', 'modify', 'update', 'change'],
    commonUsage: 'Edit buttons, modify content, update records',
    aliases: ['pencil', 'modify', 'update']
  },
  {
    name: 'trash',
    source: 'custom',
    category: 'action',
    description: 'Trash can for deletion',
    tags: ['trash', 'delete', 'remove', 'discard', 'destroy'],
    commonUsage: 'Delete buttons, remove items, discard drafts',
    aliases: ['delete', 'remove', 'discard']
  },
  {
    name: 'download',
    source: 'custom',
    category: 'action',
    description: 'Download arrow icon',
    tags: ['download', 'save', 'export', 'get'],
    commonUsage: 'Download files, export data, save locally',
    aliases: ['save', 'export', 'get']
  },
  {
    name: 'upload',
    source: 'custom',
    category: 'action',
    description: 'Upload arrow icon',
    tags: ['upload', 'import', 'attach', 'send'],
    commonUsage: 'Upload files, import data, attach documents',
    aliases: ['import', 'attach']
  },
  {
    name: 'copy',
    source: 'custom',
    category: 'action',
    description: 'Copy/duplicate icon',
    tags: ['copy', 'duplicate', 'clone', 'replicate'],
    commonUsage: 'Copy text, duplicate items, clone records',
    aliases: ['duplicate', 'clone']
  },
  {
    name: 'search',
    source: 'custom',
    category: 'ui',
    description: 'Magnifying glass search icon',
    tags: ['search', 'find', 'lookup', 'query', 'filter'],
    commonUsage: 'Search inputs, find functionality, filter lists',
    aliases: ['find', 'lookup', 'magnify']
  },

  // Feedback Icons
  {
    name: 'info',
    source: 'custom',
    category: 'feedback',
    description: 'Information icon',
    tags: ['info', 'information', 'help', 'tooltip', 'details'],
    commonUsage: 'Info tooltips, help sections, informational alerts',
    aliases: ['information', 'help', 'about']
  },
  {
    name: 'warning',
    source: 'custom',
    category: 'feedback',
    description: 'Warning triangle icon',
    tags: ['warning', 'caution', 'alert', 'attention'],
    commonUsage: 'Warning messages, caution alerts, attention needed',
    aliases: ['caution', 'alert', 'attention']
  },
  {
    name: 'error',
    source: 'custom',
    category: 'feedback',
    description: 'Error icon with X in circle',
    tags: ['error', 'fail', 'wrong', 'invalid', 'mistake'],
    commonUsage: 'Error messages, failed operations, validation errors',
    aliases: ['fail', 'wrong', 'invalid']
  },
  {
    name: 'success',
    source: 'custom',
    category: 'feedback',
    description: 'Success icon with check in circle',
    tags: ['success', 'complete', 'done', 'valid', 'confirmed'],
    commonUsage: 'Success messages, completed tasks, valid inputs',
    aliases: ['complete', 'done', 'valid']
  },

  // Communication Icons
  {
    name: 'message',
    source: 'custom',
    category: 'communication',
    description: 'Message bubble icon',
    tags: ['message', 'chat', 'comment', 'conversation', 'talk'],
    commonUsage: 'Chat features, messaging, comments, conversations',
    aliases: ['chat', 'comment', 'conversation']
  },
  {
    name: 'send',
    source: 'custom',
    category: 'communication',
    description: 'Send arrow icon',
    tags: ['send', 'submit', 'mail', 'deliver', 'transmit'],
    commonUsage: 'Send messages, submit forms, deliver content',
    aliases: ['submit', 'mail', 'deliver']
  },
  {
    name: 'user',
    source: 'custom',
    category: 'communication',
    description: 'Single user profile icon',
    tags: ['user', 'profile', 'account', 'person', 'avatar'],
    commonUsage: 'User profiles, account settings, personal info',
    aliases: ['profile', 'account', 'person']
  },
  {
    name: 'users',
    source: 'custom',
    category: 'communication',
    description: 'Multiple users icon',
    tags: ['users', 'team', 'group', 'people', 'community'],
    commonUsage: 'Team features, group settings, collaboration',
    aliases: ['team', 'group', 'people']
  },

  // Content Icons
  {
    name: 'file',
    source: 'custom',
    category: 'content',
    description: 'Document file icon',
    tags: ['file', 'document', 'page', 'paper', 'doc'],
    commonUsage: 'File lists, document management, attachments',
    aliases: ['document', 'doc', 'page']
  },
  {
    name: 'folder',
    source: 'custom',
    category: 'content',
    description: 'Folder icon',
    tags: ['folder', 'directory', 'collection', 'organize'],
    commonUsage: 'Folder structures, file organization, collections',
    aliases: ['directory', 'collection']
  },
  {
    name: 'image',
    source: 'custom',
    category: 'content',
    description: 'Image/photo icon',
    tags: ['image', 'photo', 'picture', 'media', 'gallery'],
    commonUsage: 'Image uploads, photo galleries, media libraries',
    aliases: ['photo', 'picture', 'media']
  },
  {
    name: 'link',
    source: 'custom',
    category: 'content',
    description: 'Link chain icon',
    tags: ['link', 'url', 'hyperlink', 'connection', 'chain'],
    commonUsage: 'Links, URLs, connections, references',
    aliases: ['url', 'hyperlink', 'connection']
  },

  // Other
  {
    name: 'settings',
    source: 'custom',
    category: 'ui',
    description: 'Settings gear icon',
    tags: ['settings', 'config', 'preferences', 'options', 'gear'],
    commonUsage: 'Settings pages, configuration, preferences',
    aliases: ['config', 'preferences', 'gear', 'options']
  },
  {
    name: 'heart',
    source: 'custom',
    category: 'ui',
    description: 'Heart icon for favorites',
    tags: ['heart', 'favorite', 'like', 'love', 'bookmark'],
    commonUsage: 'Favorites, likes, bookmarks, save for later',
    aliases: ['favorite', 'like', 'love']
  },
  {
    name: 'star',
    source: 'custom',
    category: 'ui',
    description: 'Star icon for ratings',
    tags: ['star', 'rating', 'favorite', 'featured', 'highlight'],
    commonUsage: 'Ratings, featured items, highlights, favorites',
    aliases: ['rating', 'featured', 'highlight']
  },
  {
    name: 'calendar',
    source: 'custom',
    category: 'ui',
    description: 'Calendar icon',
    tags: ['calendar', 'date', 'schedule', 'event', 'time'],
    commonUsage: 'Date pickers, scheduling, events, appointments',
    aliases: ['date', 'schedule', 'event']
  },
  {
    name: 'clock',
    source: 'custom',
    category: 'ui',
    description: 'Clock icon for time',
    tags: ['clock', 'time', 'duration', 'schedule', 'watch'],
    commonUsage: 'Time displays, duration, scheduling',
    aliases: ['time', 'watch', 'timer']
  },
  {
    name: 'sun',
    source: 'custom',
    category: 'ui',
    description: 'Sun icon for light mode',
    tags: ['sun', 'light', 'day', 'bright', 'theme'],
    commonUsage: 'Light mode toggle, brightness settings',
    aliases: ['light', 'day', 'bright']
  },
  {
    name: 'moon',
    source: 'custom',
    category: 'ui',
    description: 'Moon icon for dark mode',
    tags: ['moon', 'dark', 'night', 'theme'],
    commonUsage: 'Dark mode toggle, night theme',
    aliases: ['dark', 'night']
  },
  {
    name: 'monitor',
    source: 'custom',
    category: 'ui',
    description: 'Monitor/display icon',
    tags: ['monitor', 'display', 'screen', 'device', 'desktop'],
    commonUsage: 'Device selection, display settings',
    aliases: ['display', 'screen', 'desktop']
  }
]

/**
 * Lucide icon metadata (curated top 120 icons)
 */
export const lucideIconMetadata: IconMetadata[] = [
  // Nature / weather icons
  {
    name: 'Waves',
    source: 'lucide',
    category: 'nature',
    description: 'Waves icon — water, sea, flow',
    tags: ['waves', 'water', 'sea', 'flow', 'liquid'],
    commonUsage: 'Water features, flow indicators, loading states',
    aliases: ['water', 'sea']
  },
  {
    name: 'Droplets',
    source: 'lucide',
    category: 'nature',
    description: 'Water droplets icon',
    tags: ['droplets', 'water', 'rain', 'drops', 'moisture', 'liquid'],
    commonUsage: 'Weather indicators, refresh actions, hydration',
    aliases: ['drops', 'water-drops', 'rain']
  },
  {
    name: 'Cloud',
    source: 'lucide',
    category: 'nature',
    description: 'Cloud icon — sky/weather',
    tags: ['cloud', 'sky', 'weather', 'storage', 'atmosphere'],
    commonUsage: 'Weather displays, cloud storage, sky themes',
    aliases: ['sky', 'weather']
  },
  {
    name: 'CloudRain',
    source: 'lucide',
    category: 'nature',
    description: 'Rain cloud icon',
    tags: ['rain', 'cloud', 'weather', 'precipitation', 'storm'],
    commonUsage: 'Weather indicators, rain forecasts, storm alerts',
    aliases: ['rain', 'precipitation', 'storm']
  },
  {
    name: 'Wind',
    source: 'lucide',
    category: 'nature',
    description: 'Wind icon — air movement',
    tags: ['wind', 'air', 'breeze', 'flow', 'movement'],
    commonUsage: 'Weather displays, air flow, movement indicators',
    aliases: ['air', 'breeze', 'flow']
  },
  {
    name: 'Sunrise',
    source: 'lucide',
    category: 'nature',
    description: 'Sunrise icon',
    tags: ['sunrise', 'morning', 'dawn', 'sun', 'daybreak'],
    commonUsage: 'Morning themes, start indicators, dawn imagery',
    aliases: ['morning', 'dawn', 'daybreak']
  },
  {
    name: 'Sunset',
    source: 'lucide',
    category: 'nature',
    description: 'Sunset icon',
    tags: ['sunset', 'evening', 'dusk', 'sun', 'twilight'],
    commonUsage: 'Evening themes, end indicators, dusk imagery',
    aliases: ['evening', 'dusk', 'twilight']
  },

  // Common UI icons
  {
    name: 'Search',
    source: 'lucide',
    category: 'common',
    description: 'Magnifying glass search icon',
    tags: ['search', 'find', 'lookup', 'query', 'filter', 'magnify'],
    commonUsage: 'Search inputs, find functionality, filter lists',
    aliases: ['find', 'lookup', 'magnify']
  },
  {
    name: 'X',
    source: 'lucide',
    category: 'common',
    description: 'X icon for closing',
    tags: ['x', 'close', 'dismiss', 'cancel', 'exit'],
    commonUsage: 'Close buttons, dismiss modals, clear inputs',
    aliases: ['close', 'dismiss', 'cancel']
  },
  {
    name: 'Check',
    source: 'lucide',
    category: 'common',
    description: 'Checkmark icon',
    tags: ['check', 'confirm', 'success', 'done', 'tick'],
    commonUsage: 'Success states, confirmations, completed tasks',
    aliases: ['checkmark', 'tick', 'confirm']
  },
  {
    name: 'ChevronDown',
    source: 'lucide',
    category: 'navigation',
    description: 'Chevron pointing down',
    tags: ['chevron', 'down', 'expand', 'dropdown', 'arrow'],
    commonUsage: 'Dropdowns, expand sections, show more',
    aliases: ['expand', 'dropdown']
  },
  {
    name: 'ChevronUp',
    source: 'lucide',
    category: 'navigation',
    description: 'Chevron pointing up',
    tags: ['chevron', 'up', 'collapse', 'arrow'],
    commonUsage: 'Collapse sections, scroll to top',
    aliases: ['collapse', 'up']
  },
  {
    name: 'ChevronLeft',
    source: 'lucide',
    category: 'navigation',
    description: 'Chevron pointing left',
    tags: ['chevron', 'left', 'back', 'previous'],
    commonUsage: 'Back navigation, previous page',
    aliases: ['back', 'previous']
  },
  {
    name: 'ChevronRight',
    source: 'lucide',
    category: 'navigation',
    description: 'Chevron pointing right',
    tags: ['chevron', 'right', 'forward', 'next'],
    commonUsage: 'Forward navigation, next page',
    aliases: ['forward', 'next']
  },
  {
    name: 'ArrowLeft',
    source: 'lucide',
    category: 'navigation',
    description: 'Arrow pointing left',
    tags: ['arrow', 'left', 'back', 'previous'],
    commonUsage: 'Back navigation, return to previous',
    aliases: ['back', 'previous', 'return']
  },
  {
    name: 'ArrowRight',
    source: 'lucide',
    category: 'navigation',
    description: 'Arrow pointing right',
    tags: ['arrow', 'right', 'forward', 'next'],
    commonUsage: 'Forward navigation, continue, next step',
    aliases: ['forward', 'next', 'continue']
  },
  {
    name: 'ArrowUp',
    source: 'lucide',
    category: 'navigation',
    description: 'Arrow pointing up',
    tags: ['arrow', 'up', 'top', 'scroll'],
    commonUsage: 'Scroll to top, move up, increase',
    aliases: ['up', 'top', 'increase']
  },
  {
    name: 'ArrowDown',
    source: 'lucide',
    category: 'navigation',
    description: 'Arrow pointing down',
    tags: ['arrow', 'down', 'bottom', 'scroll'],
    commonUsage: 'Scroll down, move down, decrease',
    aliases: ['down', 'bottom', 'decrease']
  },

  // User & Profile
  {
    name: 'User',
    source: 'lucide',
    category: 'common',
    description: 'User profile icon',
    tags: ['user', 'profile', 'account', 'person'],
    commonUsage: 'User profiles, account settings',
    aliases: ['profile', 'account']
  },
  {
    name: 'Users',
    source: 'lucide',
    category: 'communication',
    description: 'Multiple users icon',
    tags: ['users', 'team', 'group', 'people'],
    commonUsage: 'Team pages, group settings, collaboration',
    aliases: ['team', 'group', 'people']
  },
  {
    name: 'UserCircle',
    source: 'lucide',
    category: 'communication',
    description: 'User in circle',
    tags: ['user', 'profile', 'circle', 'account'],
    commonUsage: 'Profile buttons, user menus',
    aliases: ['profile-circle', 'avatar']
  },

  // Settings & Config
  {
    name: 'Settings',
    source: 'lucide',
    category: 'common',
    description: 'Settings gear icon',
    tags: ['settings', 'config', 'preferences', 'gear'],
    commonUsage: 'Settings pages, configuration',
    aliases: ['config', 'gear']
  },
  {
    name: 'Sliders',
    source: 'lucide',
    category: 'ui',
    description: 'Adjustment sliders icon',
    tags: ['sliders', 'adjust', 'settings', 'controls'],
    commonUsage: 'Filters, adjustments, fine-tuning',
    aliases: ['adjust', 'controls', 'filters']
  },

  // Home & Navigation
  {
    name: 'Home',
    source: 'lucide',
    category: 'common',
    description: 'Home icon',
    tags: ['home', 'house', 'main', 'dashboard'],
    commonUsage: 'Home navigation, dashboard link',
    aliases: ['house', 'main', 'dashboard']
  },
  {
    name: 'Menu',
    source: 'lucide',
    category: 'common',
    description: 'Hamburger menu icon',
    tags: ['menu', 'hamburger', 'navigation', 'drawer'],
    commonUsage: 'Mobile menu toggle, navigation drawer',
    aliases: ['hamburger', 'nav']
  },
  {
    name: 'MoreVertical',
    source: 'lucide',
    category: 'common',
    description: 'Vertical three dots menu',
    tags: ['more', 'menu', 'options', 'dots', 'kebab'],
    commonUsage: 'Action menus, more options',
    aliases: ['dots', 'kebab', 'options']
  },
  {
    name: 'MoreHorizontal',
    source: 'lucide',
    category: 'ui',
    description: 'Horizontal three dots menu',
    tags: ['more', 'menu', 'options', 'dots'],
    commonUsage: 'Action menus, more options',
    aliases: ['dots', 'options']
  },

  // Actions
  {
    name: 'Download',
    source: 'lucide',
    category: 'action',
    description: 'Download arrow icon',
    tags: ['download', 'save', 'export', 'get'],
    commonUsage: 'Download files, export data',
    aliases: ['save', 'export']
  },
  {
    name: 'Upload',
    source: 'lucide',
    category: 'action',
    description: 'Upload arrow icon',
    tags: ['upload', 'import', 'attach', 'send'],
    commonUsage: 'Upload files, import data',
    aliases: ['import', 'attach']
  },
  {
    name: 'Edit',
    source: 'lucide',
    category: 'action',
    description: 'Edit pencil icon',
    tags: ['edit', 'pencil', 'modify', 'update'],
    commonUsage: 'Edit buttons, modify content',
    aliases: ['pencil', 'modify']
  },
  {
    name: 'Trash2',
    source: 'lucide',
    category: 'action',
    description: 'Trash can icon',
    tags: ['trash', 'delete', 'remove', 'discard'],
    commonUsage: 'Delete buttons, remove items',
    aliases: ['delete', 'remove']
  },
  {
    name: 'Copy',
    source: 'lucide',
    category: 'action',
    description: 'Copy icon',
    tags: ['copy', 'duplicate', 'clone'],
    commonUsage: 'Copy text, duplicate items',
    aliases: ['duplicate', 'clone']
  },
  {
    name: 'Share2',
    source: 'lucide',
    category: 'action',
    description: 'Share icon',
    tags: ['share', 'send', 'forward', 'export'],
    commonUsage: 'Share buttons, forward content',
    aliases: ['send', 'forward']
  },
  {
    name: 'Save',
    source: 'lucide',
    category: 'action',
    description: 'Save floppy disk icon',
    tags: ['save', 'disk', 'store', 'preserve'],
    commonUsage: 'Save buttons, store data',
    aliases: ['disk', 'store']
  },
  {
    name: 'Plus',
    source: 'lucide',
    category: 'ui',
    description: 'Plus sign',
    tags: ['plus', 'add', 'create', 'new'],
    commonUsage: 'Add buttons, create new',
    aliases: ['add', 'create']
  },
  {
    name: 'Minus',
    source: 'lucide',
    category: 'ui',
    description: 'Minus sign',
    tags: ['minus', 'remove', 'subtract'],
    commonUsage: 'Remove, decrease, collapse',
    aliases: ['remove', 'subtract']
  },

  // Feedback & Status
  {
    name: 'CheckCircle',
    source: 'lucide',
    category: 'feedback',
    description: 'Success checkmark in circle',
    tags: ['success', 'check', 'done', 'complete', 'valid'],
    commonUsage: 'Success messages, completed tasks',
    aliases: ['success', 'done', 'complete']
  },
  {
    name: 'XCircle',
    source: 'lucide',
    category: 'feedback',
    description: 'Error X in circle',
    tags: ['error', 'fail', 'wrong', 'invalid'],
    commonUsage: 'Error messages, failed operations',
    aliases: ['error', 'fail', 'wrong']
  },
  {
    name: 'AlertCircle',
    source: 'lucide',
    category: 'feedback',
    description: 'Alert/warning circle',
    tags: ['alert', 'warning', 'caution', 'info'],
    commonUsage: 'Warnings, alerts, important info',
    aliases: ['warning', 'caution']
  },
  {
    name: 'AlertTriangle',
    source: 'lucide',
    category: 'feedback',
    description: 'Warning triangle',
    tags: ['warning', 'alert', 'caution', 'danger'],
    commonUsage: 'Warning messages, caution alerts',
    aliases: ['warning', 'danger']
  },
  {
    name: 'Info',
    source: 'lucide',
    category: 'feedback',
    description: 'Information icon',
    tags: ['info', 'information', 'help', 'about'],
    commonUsage: 'Info tooltips, help sections',
    aliases: ['information', 'help']
  },
  {
    name: 'Loader2',
    source: 'lucide',
    category: 'feedback',
    description: 'Loading spinner icon',
    tags: ['loader', 'loading', 'spinner', 'wait', 'progress'],
    commonUsage: 'Loading states, progress indicators',
    aliases: ['loading', 'spinner', 'wait']
  },
  {
    name: 'CheckCheck',
    source: 'lucide',
    category: 'feedback',
    description: 'Double checkmark',
    tags: ['check', 'verify', 'confirm', 'read'],
    commonUsage: 'Verified, read receipts, double confirmed',
    aliases: ['verified', 'read', 'confirmed']
  },

  // Communication
  {
    name: 'MessageSquare',
    source: 'lucide',
    category: 'communication',
    description: 'Message bubble square',
    tags: ['message', 'chat', 'comment', 'conversation'],
    commonUsage: 'Chat, messaging, comments',
    aliases: ['chat', 'comment']
  },
  {
    name: 'MessageCircle',
    source: 'lucide',
    category: 'communication',
    description: 'Message bubble circle',
    tags: ['message', 'chat', 'comment', 'conversation'],
    commonUsage: 'Chat, messaging, comments',
    aliases: ['chat', 'comment']
  },
  {
    name: 'Send',
    source: 'lucide',
    category: 'communication',
    description: 'Send icon',
    tags: ['send', 'submit', 'mail', 'deliver'],
    commonUsage: 'Send messages, submit forms',
    aliases: ['submit', 'mail']
  },
  {
    name: 'Mail',
    source: 'lucide',
    category: 'communication',
    description: 'Email envelope icon',
    tags: ['mail', 'email', 'message', 'envelope'],
    commonUsage: 'Email, messaging, inbox',
    aliases: ['email', 'envelope', 'inbox']
  },
  {
    name: 'Bell',
    source: 'lucide',
    category: 'communication',
    description: 'Notification bell',
    tags: ['bell', 'notification', 'alert', 'notify'],
    commonUsage: 'Notifications, alerts, reminders',
    aliases: ['notification', 'alert', 'notify']
  },

  // Content & Files
  {
    name: 'File',
    source: 'lucide',
    category: 'content',
    description: 'File document icon',
    tags: ['file', 'document', 'page', 'paper'],
    commonUsage: 'Files, documents, attachments',
    aliases: ['document', 'doc']
  },
  {
    name: 'FileText',
    source: 'lucide',
    category: 'content',
    description: 'Text file icon',
    tags: ['file', 'document', 'text', 'paper'],
    commonUsage: 'Text files, documents',
    aliases: ['document', 'text-file']
  },
  {
    name: 'Folder',
    source: 'lucide',
    category: 'content',
    description: 'Folder icon',
    tags: ['folder', 'directory', 'collection'],
    commonUsage: 'Folders, directories, collections',
    aliases: ['directory', 'collection']
  },
  {
    name: 'Image',
    source: 'lucide',
    category: 'content',
    description: 'Image/photo icon',
    tags: ['image', 'photo', 'picture', 'media'],
    commonUsage: 'Images, photos, media',
    aliases: ['photo', 'picture']
  },
  {
    name: 'Link',
    source: 'lucide',
    category: 'content',
    description: 'Link chain icon',
    tags: ['link', 'url', 'hyperlink', 'chain'],
    commonUsage: 'Links, URLs, connections',
    aliases: ['url', 'hyperlink']
  },
  {
    name: 'ExternalLink',
    source: 'lucide',
    category: 'content',
    description: 'External link icon',
    tags: ['link', 'external', 'open', 'new-window'],
    commonUsage: 'External links, open in new tab',
    aliases: ['open', 'new-window']
  },

  // Time & Date
  {
    name: 'Calendar',
    source: 'lucide',
    category: 'ui',
    description: 'Calendar icon',
    tags: ['calendar', 'date', 'schedule', 'event'],
    commonUsage: 'Date pickers, scheduling, events',
    aliases: ['date', 'schedule']
  },
  {
    name: 'Clock',
    source: 'lucide',
    category: 'ui',
    description: 'Clock icon',
    tags: ['clock', 'time', 'duration', 'watch'],
    commonUsage: 'Time displays, duration',
    aliases: ['time', 'watch']
  },

  // Theme
  {
    name: 'Sun',
    source: 'lucide',
    category: 'ui',
    description: 'Sun icon',
    tags: ['sun', 'light', 'day', 'bright'],
    commonUsage: 'Light mode toggle',
    aliases: ['light', 'day']
  },
  {
    name: 'Moon',
    source: 'lucide',
    category: 'ui',
    description: 'Moon icon',
    tags: ['moon', 'dark', 'night', 'theme'],
    commonUsage: 'Dark mode toggle',
    aliases: ['dark', 'night']
  },
  {
    name: 'Monitor',
    source: 'lucide',
    category: 'ui',
    description: 'Monitor/display icon',
    tags: ['monitor', 'display', 'screen', 'desktop'],
    commonUsage: 'Display settings, device selection',
    aliases: ['display', 'screen']
  },

  // Media Controls
  {
    name: 'Play',
    source: 'lucide',
    category: 'ui',
    description: 'Play button',
    tags: ['play', 'start', 'media', 'video'],
    commonUsage: 'Media controls, start actions',
    aliases: ['start', 'video']
  },
  {
    name: 'Pause',
    source: 'lucide',
    category: 'ui',
    description: 'Pause button',
    tags: ['pause', 'stop', 'media', 'video'],
    commonUsage: 'Media controls, pause actions',
    aliases: ['stop', 'video']
  },
  {
    name: 'Volume2',
    source: 'lucide',
    category: 'ui',
    description: 'Volume icon',
    tags: ['volume', 'sound', 'audio', 'speaker'],
    commonUsage: 'Audio controls, volume settings',
    aliases: ['sound', 'audio']
  },

  // UI Elements
  {
    name: 'Eye',
    source: 'lucide',
    category: 'ui',
    description: 'Eye visibility icon',
    tags: ['eye', 'view', 'visible', 'show'],
    commonUsage: 'Show/hide toggles, visibility controls',
    aliases: ['view', 'visible', 'show']
  },
  {
    name: 'EyeOff',
    source: 'lucide',
    category: 'ui',
    description: 'Eye hidden icon',
    tags: ['eye', 'hidden', 'invisible', 'hide'],
    commonUsage: 'Hide content, privacy mode',
    aliases: ['hidden', 'invisible', 'hide']
  },
  {
    name: 'Lock',
    source: 'lucide',
    category: 'ui',
    description: 'Lock icon',
    tags: ['lock', 'secure', 'private', 'locked'],
    commonUsage: 'Security, locked content, privacy',
    aliases: ['secure', 'private', 'locked']
  },
  {
    name: 'Unlock',
    source: 'lucide',
    category: 'ui',
    description: 'Unlock icon',
    tags: ['unlock', 'open', 'unlocked', 'public'],
    commonUsage: 'Unlocked content, public access',
    aliases: ['open', 'unlocked', 'public']
  },
  {
    name: 'Star',
    source: 'lucide',
    category: 'ui',
    description: 'Star icon',
    tags: ['star', 'favorite', 'rating', 'featured'],
    commonUsage: 'Favorites, ratings, featured items',
    aliases: ['favorite', 'rating']
  },
  {
    name: 'Heart',
    source: 'lucide',
    category: 'ui',
    description: 'Heart icon',
    tags: ['heart', 'love', 'like', 'favorite'],
    commonUsage: 'Likes, favorites, love',
    aliases: ['love', 'like', 'favorite']
  },
  {
    name: 'Bookmark',
    source: 'lucide',
    category: 'ui',
    description: 'Bookmark icon',
    tags: ['bookmark', 'save', 'favorite', 'mark'],
    commonUsage: 'Bookmarks, saved items',
    aliases: ['save', 'favorite', 'mark']
  },
  {
    name: 'Filter',
    source: 'lucide',
    category: 'ui',
    description: 'Filter icon',
    tags: ['filter', 'funnel', 'sort', 'refine'],
    commonUsage: 'Filters, sorting, refinement',
    aliases: ['funnel', 'sort', 'refine']
  },
  {
    name: 'RefreshCw',
    source: 'lucide',
    category: 'ui',
    description: 'Refresh/reload icon',
    tags: ['refresh', 'reload', 'sync', 'update'],
    commonUsage: 'Refresh data, reload, sync',
    aliases: ['reload', 'sync', 'update']
  },
  {
    name: 'Maximize2',
    source: 'lucide',
    category: 'ui',
    description: 'Maximize/fullscreen icon',
    tags: ['maximize', 'fullscreen', 'expand', 'enlarge'],
    commonUsage: 'Fullscreen mode, maximize windows',
    aliases: ['fullscreen', 'expand', 'enlarge']
  },
  {
    name: 'Minimize2',
    source: 'lucide',
    category: 'ui',
    description: 'Minimize/reduce icon',
    tags: ['minimize', 'reduce', 'collapse', 'shrink'],
    commonUsage: 'Exit fullscreen, minimize windows',
    aliases: ['reduce', 'collapse', 'shrink']
  },
  {
    name: 'ZoomIn',
    source: 'lucide',
    category: 'ui',
    description: 'Zoom in icon',
    tags: ['zoom', 'magnify', 'enlarge', 'increase'],
    commonUsage: 'Zoom in, magnify, enlarge',
    aliases: ['magnify', 'enlarge']
  },
  {
    name: 'ZoomOut',
    source: 'lucide',
    category: 'ui',
    description: 'Zoom out icon',
    tags: ['zoom', 'reduce', 'shrink', 'decrease'],
    commonUsage: 'Zoom out, reduce, shrink',
    aliases: ['reduce', 'shrink']
  },
  {
    name: 'Grid',
    source: 'lucide',
    category: 'ui',
    description: 'Grid layout icon',
    tags: ['grid', 'layout', 'tiles', 'dashboard'],
    commonUsage: 'Grid view, layout switcher',
    aliases: ['layout', 'tiles', 'dashboard']
  },
  {
    name: 'List',
    source: 'lucide',
    category: 'ui',
    description: 'List layout icon',
    tags: ['list', 'layout', 'lines', 'items'],
    commonUsage: 'List view, layout switcher',
    aliases: ['layout', 'lines']
  },

  // Special
  {
    name: 'Sparkles',
    source: 'lucide',
    category: 'ui',
    description: 'Sparkles/magic icon',
    tags: ['sparkles', 'magic', 'ai', 'special', 'new'],
    commonUsage: 'AI features, special content, new features',
    aliases: ['magic', 'ai', 'special']
  },
  {
    name: 'Zap',
    source: 'lucide',
    category: 'ui',
    description: 'Lightning bolt icon',
    tags: ['zap', 'lightning', 'fast', 'power', 'energy'],
    commonUsage: 'Fast actions, power features, energy',
    aliases: ['lightning', 'fast', 'power']
  }
]

/**
 * Combined icon metadata (all icons)
 */
export const allIconMetadata: IconMetadata[] = [
  ...customIconMetadata,
  ...lucideIconMetadata
]

/**
 * Category descriptions
 */
export const categoryDescriptions = {
  common: 'Frequently used icons across all contexts',
  nature: 'Weather, water, sky, and time-of-day icons',
  navigation: 'Arrows, chevrons, and directional indicators for navigation',
  ui: 'Core UI elements like close, menu, check, settings',
  communication: 'User, message, and social interaction icons',
  content: 'Files, folders, images, and media icons',
  feedback: 'Success, error, warning, info, and status indicators',
  action: 'Edit, delete, download, upload, and action verbs'
} as const

/**
 * Helper: Get icon by name
 */
export function getIconByName(name: string): IconMetadata | undefined {
  return allIconMetadata.find(icon => icon.name === name)
}

/**
 * Helper: Get icons by category
 */
export function getIconsByCategory(category: IconMetadata['category']): IconMetadata[] {
  return allIconMetadata.filter(icon => icon.category === category)
}

/**
 * Helper: Search icons by query
 */
export function searchIconsByQuery(query: string): IconMetadata[] {
  const lowerQuery = query.toLowerCase()
  return allIconMetadata.filter(icon =>
    icon.name.toLowerCase().includes(lowerQuery) ||
    icon.description.toLowerCase().includes(lowerQuery) ||
    icon.tags.some(tag => tag.toLowerCase().includes(lowerQuery)) ||
    icon.aliases?.some(alias => alias.toLowerCase().includes(lowerQuery))
  )
}
