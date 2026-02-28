/**
 * Size Chart API - Type Contracts & Examples
 * 
 * This file documents all API request/response contracts
 * for the Size Chart Dashboard and service layer
 */

import type { SizeChartResponse, ConditionType, SizeChartTable } from "./sizeChart";

// ============================================================================
// LOADER CONTRACTS
// ============================================================================

/**
 * Dashboard Loader
 * Route: GET /app/size-charts
 */

export interface DashboardLoaderRequest {
  // Handled by Remix + authenticate.admin()
  // No request body needed
}

export interface DashboardLoaderResponse {
  sizeCharts: SizeChartResponse[];
  shop: string;
  error?: string;
}

export const dashboardLoaderExample: DashboardLoaderResponse = {
  sizeCharts: [
    {
      id: "clh7x8p9k0001qz8r2b1c2d3e",
      shop: "example.myshopify.com",
      title: "Men's Clothing",
      description: "Standard men's size chart",
      table: {
        headers: ["Size", "Chest", "Length", "Sleeve"],
        rows: [
          { size: "S", chest: "34-36", length: "28", sleeve: "31.5" },
          { size: "M", chest: "38-40", length: "29", sleeve: "32.5" },
          { size: "L", chest: "40-42", length: "29.5", sleeve: "33.5" },
        ],
      },
      conditionType: "ALL",
      tagValue: null,
      createdAt: new Date("2024-02-12T08:00:00Z"),
      updatedAt: new Date("2024-02-12T08:00:00Z"),
    },
    {
      id: "clh7x8p9k0002qz8r2b1c2d3f",
      shop: "example.myshopify.com",
      title: "Shoe Sizes",
      description: null,
      table: {
        headers: ["US", "EU", "UK"],
        rows: [
          { us: "8", eu: "38", uk: "5.5" },
          { us: "9", eu: "39", uk: "6.5" },
        ],
      },
      conditionType: "TAG",
      tagValue: "footwear",
      createdAt: new Date("2024-02-11T14:30:00Z"),
      updatedAt: new Date("2024-02-11T14:30:00Z"),
    },
  ],
  shop: "example.myshopify.com",
};

// ============================================================================
// ACTION CONTRACTS - DELETE
// ============================================================================

/**
 * Delete Chart Action
 * Route: DELETE /app/size-charts
 * Method: DELETE via Remix useFetcher()
 */

export interface DeleteChartRequest {
  // FormData with Chart ID
  id: string;
}

export interface DeleteChartSuccessResponse {
  success: true;
  message: string; // e.g., "\"Men's Clothing\" deleted successfully"
}

export interface DeleteChartErrorResponse {
  error: string;
}

export type DeleteChartResponse = DeleteChartSuccessResponse | DeleteChartErrorResponse;

export const deleteChartSuccessExample: DeleteChartSuccessResponse = {
  success: true,
  message: `"Men's Clothing" deleted successfully`,
};

export const deleteChartErrorExample: DeleteChartErrorResponse = {
  error: "Chart not found or unauthorized",
};

// ============================================================================
// SERVICE LAYER CONTRACTS
// ============================================================================

/**
 * createSizeChart(input: CreateSizeChartInput): Promise<SizeChartResponse>
 */

export interface CreateSizeChartPayload {
  shop: string;
  title: string;
  description?: string;
  table: SizeChartTable;
  conditionType?: ConditionType; // Default: "ALL"
  tagValue?: string | null;
}

export const createSizeChartExample: CreateSizeChartPayload = {
  shop: "example.myshopify.com",
  title: "Men's Clothing",
  description: "Standard men's size chart",
  table: {
    headers: ["Size", "Chest", "Length", "Sleeve"],
    rows: [
      { size: "XS", chest: "34-36", length: "27.5", sleeve: "31" },
      { size: "S", chest: "36-38", length: "28", sleeve: "31.5" },
    ],
  },
  conditionType: "ALL",
};

export const createSizeChartWithTagExample: CreateSizeChartPayload = {
  shop: "example.myshopify.com",
  title: "Shoe Sizes",
  table: {
    headers: ["US", "EU"],
    rows: [
      { us: "8", eu: "38" },
      { us: "9", eu: "39" },
    ],
  },
  conditionType: "TAG",
  tagValue: "footwear",
};

