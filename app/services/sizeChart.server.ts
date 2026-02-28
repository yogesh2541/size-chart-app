import prisma from "../db.server";
import { Prisma } from "@prisma/client";
import {
  CreateSizeChartInput,
  UpdateSizeChartInput,
  SizeChartResponse,
  ConditionType,
} from "../types/sizeChart";

/**
 * Size Chart Service - handles all database operations
 * Production-ready with proper error handling and validation
 */

/**
 * Create a new size chart
 */
export async function createSizeChart(
  input: CreateSizeChartInput
): Promise<SizeChartResponse> {
  if (!input.shop) {
    throw new Error("Shop is required");
  }
  if (!input.title || input.title.trim() === "") {
    throw new Error("Title is required");
  }
  if (!input.table || Object.keys(input.table).length === 0) {
    throw new Error("Table data is required");
  }

  // Validate conditionType and tagValue
  const conditionType: ConditionType = input.conditionType || "ALL";
  if (conditionType === "TAG" && !input.tagValue) {
    throw new Error("Tag value is required when condition type is TAG");
  }

  // Duplicate prevention:
  // - Only one "All Products" chart should exist per shop
  // - Only one chart per tag per shop
  if (conditionType === "ALL") {
    const existing = await prisma.sizeChart.findFirst({
      where: { shop: input.shop, conditionType: "ALL" },
    });
    if (existing) {
      throw new Error(
        `An "All Products" size chart already exists ("${existing.title}"). ` +
          `Delete or edit it before creating another one.`
      );
    }
  } else if (conditionType === "TAG" && input.tagValue) {
    const existing = await prisma.sizeChart.findFirst({
      where: { shop: input.shop, conditionType: "TAG", tagValue: input.tagValue.trim() },
    });
    if (existing) {
      throw new Error(
        `A size chart for the tag "${input.tagValue}" already exists ("${existing.title}"). ` +
          `Delete or edit it before creating another one.`
      );
    }
  }

  const sizeChart = await prisma.sizeChart.create({
    data: {
      shop: input.shop,
      title: input.title.trim(),
      description: input.description ? input.description.trim() : null,
      table: input.table as Prisma.InputJsonValue,
      conditionType,
      tagValue: conditionType === "TAG" ? input.tagValue : null,
    },
  });

  return formatSizeChartResponse(sizeChart);
}

/**
 * Get a single size chart by ID
 */
export async function getSizeChartById(id: string): Promise<SizeChartResponse | null> {
  const sizeChart = await prisma.sizeChart.findUnique({
    where: { id },
  });

  return sizeChart ? formatSizeChartResponse(sizeChart) : null;
}

/**
 * Get all size charts for a specific shop
 */
export async function getSizeChartsByShop(shop: string): Promise<SizeChartResponse[]> {
  const sizeCharts = await prisma.sizeChart.findMany({
    where: { shop },
    orderBy: { createdAt: "desc" },
  });

  return sizeCharts.map(formatSizeChartResponse);
}

/**
 * Get size charts by condition type for a shop
 */
export async function getSizeChartsByCondition(
  shop: string,
  conditionType: ConditionType
): Promise<SizeChartResponse[]> {
  const sizeCharts = await prisma.sizeChart.findMany({
    where: {
      shop,
      conditionType,
    },
    orderBy: { createdAt: "desc" },
  });

  return sizeCharts.map(formatSizeChartResponse);
}

/**
 * Get size chart by tag value
 * Used for applying size charts to products with specific tags
 */
export async function getSizeChartByTag(
  shop: string,
  tagValue: string
): Promise<SizeChartResponse | null> {
  const sizeChart = await prisma.sizeChart.findFirst({
    where: {
      shop,
      conditionType: "TAG",
      tagValue,
    },
  });

  return sizeChart ? formatSizeChartResponse(sizeChart) : null;
}

/**
 * Update a size chart
 */
