# EcoTrack Design Guidelines

Based on your provided PDF mockups, here are the comprehensive design guidelines for EcoTrack:

## Design Approach

**System**: Material Design-inspired with data visualization emphasis
**Rationale**: Information-dense application prioritizing clarity, data display, and functional efficiency for environmental tracking and analytics.

## Core Design Principles

1. **Data-First Interface**: Charts, metrics, and insights take visual priority
2. **Persistent Navigation**: Fixed sidebar for quick access across all pages
3. **Clean Hierarchy**: Clear separation between navigation, content, and data visualizations
4. **Action-Oriented**: Prominent CTAs and goal tracking elements

## Layout System

**Sidebar Navigation**:
- Fixed left sidebar (w-64) with brand logo at top
- Navigation items: Dashboard, Goals, Analysis, Forecasts, Leaderboard
- Collapse/expand functionality
- Logout button at bottom
- Solid background with subtle contrast from main content area

**Main Content Area**:
- Full-width layout with generous padding (px-8 to px-12, py-6 to py-8)
- Responsive grid system for charts and cards
- Maximum content width: Full viewport minus sidebar

**Spacing System**: Tailwind units of 2, 4, 6, and 8
- Card padding: p-6
- Section gaps: gap-6 to gap-8
- Component margins: mb-6 to mb-8

## Typography

**Primary Font**: Inter or similar modern sans-serif via Google Fonts
**Hierarchy**:
- Page Headers: text-3xl font-bold
- Section Titles: text-xl font-semibold
- Card Titles: text-lg font-medium
- Body Text: text-base font-normal
- Metric Values: text-4xl to text-6xl font-bold
- Labels/Captions: text-sm

## Component Library

### Authentication
**Login Page**:
- Centered card layout (max-w-md)
- Logo and tagline at top
- Four input fields: Organization Name, Username, Organization Password, User Password
- Full-width login button
- Minimal background with subtle branding

### Dashboard Components

**Insight Cards**:
- Rounded corners (rounded-lg)
- Moderate padding (p-6)
- Shadow (shadow-md)
- Title + placeholder text content
- Stacked vertically with consistent spacing

**Chart Containers**:
- Equal-height grid items
- Mix of pie charts and line graphs
- Chart title above visualization
- Percentage breakdowns for pie charts
- Axis labels for line graphs

**CTA Banners**:
- Full-width highlighted section
- Icon + text + action button layout
- Example: "Check out new AI forecasts" with visual prominence

### Goals Page

**Goal List**:
- Individual goal cards with:
  - Goal description text
  - Progress bar with percentage
  - Add Goal button (+ icon with text)
- Vertical stacking with gaps

**Goal Detail View**:
- Split layout: chart on left, insights on right
- Section headers: "How to achieve goal"
- Multiple data visualizations per goal
- Text insights beneath charts

### Analysis Page

**Multi-Chart Dashboard**:
- 2-column grid for charts (grid-cols-2)
- Chart titles: "Water consumption per section", "Electricity Consumption over time"
- Insights section below charts
- Full-width text content area

### Forecasts Page

**Forecast Cards**:
- Category headers (Energy, Water Consumption, Electricity)
- Metric value (large text: 50kW, 342kW, 87kW)
- Timeframe (next 7 days, next month)
- AI details placeholder text
- Vertical card stack

### Leaderboard Page

**Ranking Display**:
- Header: "This month's top 10 energy savers"
- Large centered rank number (#1)
- Organization name
- Podium-style visual emphasis for top performers

## Data Visualization

**Chart Types**:
1. Pie/Donut charts with percentage labels
2. Line graphs with multiple data points
3. Progress bars with percentage indicators
4. Numerical metrics with large typography

**Chart Specifications**:
- Use Chart.js or Recharts library via CDN
- Responsive sizing
- Clear axis labels
- Legend when multiple data series
- Interactive tooltips on hover

## Form Elements

**Input Fields**:
- Label above input
- Full-width inputs
- Standard height (h-10 to h-12)
- Rounded corners (rounded-md)
- Clear focus states

**Buttons**:
- Primary: Solid background, full-width on forms
- Secondary: For add actions (+ Add Goal)
- Consistent padding (px-6 py-2)
- Rounded corners (rounded-md)

## Navigation Patterns

**Sidebar Items**:
- Icon + label horizontal layout
- Active state indication
- Hover state for interactivity
- Consistent spacing between items

**Page Headers**:
- Page title at top of content area
- Optional subtitle or description
- Action buttons aligned right when present

## Responsive Behavior

**Desktop (Primary)**:
- Sidebar always visible
- Multi-column chart layouts
- Full data density

**Tablet**:
- Collapsible sidebar
- 2-column to 1-column chart adaptation

**Mobile**:
- Hidden sidebar with toggle menu
- Single column layouts
- Stacked charts and cards

## Images

No hero images required. This is a dashboard application focused on data visualization and functionality. All visual content is chart-based and metric-driven.

## Special Interactions

**Collapsible Sidebar**: Toggle button to expand/collapse navigation
**Chart Interactions**: Hover tooltips, clickable legend items
**Progress Bars**: Animated fill on page load
**Goal Selection**: Click goal card to view detailed analysis

## Accessibility

- Proper label/input associations
- Keyboard navigation support
- ARIA labels for charts and visualizations
- High contrast text on all backgrounds
- Focus indicators on interactive elements

## Performance Considerations

- Lazy load charts on scroll
- Optimize data fetching for dashboard metrics
- Cache forecast data
- Virtualize leaderboard for large datasets