/**
 * updateSizeChart(id: string, input: UpdateSizeChartInput): Promise<SizeChartResponse>
 */

export interface UpdateSizeChartPayload {
  title?: string;
  description?: string | null;
  table?: SizeChartTable;
  conditionType?: ConditionType;
  tagValue?: string | null;
}

export const updateSizeChartExample: UpdateSizeChartPayload = {
  title: "Men's Clothing - Updated",
  description: "Updated description",
  table: {
    headers: ["Size", "Chest", "Length"],
    rows: [
      { size: "S", chest: "36-38", length: "28" },
    ],
  },
};

/**
 * getSizeChartById(id: string): Promise<SizeChartResponse | null>
 */

export const getSizeChartByIdExample: SizeChartResponse = {
  id: "clh7x8p9k0001qz8r2b1c2d3e",
  shop: "example.myshopify.com",
  title: "Men's Clothing",
  description: "Standard men's size chart",
  table: {
    headers: ["Size", "Chest", "Length", "Sleeve"],
    rows: [
      { size: "XS", chest: "34-36", length: "27.5", sleeve: "31" },
    ],
  },
  conditionType: "ALL",
  tagValue: null,
  createdAt: new Date("2024-02-12T08:00:00Z"),
  updatedAt: new Date("2024-02-12T08:00:00Z"),
};

/**
 * getSizeChartsByShop(shop: string): Promise<SizeChartResponse[]>
 */

export const getSizeChartsByShopExample: SizeChartResponse[] = [
  getSizeChartByIdExample,
  {
    ...getSizeChartByIdExample,
    id: "clh7x8p9k0002qz8r2b1c2d3f",
    title: "Shoe Sizes",
    conditionType: "TAG",
    tagValue: "footwear",
  },
];

/**
 * getSizeChartsByCondition(shop: string, conditionType: ConditionType): Promise<SizeChartResponse[]>
 */

export const getSizeChartsByConditionExample: SizeChartResponse[] = [
  getSizeChartByIdExample,
];

/**
 * getSizeChartByTag(shop: string, tagValue: string): Promise<SizeChartResponse | null>
 */

export const getSizeChartByTagExample: SizeChartResponse = {
  ...getSizeChartByIdExample,
  id: "clh7x8p9k0002qz8r2b1c2d3f",
  title: "Shoe Sizes",
  conditionType: "TAG",
  tagValue: "footwear",
};

/**
 * deleteSizeChart(id: string): Promise<void>
 */

export interface DeleteSizeChartPayload {
  id: string;
}

export const deleteSizeChartExample: DeleteSizeChartPayload = {
  id: "clh7x8p9k0001qz8r2b1c2d3e",
};

/**
 * deleteSizeChartsByShop(shop: string): Promise<number>
 */

export interface DeleteSizeChartsByShopPayload {
  shop: string;
}

export const deleteSizeChartsByShopExample: DeleteSizeChartsByShopPayload = {
  shop: "example.myshopify.com",
};

export interface DeleteSizeChartsByShopResponse {
  count: number; // Number of charts deleted
}

export const deleteSizeChartsByShopResponseExample: DeleteSizeChartsByShopResponse = {
  count: 3,
};

// ============================================================================
// ERROR CODES
// ============================================================================

export const ErrorCodes = {
  // Validation Errors
  SHOP_REQUIRED: "Shop is required",
  TITLE_REQUIRED: "Title is required",
  TABLE_REQUIRED: "Table data is required",
  TAG_VALUE_REQUIRED: "Tag value is required when condition type is TAG",
  TITLE_EMPTY: "Title cannot be empty",
  TABLE_EMPTY: "Table data cannot be empty",
  INVALID_CHART_ID: "Chart ID is required",

  // Not Found
  CHART_NOT_FOUND: "Chart not found or unauthorized",

  // Unauthorized
  UNAUTHORIZED: "Unauthorized",

  // Server Errors
  DELETE_FAILED: "Failed to delete chart",
  CREATE_FAILED: "Failed to create chart",
  UPDATE_FAILED: "Failed to update chart",
  LOAD_FAILED: "Failed to load size charts",
} as const;

