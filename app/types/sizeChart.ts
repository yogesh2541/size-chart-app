import type { SizeChart } from "@prisma/client";

/**
 * Visibility condition type for size charts
 * - "ALL": Show chart on all products
 * - "TAG": Show chart only on products with specific tag
 */
export type ConditionType = "ALL" | "TAG";

/**
 * Size chart table structure
 * Flexible JSON structure to support various table formats
 * Example:
 * {
 *   headers: ["Size", "Chest", "Length", "Sleeve"],
 *   rows: [
 *     { size: "S", chest: "36-38", length: "28", sleeve: "31.5" },
 *     { size: "M", chest: "38-40", length: "29", sleeve: "32.5" }
 *   ]
 * }
 */
export interface SizeChartTable {
  columns?: string[];
  headers?: string[];
  rows?: Record<string, string | number>[] | string[][];
  [key: string]: unknown;
}

/**
 * Size Chart database model
 */
export type ISizeChart = Omit<SizeChart, "table"> & {
  table: SizeChartTable;
};

/**
 * Input for creating a new size chart
 */
export interface CreateSizeChartInput {
  shop: string;
  title: string;
  description?: string;
  table: SizeChartTable;
  conditionType?: ConditionType;
  tagValue?: string | null;
}

/**
 * Input for updating a size chart
 */
export interface UpdateSizeChartInput {
  title?: string;
  description?: string | null;
  table?: SizeChartTable;
  conditionType?: ConditionType;
  tagValue?: string | null;
}

/**
 * Response type for size chart operations
 */
export interface SizeChartResponse {
  id: string;
  shop: string;
  title: string;
  description: string | null;
  table: SizeChartTable;
  conditionType: ConditionType;
  tagValue: string | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Validation errors for size chart operations
 */
export interface SizeChartValidationError {
  field: keyof CreateSizeChartInput | keyof UpdateSizeChartInput;
  message: string;
}