export async function updateSizeChart(
  id: string,
  input: UpdateSizeChartInput
): Promise<SizeChartResponse> {
  // Verify chart exists
  const existing = await prisma.sizeChart.findUnique({ where: { id } });
  if (!existing) {
    throw new Error(`Size chart with ID ${id} not found`);
  }

  // Build update data
  const updateData: Record<string, unknown> = {};

  if (input.title !== undefined) {
    if (input.title.trim() === "") {
      throw new Error("Title cannot be empty");
    }
    updateData.title = input.title.trim();
  }

  if (input.description !== undefined) {
    updateData.description =
      input.description && input.description.trim()
        ? input.description.trim()
        : null;
  }

  if (input.table !== undefined) {
    if (Object.keys(input.table).length === 0) {
      throw new Error("Table data cannot be empty");
    }
    updateData.table = input.table as Prisma.InputJsonValue;
  }

  if (input.conditionType !== undefined) {
    const conditionType: ConditionType = input.conditionType;
    updateData.conditionType = conditionType;

    // Validate tag value for TAG condition type
    if (conditionType === "TAG") {
      if (!input.tagValue) {
        throw new Error("Tag value is required when condition type is TAG");
      }
      // Check for duplicate tag chart (excluding this chart)
      const dupTag = await prisma.sizeChart.findFirst({
        where: {
          shop: existing.shop,
          conditionType: "TAG",
          tagValue: input.tagValue.trim(),
          NOT: { id },
        },
      });
      if (dupTag) {
        throw new Error(
          `A size chart for the tag "${input.tagValue}" already exists ("${dupTag.title}").`
        );
      }
      updateData.tagValue = input.tagValue.trim();
    } else {
      // Switching to ALL — check if another ALL chart already exists
      const dupAll = await prisma.sizeChart.findFirst({
        where: { shop: existing.shop, conditionType: "ALL", NOT: { id } },
      });
      if (dupAll) {
        throw new Error(
          `An "All Products" size chart already exists ("${dupAll.title}"). ` +
            `Only one "All Products" chart is allowed per shop.`
        );
      }
      // Clear tag value for ALL condition type
      updateData.tagValue = null;
    }
  } else if (input.tagValue !== undefined) {
    updateData.tagValue = input.tagValue;
  }

  const sizeChart = await prisma.sizeChart.update({
    where: { id },
    data: updateData,
  });

  return formatSizeChartResponse(sizeChart);
}

/**
 * Delete a size chart
 */
export async function deleteSizeChart(id: string): Promise<void> {
  const existing = await prisma.sizeChart.findUnique({ where: { id } });
  if (!existing) {
    throw new Error(`Size chart with ID ${id} not found`);
  }

  await prisma.sizeChart.delete({
    where: { id },
  });
}

/**
 * Delete multiple size charts by their IDs (bulk delete)
 * Only deletes charts that belong to the specified shop for security
 */
export async function deleteSizeChartsByIds(ids: string[], shop: string): Promise<number> {
  if (!ids || ids.length === 0) return 0;

  const result = await prisma.sizeChart.deleteMany({
    where: {
      id: { in: ids },
      shop, // Ensures we only delete charts belonging to this shop
    },
  });

  return result.count;
}

/**
 * Delete all size charts for a shop
 * Use with caution - typically called during app uninstall
 */
export async function deleteSizeChartsByShop(shop: string): Promise<number> {
  const result = await prisma.sizeChart.deleteMany({
    where: { shop },
  });

  return result.count;
}

/**
 * Format Prisma model to response type
 * Ensures proper JSON serialization of table field
 */
function formatSizeChartResponse(sizeChart: any): SizeChartResponse {
  return {
    id: sizeChart.id,
    shop: sizeChart.shop,
    title: sizeChart.title,
    description: sizeChart.description,
    table: sizeChart.table as any,
    conditionType: sizeChart.conditionType as ConditionType,
    tagValue: sizeChart.tagValue,
    createdAt: sizeChart.createdAt,
    updatedAt: sizeChart.updatedAt,
  };
}
