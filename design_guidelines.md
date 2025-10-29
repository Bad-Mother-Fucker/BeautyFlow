# Design Guidelines: Beauty Center Management System (SaaS)

## Design Approach
**Hybrid Approach**: Material Design foundations with beauty industry refinement, inspired by Fresha and Square Appointments. The system prioritizes data clarity and workflow efficiency while maintaining an elegant, modern aesthetic suitable for the beauty/wellness sector.

## Core Design Principles
1. **Information Hierarchy**: Complex data must be scannable - use typography weight, spacing, and subtle dividers to create clear visual groupings
2. **Workflow Efficiency**: Multi-step processes (appointments, purchases, opportunity management) should feel guided and progressive
3. **Contextual Density**: Dashboard and reporting views can be information-rich; detail views should provide breathing room
4. **Trust & Professionalism**: Clean, polished interfaces that reflect the premium nature of beauty services

---

## Typography System

**Font Stack**: Poppins (headings, UI elements), Inter (body text, data tables)

### Hierarchy
- **H1 Dashboard Titles**: Poppins 32px/700 - Main page headers
- **H2 Section Headers**: Poppins 24px/600 - Card titles, modal headers
- **H3 Subsections**: Poppins 18px/600 - Table headers, form sections
- **Body Large**: Inter 16px/500 - Primary content, form labels
- **Body Regular**: Inter 14px/400 - Table cells, descriptions, metadata
- **Body Small**: Inter 12px/400 - Captions, timestamps, helper text
- **Label/Button**: Poppins 14px/600 - CTAs, navigation items

---

## Layout System

**Spacing Scale**: Use Tailwind units of **2, 3, 4, 6, 8, 12, 16, 20** for consistent rhythm
- Component padding: p-4 or p-6
- Card spacing: gap-6 or gap-8
- Section margins: mb-8 or mb-12
- Page margins: p-6 (mobile), p-8 (desktop)

**Grid System**:
- Main layout: Sidebar (280px fixed) + Content area (flex-1)
- Dashboard cards: 2-column grid (lg:grid-cols-2) with gap-6
- Data tables: Full-width within container (max-w-7xl)
- Forms: Single column (max-w-2xl) for focused input

---

## Component Library