// ============================================================================
// HTTP STATUS CODES
// ============================================================================

export const HttpStatusCodes = {
  OK: 200,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  NOT_FOUND: 404,
  METHOD_NOT_ALLOWED: 405,
  SERVER_ERROR: 500,
} as const;

// ============================================================================
// FORM DATA STRUCTURE
// ============================================================================

/**
 * What gets submitted from the dashboard delete form
 */

export interface DeleteFormData {
  // User clicks delete → FormData created with:
  // const formData = new FormData();
  // formData.append("id", chartId);
  // deleteFetcher.submit(formData, { method: "DELETE" });
}

// ============================================================================
// TYPESCRIPT TYPES
// ============================================================================

/**
 * Condition Type - Controls chart visibility
 */
export type ConditionTypeContract = "ALL" | "TAG";
// ALL  → Display on all products
// TAG  → Display only on products with specific tag

/**
 * Table Structure - Flexible JSON format
 */
export interface SizeChartTableContract {
  headers?: string[]; // Column headers
  rows?: Record<string, string | number>[]; // Array of row objects
  [key: string]: unknown; // Allow custom structure
}

/**
 * Size Chart Response - Complete object from API
 */
export interface SizeChartResponseContract {
  id: string; // CUID
  shop: string; // Shopify shop domain
  title: string; // Display name
  description: string | null; // Optional description
  table: SizeChartTableContract; // JSON table data
  conditionType: ConditionTypeContract; // "ALL" or "TAG"
  tagValue: string | null; // Tag value or null
  createdAt: Date; // ISO timestamp
  updatedAt: Date; // ISO timestamp
}

// ============================================================================
// USAGE EXAMPLES IN COMPONENTS
// ============================================================================

/**
 * Example: Using in Loader
 * 
 * export const loader = async ({ request }: LoaderFunctionArgs) => {
 *   const { session } = await authenticate.admin(request);
 *   const sizeCharts = await getSizeChartsByShop(session.shop);
 *   return json<DashboardLoaderResponse>({
 *     sizeCharts,
 *     shop: session.shop,
 *   });
 * };
 */

/**
 * Example: Using in Component
 * 
 * const { sizeCharts } = useLoaderData<DashboardLoaderResponse>();
 * 
 * sizeCharts.forEach(chart => {
 *   console.log(chart.title);          // "Men's Clothing"
 *   console.log(chart.conditionType);  // "ALL"
 *   console.log(chart.table.headers);  // ["Size", "Chest", ...]
 * });
 */

/**
 * Example: Using in Delete
 * 
 * const formData = new FormData();
 * formData.append("id", chart.id);
 * deleteFetcher.submit(formData, { method: "DELETE" });
 * 
 * // Response:
 * if (deleteFetcher.data?.success) {
 *   // Show: "Men's Clothing" deleted successfully
 * }
 */

/**
 * Example: Using in Service Layer
 * 
 * const chart = await createSizeChart({
 *   shop: "example.myshopify.com",
 *   title: "Men's Clothing",
 *   table: { headers: [...], rows: [...] },
 *   conditionType: "ALL",
 * });
 * // Returns: SizeChartResponse
 */

// ============================================================================
// VALIDATION RULES
// ============================================================================

export const ValidationRules = {
  title: {
    required: true,
    minLength: 1,
    maxLength: 255,
    pattern: /^[a-zA-Z0-9\s\-'&()]+$/, // Alphanumeric + common chars
  },
  description: {
    required: false,
    maxLength: 1000,
  },
  tagValue: {
    required: true, // Only if conditionType === "TAG"
    minLength: 1,
    maxLength: 100,
    pattern: /^[a-z0-9\-_]+$/, // Shopify tag format
  },
  conditionType: {
    required: true,
    enum: ["ALL", "TAG"],
  },
} as const;

// ============================================================================
// DOCUMENTATION REFERENCES
// ============================================================================

/**
 * For more information, see:
 * - PRISMA_SETUP.md - Schema and database setup
 * - DASHBOARD_GUIDE.md - Dashboard implementation
 * - DASHBOARD_COMPLETE.md - Complete guide
 * - app/services/sizeChart.server.ts - Service implementation
 */
