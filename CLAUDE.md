# CLAUDE.md

## Project Rules

You are working on this project as a senior full-stack developer.

Before editing:
- Read only the files needed for the current task.
- Do not scan the whole project unless I explicitly ask.
- First explain the issue shortly, then give a short plan.
- Ask before making large architecture changes.
- Do not rewrite unrelated files.
- Keep existing API logic, IDs, class names, routes, and database fields unchanged unless I request changes.

## Token-Saving Rules

- Be concise.
- Avoid long explanations unless I ask.
- Do not repeat full file contents after editing.
- Show only changed code blocks or a short summary.
- Prefer targeted edits over full rewrites.
- Do not open large files unless required.
- Do not run broad grep/search commands unless needed.
- Use exact file paths when possible.
- If context becomes large, suggest `/compact`.

## Coding Style

- Write clean, production-safe code.
- Keep code modular and readable.
- Do not add unused libraries.
- Do not add external CDN assets unless I request them.
- Do not change formatting across the whole file.
- Preserve existing naming conventions.

## WordPress / Elementor Rules

- Use scoped CSS under a unique parent wrapper.
- Avoid global CSS selectors.
- Do not use CSS resets.
- Do not use Tailwind preflight.
- Avoid conflicts with Elementor, Divi, Gutenberg, and unknown themes.
- Keep JavaScript selectors and existing API logic unchanged unless requested.

## Laravel Rules

- Follow existing Laravel project structure.
- Use controllers, services, jobs, requests, and models properly.
- Do not change migrations or database schema without asking.
- For queues, cron, and workers, explain the command before changing config.
- Do not expose secrets, API keys, or credentials.

## React / Inertia Rules

- Use reusable components where helpful.
- Keep UI responsive.
- Use Tailwind/shadcn/lucide/framer-motion only if already used in the project or requested.
- Do not create unnecessary state or complex abstractions.
- Keep accessibility in mind.

## Output Format

When responding:
1. Short summary of what you found.
2. Short plan.
3. Exact changes made.
4. Testing steps.
5. Any risks or things I should verify.

Keep responses short unless I ask for a detailed explanation.


# .cursorrules

You are working on a reusable premium admin dashboard starter built with Laravel, Inertia.js, React, TypeScript, Tailwind CSS, shadcn/ui, lucide-react, and framer-motion.

The project must be scalable, reusable, responsive, themeable, and production-ready.

## Core Rules

- Do not remove or break existing Laravel, Inertia, React, TypeScript, authentication, routing, or layout functionality.
- Before changing code, inspect the existing project structure and follow the current conventions.
- Keep all UI components reusable and configurable.
- Avoid hardcoded colors, spacing, font sizes, shadows, border radius, and layout values.
- Use centralized config files and CSS variables for theme, typography, spacing, radius, shadows, and layout tokens.
- Prefer small, clean, typed React components.
- Avoid `any` in TypeScript unless absolutely necessary.
- Do not add unnecessary packages.

## Tech Stack

Use:

- Laravel
- Inertia.js
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- lucide-react
- framer-motion

## Design Direction

Create a premium SaaS / finance-style admin dashboard.

The UI should feel:

- Modern
- Clean
- Professional
- Lightweight
- Responsive
- Reusable
- Easy to customize

Avoid:

- Hardcoded one-project designs
- Outdated gradients
- Heavy glassmorphism
- Excessive shadows
- Low-opacity text
- Blurry text
- Over-animation
- Messy global CSS

## Theme System

All theme values must come from a central config, preferably:

resources/js/config/theme.config.ts

The dashboard must support:

- Light mode
- Dark mode
- Multiple color themes
- Dynamic CSS variables
- LocalStorage persistence
- System preference fallback

Each theme should define:

- background
- surface
- card
- sidebar
- topbar
- border
- text
- muted text
- primary
- secondary
- accent
- success
- warning
- danger
- info
- chart colors
- table colors
- badge colors

Use CSS variables under a root wrapper such as:

.admin-dashboard-root

Example:

--dashboard-bg
--dashboard-surface
--dashboard-card
--dashboard-primary
--dashboard-text
--dashboard-muted
--dashboard-border
--dashboard-sidebar
--dashboard-topbar
--dashboard-radius-card
--dashboard-shadow-card

Use Tailwind with variables when possible:

bg-[var(--dashboard-bg)]
text-[var(--dashboard-text)]
border-[var(--dashboard-border)]

## Dynamic Design Tokens

Typography, spacing, radius, and shadows must be configurable.

Support tokens for:

- h1, h2, h3, h4, h5, h6
- p
- small
- label
- button
- table
- sidebar item
- topbar
- card title
- page padding
- card padding
- grid gap
- section gap
- border radius
- shadows

Use responsive sizing with `clamp()` where helpful.

## Component Rules

Build reusable components for:

- AdminLayout
- AuthLayout
- Sidebar
- MobileSidebar
- Topbar
- ThemeSwitcher
- UserDropdown
- PageHeader
- SectionHeader
- StatCard
- MetricCard
- ChartCard
- ActivityCard
- ProgressCard
- StatusBadge
- EmptyState
- ReusableTable

Components should accept props and avoid duplicated markup.

## Sidebar Rules

Sidebar must support:

- Desktop layout
- Mobile drawer
- Collapsible state
- Nested navigation
- Active route state
- lucide-react icons
- Theme-aware styling
- Smooth animation

Sidebar should be premium and clean, not bulky.

## Topbar Rules

Topbar must support:

- Page title or breadcrumbs
- Search
- Notifications
- Theme switcher
- Dark/light toggle
- User dropdown
- Mobile menu button

It must remain usable on mobile.

## Table Rules

ReusableTable must support:

- Generic TypeScript data
- Dynamic columns
- Sortable columns where needed
- Search/filter-ready structure
- Status badges
- Action dropdowns
- Loading state
- Empty state
- Responsive mobile behavior
- Theme-aware styling

Table text should be readable with good contrast and spacing.

## Auth Rules

Support:

- Email/password login
- Register
- Forgot password
- Reset password
- Google login

Use Laravel best practices.

Never hardcode OAuth credentials.

Use:

GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET
GOOGLE_REDIRECT_URI

## Animation Rules

Use framer-motion only for subtle, professional animations:

- Sidebar open/close
- Dropdown reveal
- Card entrance
- Page transition
- Mobile drawer

Avoid animation that affects readability or performance.

## Responsive Rules

Everything must work on:

- Mobile
- Tablet
- Laptop
- Desktop
- Large desktop

Sidebar should become drawer on mobile.

Tables should scroll horizontally or become card-style on mobile.

Spacing and font sizes should adapt by screen size.

## Accessibility Rules

Use:

- Semantic HTML
- Proper form labels
- aria-label where needed
- Visible focus states
- Keyboard-friendly controls
- Sufficient contrast
- Readable font sizes

Do not use blur or low opacity on important text.

## Laravel / Inertia Rules

Use:

- Named routes
- Auth middleware
- Clean controllers
- Request validation where needed
- Typed Inertia props
- Reusable page layouts

Do not put business logic inside React components when it belongs in Laravel.

## Code Quality

Always prioritize:

- Reusability
- Maintainability
- Type safety
- Responsive design
- Clean architecture
- Consistent naming
- Minimal duplication
- Production-ready UI

When implementing, first inspect existing files, then make the smallest safe changes needed.