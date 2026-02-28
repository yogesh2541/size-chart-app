/**
 * Size Chart Dashboard - Visual Component Structure
 * 
 * This file shows the component hierarchy and layout structure
 */

/*
╔══════════════════════════════════════════════════════════════════════════╗
║                                                                          ║
║                    Shopify App Header (Auto)                            ║
║                                                                          ║
╠══════════════════════════════════════════════════════════════════════════╣
║                                                                          ║
║  Size Charts ◄─ Nav Link                                                ║
║                                                                          ║
╠══════════════════════════════════════════════════════════════════════════╣
║                           Dashboard Page                                ║
║                                                                          ║
║  ┌────────────────────────────────────────────────────────────────────┐ ║
║  │ Page Header                                                        │ ║
║  │ ══════════════════════════════════════════════════════════════════ │ ║
║  │ Size Charts                                                        │ ║
║  │ Manage size charts for your products                    [Add]     │ ║
║  └────────────────────────────────────────────────────────────────────┘ ║
║                                                                          ║
║  State A: Empty State                                                   ║
║  ┌────────────────────────────────────────────────────────────────────┐ ║
║  │                                                                    │ ║
║  │         No size charts yet                                         │ ║
║  │                                                                    │ ║
║  │   Create your first size chart to get started                     │ ║
║  │                                                                    │ ║
║  │               [Create Size Chart]                                 │ ║
║  │                                                                    │ ║
║  └────────────────────────────────────────────────────────────────────┘ ║
║                                                                          ║
║  State B: With Data                                                     ║
║  ┌────────────────────────────────────────────────────────────────────┐ ║
║  │ Title            │ Condition        │ Created   │ Actions          │ ║
║  ├──────────────────┼──────────────────┼───────────┼──────────────────┤ ║
║  │ Men's Clothing   │ All Products     │ Feb 12    │ [Edit] [Delete]  │ ║
║  ├──────────────────┼──────────────────┼───────────┼──────────────────┤ ║
║  │ Shoe Sizes       │ Tag: footwear     │ Feb 11    │ [Edit] [Delete]  │ ║
║  ├──────────────────┼──────────────────┼───────────┼──────────────────┤ ║
║  │ Women's Clothing │ Tag: women        │ Feb 10    │ [Edit] [Delete]  │ ║
║  └────────────────────────────────────────────────────────────────────┘ ║
║                                                                          ║
║  Delete Interaction:                                                    ║
║                                                                          ║
║  ┌─────────────────────────────────────────────────────────────────────┐║
║  │                                                                     ││
║  │          ╔═══════════════════════════════════════════════╗          ││
║  │          ║       Delete Size Chart?                      ║          ││
║  │          ║                                               ║          ││
║  │          ║  Are you sure you want to delete              ║          ││
║  │          ║  "Men's Clothing"? This action cannot be      ║          ││
║  │          ║  undone.                                      ║          ││
║  │          ║                                               ║          ││
║  │          ║           [Cancel]  [Delete]                  ║          ││
║  │          ╚═══════════════════════════════════════════════╝          ││
║  │                                                                     ││
║  │  Toast (on success):                                                ││
║  │  ┌──────────────────────────────────────────────────────────────┐   ││
║  │  │ ✓ "Men's Clothing" deleted successfully                      │   ││
║  │  └──────────────────────────────────────────────────────────────┘   ││
║  │                                                                     ││
║  └─────────────────────────────────────────────────────────────────────┘║
║                                                                          ║
╚══════════════════════════════════════════════════════════════════════════╝


╔════════════════════════════════════════════════════════════════════════════╗
║                          Component Hierarchy                              ║
╚════════════════════════════════════════════════════════════════════════════╝

SizeChartsIndex (Route Component)
│
├─ Page Header
│  ├─ Title: "Size Charts"
│  ├─ Subtitle: "Manage size charts for your products"
│  └─ Primary Action Button: "Add Size Chart"
│
├─ Conditional Content
│  │
│  ├─ If empty (sizeCharts.length === 0)
│  │  └─ EmptyState Component
│  │     ├─ Title: "No size charts yet"
│  │     ├─ Description: "Create your first size chart..."
│  │     └─ CTA Button: "Create Size Chart"
│  │
│  └─ If has data (sizeCharts.length > 0)
│     └─ Table Component
│        ├─ Table Header
│        │  ├─ Column: "Title"
│        │  ├─ Column: "Condition"
│        │  ├─ Column: "Created"
│        │  └─ Column: "Actions"
│        │
│        └─ Table Rows (map over sizeCharts)
│           ├─ Cell: chart.title
│           ├─ Cell: formatCondition(conditionType, tagValue)
│           ├─ Cell: formatDate(createdAt)
│           └─ Cell: Actions
│              ├─ Link: "Edit" → /app/size-charts/{id}/edit
│              └─ Button: "Delete" → opens DeleteModal
│
└─ DeleteModal (Conditional)
   ├─ Overlay (background)
   ├─ Modal Container
   │  ├─ Title: "Delete Size Chart?"
   │  ├─ Body: "Are you sure you want to delete "{title}"?..."
   │  └─ Footer: Buttons
   │     ├─ Button: "Cancel" → closeModal()
   │     └─ Button: "Delete" → submitDelete()
   │
   └─ After Delete (Conditional)
      ├─ Toast Notification (success or error)
      └─ Revalidate (refresh data)


╔════════════════════════════════════════════════════════════════════════════╗
║                          State Management                                 ║
╚════════════════════════════════════════════════════════════════════════════╝

Loader Data (useLoaderData)
│
├─ sizeCharts: SizeChartResponse[]
│  ├─ [0] { id, shop, title, description, table, conditionType, tagValue, createdAt, updatedAt }
│  ├─ [1] { ... }
│  └─ [n] { ... }
│
└─ shop: string (e.g., "example.myshopify.com")


Component State (useState)
│
└─ deleteModal: DeleteModalState
   ├─ isOpen: boolean
   ├─ chartId: string | null
   ├─ chartTitle: string | null
   └─ isLoading: boolean


Navigation State (useNavigation)
│
└─ state: "idle" | "loading" | "submitting"


Fetcher State (useFetcher)
│
├─ state: "idle" | "loading" | "submitting"
├─ data: DeleteResponse | undefined
└─ submit: (formData, options) => void


Effects (useEffect)
│
├─ Handle delete success
│  ├─ Watch: deleteFetcher.state, deleteFetcher.data
│  └─ Actions: show toast, close modal, revalidate
│
└─ Handle delete error
   ├─ Watch: deleteFetcher.state, deleteFetcher.data
   └─ Actions: show error toast


╔════════════════════════════════════════════════════════════════════════════╗
║                          Data Flow Diagram                                ║
╚════════════════════════════════════════════════════════════════════════════╝

User Navigation
     ↓
GET /app/size-charts
     ↓
Loader Runs
├─ authenticate.admin(request)
├─ getSizeChartsByShop(session.shop)
└─ return json({ sizeCharts, shop })
     ↓
Component Renders
├─ useLoaderData() → { sizeCharts, shop }
├─ If empty → EmptyState
└─ If has data → Table with charts
     ↓
User Interactions
├─ Click "Add Chart" → Navigate to /app/size-charts/new
├─ Click "Edit" → Navigate to /app/size-charts/{id}/edit
└─ Click "Delete" → ShowDeleteModal
     ↓
Delete Flow
├─ User clicks "Delete" in modal
├─ deleteFetcher.submit(formData, { method: "DELETE" })
│  └─ FormData: { id: chartId }
│
├─ DELETE /app/size-charts Action Runs
│  ├─ authenticate.admin()
│  ├─ Verify: chart.shop === session.shop
│  ├─ deleteSizeChart(chartId)
│  └─ return json({ success: true, message })
│
├─ useEffect Hook Triggers
│  ├─ Detects: deleteFetcher.data?.success === true
│  ├─ Show toast: deleteFetcher.data.message
│  ├─ Close modal
│  └─ revalidator.revalidate()
│
└─ Component Re-renders
   └─ useLoaderData() runs again
      └─ Table updates without deleted chart


╔════════════════════════════════════════════════════════════════════════════╗
║                          File Imports & Usage                             ║
╚════════════════════════════════════════════════════════════════════════════╝

from "react":
├─ useState() → Manage deleteModal state
├─ useCallback() → Memoize click handlers
└─ useEffect() → Handle side effects

from "react-router":
├─ useLoaderData() → Access fetched charts
├─ useNavigation() → Track page loading
├─ useFetcher() → Handle delete action
└─ useRevalidator() → Refresh data after delete

from "@shopify/app-bridge-react":
├─ useAppBridge() → Access shopify API
└─ shopify.toast.show() → Show notifications

from "~/shopify.server":
├─ authenticate.admin() → Auth user (loader/action)

from "~/services/sizeChart.server":
├─ getSizeChartsByShop() → Fetch charts (loader)
└─ deleteSizeChart() → Delete chart (action)

from "~/types/sizeChart":
├─ SizeChartResponse → Response type
└─ ConditionType → Condition enum


╔════════════════════════════════════════════════════════════════════════════╗
║                          Responsive Behavior                              ║
╚════════════════════════════════════════════════════════════════════════════╝

Desktop (1024px+)
├─ Page header horizontal layout
│  ├─ Left: Title + subtitle
│  └─ Right: Add button
├─ Table: 4-column grid layout
│  ├─ Column 1 (1fr): Title
│  ├─ Column 2 (1fr): Condition
│  ├─ Column 3 (1fr): Created
│  └─ Column 4 (150px): Actions
└─ Modal: Centered, max-width 400px

Tablet (768px - 1024px)
├─ Page header might stack (depends on width)
├─ Table: Same 4-column layout
└─ Modal: Takes up more width (90%)

Mobile (< 768px)
├─ Page header likely stacked
├─ Table: Might need horizontal scroll or condensed view
└─ Modal: Full width (90%)


╔════════════════════════════════════════════════════════════════════════════╗
║                          Styling Details                                  ║
╚════════════════════════════════════════════════════════════════════════════╝

Color Palette:
├─ Primary: #008000 (Green) - Success, primary actions
├─ Text: #333333 (Dark Gray) - Main text
├─ Secondary: #666666 (Gray) - Subtle text
├─ Border: #DDDDDD (Light Gray) - Borders, dividers
├─ Background: #F5F5F5 (Very Light Gray) - Table header, sections
├─ Error: #DC2626 (Red) - Delete button, errors
└─ Error BG: #FEF2F2 (Light Red) - Error button background

Typography:
├─ Page Title: 2rem, font-weight: 600
├─ Section Header: 1.25rem, font-weight: 600
├─ Table Header: 0.875rem, font-weight: 600
├─ Table Content: 0.875rem, normal weight
└─ Buttons: 0.75rem, font-weight: 500

Spacing:
├─ Section margin: 1rem - 2rem
├─ Cell padding: 1rem
├─ Button padding: 0.375rem - 0.75rem
├─ Gap between buttons: 0.5rem
└─ Border radius: 0.25rem - 0.375rem

Z-index:
├─ Modal overlay: 1000
└─ Modal content: above overlay


╔════════════════════════════════════════════════════════════════════════════╗
║                          Accessibility                                    ║
╚════════════════════════════════════════════════════════════════════════════╝

✅ Semantic HTML
├─ div.role-less for structure
├─ button for interactive elements
└─ a for navigation

✅ Color Contrast
├─ Text on background: ≥ 4.5:1 ratio
├─ Button text: ≥ 4.5:1 ratio
└─ Follows WCAG AA standards

✅ Focus Management
├─ Buttons are focusable
├─ Links are keyboard navigable
└─ Delete button requires confirmation (prevents accidents)

✅ Clear Labels
├─ Edit button: "Edit"
├─ Delete button: "Delete"
├─ Modal title: "Delete Size Chart?"
└─ Column headers: Clear names

✅ Error Messages
├─ User-friendly text
├─ Toast notifications for feedback
└─ Modal confirmation for destructive actions


Estimated Component Size:
├─ Route file: 445 lines
├─ Service layer: 280+ lines
├─ Types: 70+ lines
└─ Total: ~800 lines

Performance Metrics:
├─ Initial load: < 1s
├─ Table render: < 100ms
├─ Delete action: < 500ms
└─ Toast notification: Auto-dismiss 3-4s
*/

// This is a documentation file, not executable code.
// Refer to: app/routes/app.size-charts._index.tsx for the actual implementation.