### Navigation
**Sidebar Navigation**:
- Fixed left sidebar (280px wide, full height)
- White background with subtle shadow (shadow-sm)
- Logo/branding at top (h-16 with p-4)
- Grouped navigation items with section headers (uppercase, 11px, letter-spacing: 0.5px)
- Active state: light pink background (#E91E63 at 10% opacity) with primary color text
- Icons: 20px, positioned left of labels (gap-3)

**Top Bar**:
- Fixed top bar (h-16) with white background, subtle bottom border
- Contains: breadcrumbs (left), search (center), user profile + notifications (right)
- Search: Rounded input with icon, min-width 320px on desktop

### Cards
**Dashboard Cards**:
- White background, rounded-lg (8px), shadow-sm
- Padding: p-6
- Header: Flex layout with title (H3) and action button/icon
- Divider: border-b border-gray-200 between header and content (my-4)
- Metric cards: Large number (32px/700) with label below (12px/400) and trend indicator

**List/Table Cards**:
- Same foundation as dashboard cards
- Contain data tables or list views
- Include filtering/search controls in card header when relevant

### Data Tables
**Opportunity Lead Table** (and all data tables):
- Full-width responsive table with horizontal scroll on mobile
- Header: Gray background (#F9FAFB), sticky positioning
- Cells: Padding py-3 px-4 for comfortable density
- Borders: Subtle row borders (border-b border-gray-100)
- Hover state: Light gray background (#F9FAFB) for interactivity
- Status badges: Small rounded pills with appropriate colors
- Action column: Right-aligned with icon buttons (edit, delete, view)
- Pagination: Bottom-aligned with page numbers and items-per-page selector

**Table Features**:
- Sortable columns: Arrow icons in headers
- Filterable: Dropdown/multi-select filters above table
- Bulk actions: Checkbox column (left) with action bar appearing when items selected
- Empty state: Centered icon + message when no data

### Forms
**Structure**:
- Single column layout (max-w-2xl)
- Field groups: Separated by mb-6
- Labels: Above inputs (mb-2), required indicator with asterisk
- Inputs: Full width, h-10, rounded border, focus ring in primary color
- Helper text: Below input (text-sm, text-gray-600)
- Error states: Red border, red helper text with icon

**Input Types**:
- Text/Email/Phone: Standard input with appropriate validation
- Select/Dropdown: Custom styled with chevron icon
- Date/Time: Calendar picker for appointments
- Multi-select: Tags interface with removable chips
- Textarea: Min 3 rows for notes fields
- Currency: Right-aligned with currency symbol prefix

**Form Actions**:
- Bottom-aligned button group
- Primary action (right): Filled button in primary color
- Secondary action (left): Outlined button or text link
- Spacing: gap-3 between buttons

### Buttons
**Primary Button**: 
- Background: #E91E63, white text
- Padding: px-6 py-2.5
- Rounded: rounded-lg
- Hover: Darken background by 10%
- Active: Scale 98%

**Secondary Button**:
- Border: 1px solid primary color, primary color text
- Same padding and rounding as primary
- Hover: Light pink background (#E91E63 at 5% opacity)

**Icon Buttons**:
- Square (h-10 w-10), rounded
- Gray background, hover to primary color
- Used in tables, toolbars

**Floating Action Button** (FAB):
- Fixed bottom-right (bottom-6 right-6)
- Large circular button (h-14 w-14)
- Primary color, white icon
- Shadow-lg for elevation
- Used for "New Appointment," "New Client," etc.

### Modals/Dialogs
- Centered overlay with backdrop (bg-black/50)
- White container, rounded-xl, shadow-2xl
- Max width based on content (max-w-md for confirmations, max-w-4xl for complex forms)
- Header: Title (H2) with close button (right)
- Body: p-6 with scrollable content if needed
- Footer: Action buttons (right-aligned)

### Status Indicators
**Appointment Status**:
- In attesa: Blue (#00BCD4) badge
- Chiuso: Green (#4CAF50) badge
- Rinviato: Orange/Amber badge
- Annullato: Red badge

**Opportunity Status**:
- Aperta: Blue badge
- Chiusa - Win: Green badge
- Chiusa - Loss: Gray badge

**Badge Style**: Rounded-full, px-3 py-1, text-xs, font-medium

### Calendar/Scheduler
**Week/Day View**:
- Time slots: 30-minute increments vertically
- Appointments: Colored blocks with client name, service, duration
- Drag-and-drop: Visual feedback on hover
- Multi-operator: Column per operator with horizontal tabs

**Month View**:
- Grid layout with date numbers
- Appointment dots/indicators (max 3 visible)
- Click date to see full list or create new

### Dashboard Metrics
**KPI Cards** (4-grid on desktop):
- Large primary number (40px/700)
- Label below (14px/400)
- Trend indicator: Arrow icon + percentage change (green/red)
- Small sparkline chart when relevant

**Charts**:
- Bar charts for daily/weekly revenue
- Line charts for trends over time
- Pie/donut charts for service distribution
- Use accent colors with primary as highlight

---

## Specialized Screens

### Opportunity Lead Management Screen
**Layout**:
- Page header with title "Opportunity Lead" + "Nuova Opportunity" button (top-right)
- Filter bar: Status filter, Date range picker, Operatore filter, Search (by nome/cognome/email)
- Main content: Data table card with all opportunity leads

**Table Columns**:
1. Checkbox (bulk select)
2. ID (sortable)
3. Contatto (Nome + Cognome, linked)
4. Email / Telefono (stacked small text)
5. Data (sortable)
6. Campagna (badge)
7. Proposta (truncated with tooltip)
8. Operatore (avatar + name)
9. Stato (status badge)
10. Azioni (edit, view details, delete icons)

**Row Actions**:
- Click row: Opens detail modal/side panel
- Edit icon: Opens edit form
- Conversion to customer: Quick action button in row or bulk action

**Detail Panel** (slide-in from right):
- Full opportunity details
- Note contatto, Note esito in expandable sections
- Timeline of interactions
- "Converti in Cliente" button if won

### Inventory/Stock Screen
- Product cards in grid (3-4 columns)
- Each card: Product image placeholder, name, stock level with progress bar, reorder button
- Low stock indicators: Red border or badge
- Filter by type (retail/cabina)

### API Integration Indicators
- Status indicators in top bar (green dot = API healthy)
- Webhook configuration screen for external integrations
- API key management with masked values

---

## Responsive Behavior

**Desktop (1280px+)**: Full sidebar + multi-column layouts
**Tablet (768px-1279px)**: Collapsible sidebar + 2-column grids become single column
**Mobile (<768px)**: 
- Hidden sidebar, hamburger menu
- Tables scroll horizontally or convert to cards
- Bottom navigation for primary actions
- Forms remain single column with full-width inputs

---

## Images

**No hero images** - This is a data-driven management application, not a marketing site. Focus on:
- Product placeholder images in inventory
- User avatars (circular, 40px) in tables and headers
- Empty state illustrations (simple line art, centered)
- Logo/branding in sidebar header

---

## Animations

Use sparingly for feedback:
- Page transitions: Subtle fade (150ms)
- Modal open/close: Scale + fade (200ms)
- Loading states: Skeleton screens or spinner (primary color)
- Hover states: Color/background transitions (150ms)
- Toast notifications: Slide in from top-right (300ms)

---

## Accessibility
- WCAG AA contrast ratios minimum
- Focus rings visible on all interactive elements
- Keyboard navigation support (Tab, Enter, Esc)
- ARIA labels on icon-only buttons
- Form validation with screen-reader announcements