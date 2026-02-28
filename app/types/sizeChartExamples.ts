/**
 * Example Test Data for Size Chart Dashboard
 * 
 * This file demonstrates what data will look like in the dashboard
 * after creating size charts via the form (coming next)
 */

import type { SizeChartResponse } from "../types/sizeChart";

/**
 * Example 1: All Products Chart
 */
export const mensClothingChart: SizeChartResponse = {
  id: "clh7x8p9k0001qz8r2b1c2d3e",
  shop: "example.myshopify.com",
  title: "Men's Clothing",
  description: "Standard men's size chart for shirts, pants, and jackets",
  table: {
    headers: ["Size", "Chest", "Length", "Sleeve"],
    rows: [
      { size: "XS", chest: "34-36", length: "27.5", sleeve: "31" },
      { size: "S", chest: "36-38", length: "28", sleeve: "31.5" },
      { size: "M", chest: "38-40", length: "29", sleeve: "32.5" },
      { size: "L", chest: "40-42", length: "29.5", sleeve: "33.5" },
      { size: "XL", chest: "42-44", length: "30", sleeve: "34.5" },
      { size: "XXL", chest: "44-46", length: "31", sleeve: "35" },
    ],
  },
  conditionType: "ALL",
  tagValue: null,
  createdAt: new Date("2024-02-12T08:00:00Z"),
  updatedAt: new Date("2024-02-12T08:00:00Z"),
};

/**
 * Example 2: Tag-based Chart (Shoes)
 */
export const shoesChart: SizeChartResponse = {
  id: "clh7x8p9k0002qz8r2b1c2d3f",
  shop: "example.myshopify.com",
  title: "Shoe Sizes (US)",
  description: null,
  table: {
    headers: ["US", "EU", "UK", "Length (cm)"],
    rows: [
      { us: "5", eu: "35", uk: "2.5", length: "21.6" },
      { us: "6", eu: "36", uk: "3.5", length: "22.2" },
      { us: "7", eu: "37", uk: "4.5", length: "23.5" },
      { us: "8", eu: "38", uk: "5.5", length: "24.1" },
      { us: "9", eu: "39", uk: "6.5", length: "24.8" },
      { us: "10", eu: "40", uk: "7.5", length: "25.4" },
      { us: "11", eu: "41", uk: "8.5", length: "26" },
      { us: "12", eu: "42", uk: "9.5", length: "26.7" },
    ],
  },
  conditionType: "TAG",
  tagValue: "footwear",
  createdAt: new Date("2024-02-11T14:30:00Z"),
  updatedAt: new Date("2024-02-11T14:30:00Z"),
};

/**
 * Example 3: Tag-based Chart (Women's)
 */
export const womensChart: SizeChartResponse = {
  id: "clh7x8p9k0003qz8r2b1c2d3g",
  shop: "example.myshopify.com",
  title: "Women's Clothing",
  description: "Women's apparel sizing",
  table: {
    headers: ["Size", "Bust", "Waist", "Hips", "Length"],
    rows: [
      { size: "XS", bust: "32", waist: "24-26", hips: "34-36", length: "26" },
      { size: "S", bust: "34-36", waist: "26-28", hips: "36-38", length: "26.5" },
      { size: "M", bust: "37-39", waist: "29-31", hips: "39-41", length: "27" },
      { size: "L", bust: "40-42", waist: "32-34", hips: "42-44", length: "27.5" },
      { size: "XL", bust: "43-45", waist: "35-37", hips: "45-47", length: "28" },
    ],
  },
  conditionType: "TAG",
  tagValue: "women",
  createdAt: new Date("2024-02-10T10:15:00Z"),
  updatedAt: new Date("2024-02-10T10:15:00Z"),
};

/**
 * Dashboard Display Example
 * 
 * When these charts are loaded, the dashboard will display:
 * 
 * ╔════════════════════════════════════════════════════════════════╗
 * ║                       Size Charts                              ║
 * ║              Manage size charts for your products              ║
 * ║                                                     Add Chart ║
 * ╠═══════════════════╦═════════════════════╦═══════════╦═════════╣
 * ║ Title             ║ Condition           ║ Created   ║ Actions ║
 * ╠═══════════════════╬═════════════════════╬═══════════╬═════════╣
 * ║ Men's Clothing    ║ All Products        ║ Feb 12    ║ Edit Del║
 * ║ Shoe Sizes (US)   ║ Tag: footwear       ║ Feb 11    ║ Edit Del║
 * ║ Women's Clothing  ║ Tag: women          ║ Feb 10    ║ Edit Del║
 * ╚═══════════════════╩═════════════════════╩═══════════╩═════════╝
 */

/**
 * Delete Modal Example
 * 
 * When user clicks delete:
 * 
 * ┌─────────────────────────────────┐
 * │ Delete Size Chart?              │
 * │                                 │
 * │ Are you sure you want to delete │
 * │ "Men's Clothing"? This action   │
 * │ cannot be undone.               │
 * │                                 │
 * │            [Cancel] [Delete]    │
 * └─────────────────────────────────┘
 */

/**
 * Toast Notification Example
 * 
 * After successful delete:
 * 
 * ┌──────────────────────────────────────────┐
 * │ ✓ "Men's Clothing" deleted successfully  │
 * └──────────────────────────────────────────┘
 */

/**
 * Empty State Example
 * 
 * When no charts exist:
 * 
 * ╔════════════════════════════════════════╗
 * ║                                        ║
 * ║       No size charts yet               ║
 * ║                                        ║
 * ║   Create your first size chart to      ║
 * ║   get started                          ║
 * ║                                        ║
 * ║          [Create Size Chart]           ║
 * ║                                        ║
 * ╚════════════════════════════════════════╝
 */

/**
 * Loader Data Structure
 */
export const exampleLoaderData = {
  sizeCharts: [mensClothingChart, shoesChart, womensChart],
  shop: "example.myshopify.com",
};

/**
 * Delete Action Response
 */
export const exampleDeleteSuccess = {
  success: true,
  message: `"${mensClothingChart.title}" deleted successfully`,
};

export const exampleDeleteError = {
  error: "Chart not found or unauthorized",
};

/**
 * Usage Instructions
 * 
 * 1. Dashboard loads via GET /app/size-charts
 *    - Calls loader
 *    - Fetches all charts for shop
 *    - Renders table with data
 * 
 * 2. User clicks Edit
 *    - Navigates to /app/size-charts/{id}/edit
 *    - Form pre-populated with chart data (route coming next)
 * 
 * 3. User clicks Delete
 *    - Modal appears with confirmation
 *    - User confirms
 *    - DELETE request sent to /app/size-charts
 *    - Server validates ownership
 *    - Chart deleted via service layer
 *    - Success response triggers:
 *      - Toast notification
 *      - Modal closes
 *      - List revalidates
 * 
 * 4. After all operations
 *    - Page auto-refreshes data
 *    - UI reflects changes
 *    - User sees updated state
 */
