import { getSizeChartsByShop } from "./sizeChart.server";
import type { SizeChartResponse } from "../types/sizeChart";

/**
 * Parameters for finding matching size chart
 */
export interface FindMatchingSizeChartParams {
  shop: string;
  productTags: string[];
}

/**
 * Size Chart Matcher Service
 *
 * Finds the best matching size chart for a product based on:
 * 1. Shop context
 * 2. Product tags
 * 3. Chart visibility conditions (ALL or TAG-based)
 *
 * Matching Logic:
 * 1. If chart has conditionType="ALL" → return immediately (highest priority)
 * 2. If chart has conditionType="TAG" AND tagValue matches product tags → return
 * 3. If no match → return null
 *
 * Tag Matching:
 * - Case-insensitive
 * - Whitespace trimmed
 * - Empty tags ignored
 * - Charts ordered by createdAt DESC (newer charts take priority)
 */
export async function findMatchingSizeChart(
  params: FindMatchingSizeChartParams
): Promise<SizeChartResponse | null> {
  const { shop, productTags } = params;

  console.log("\n---- SIZE CHART MATCHER DEBUG ----");
  console.log("Incoming shop:", shop);
  console.log("Incoming productTags:", productTags);

  // Validate inputs
  if (!shop || typeof shop !== "string" || shop.trim() === "") {
    console.warn("[findMatchingSizeChart] Invalid shop parameter", { shop });
    console.log("Result: Invalid shop parameter");
    console.log("---- END DEBUG ----\n");
    return null;
  }

  // Normalize product tags: lowercase, trim, remove empty
  const normalizedProductTags = productTags
    .filter((tag) => typeof tag === "string" && tag.trim().length > 0)
    .map((tag) => tag.trim().toLowerCase());

  console.log("Normalized productTags:", normalizedProductTags);

  try {
    // Fetch all size charts for the shop (ordered by createdAt DESC)
    const charts = await getSizeChartsByShop(shop);

    console.log("Charts from DB:", charts.length > 0 ? `${charts.length} charts found` : "No charts found");
    if (charts && charts.length > 0) {
      charts.forEach((chart, idx) => {
        console.log(
          `  [${idx}] id=${chart.id}, title="${chart.title}", conditionType=${chart.conditionType}, tagValue=${chart.tagValue}`
        );
      });
    }

    if (!charts || charts.length === 0) {
      console.log("Result: No charts found for shop");
      console.log("---- END DEBUG ----\n");
      return null;
    }

    // Strategy 1: Find first chart with conditionType="ALL" (highest priority)
    // These charts apply to all products regardless of tags
    console.log("\nStrategy 1: Looking for conditionType='ALL' charts...");
    const allChart = charts.find((chart) => chart.conditionType === "ALL");
    if (allChart) {
      console.log(`Matched ALL condition: chart id=${allChart.id}, title="${allChart.title}"`);
      console.log("Result: Chart found (ALL condition)");
      console.log("---- END DEBUG ----\n");
      return allChart;
    }
    console.log("No ALL condition charts found, moving to TAG matching...");

    // Strategy 2: Find first TAG-based chart where tagValue matches product tags
    // Charts are already ordered by createdAt DESC, so first match wins
    console.log("\nStrategy 2: Looking for conditionType='TAG' charts...");
    const tagCharts = charts.filter((chart) => chart.conditionType === "TAG");
    console.log(`Found ${tagCharts.length} TAG-type charts`);

    for (const chart of tagCharts) {
      console.log(`\nChecking chart: id=${chart.id}, title="${chart.title}", tagValue="${chart.tagValue}"`);

      // Validate chart has a tagValue
      if (!chart.tagValue || typeof chart.tagValue !== "string") {
        console.log("  → Skipped: tagValue is empty or invalid");
        continue;
      }

      // Normalize chart's tagValue: lowercase, trim
      const normalizedChartTag = chart.tagValue.trim().toLowerCase();
      console.log(`  → Normalized chart tag: "${normalizedChartTag}"`);
      console.log(`  → Checking if "${normalizedChartTag}" exists in [${normalizedProductTags.join(", ")}]`);

      // Check if normalized chart tag exists in product's normalized tags
      if (normalizedProductTags.includes(normalizedChartTag)) {
        console.log(`  ✓ Matched TAG condition: "${normalizedChartTag}" found in product tags`);
        console.log("Result: Chart found (TAG condition match)");
        console.log("---- END DEBUG ----\n");
        return chart;
      }

      console.log(`  ✗ No match: "${normalizedChartTag}" not in product tags`);
    }

    // No matching chart found
    console.log("\nResult: No matching chart found");
    console.log("---- END DEBUG ----\n");
    return null;
  } catch (error) {
    console.error("[findMatchingSizeChart] Error finding matching chart", {
      shop,
      productTagsCount: productTags.length,
      error:
        error instanceof Error ? error.message : "Unknown error",
    });
    console.log("Result: Error occurred during matching");
    console.log("---- END DEBUG ----\n");
    return null;
  }
}

/**
 * Find multiple matching size charts (returns all matching charts, not just first)
 * Useful for admin displays showing all applicable charts
 */
export async function findAllMatchingSizeCharts(
  params: FindMatchingSizeChartParams
): Promise<SizeChartResponse[]> {
  const { shop, productTags } = params;

  // Validate inputs
  if (!shop || typeof shop !== "string" || shop.trim() === "") {
    console.warn("[findAllMatchingSizeCharts] Invalid shop parameter", { shop });
    return [];
  }

  // Normalize product tags
  const normalizedProductTags = productTags
    .filter((tag) => typeof tag === "string" && tag.trim().length > 0)
    .map((tag) => tag.trim().toLowerCase());

  try {
    // Fetch all size charts for the shop
    const charts = await getSizeChartsByShop(shop);

    if (!charts || charts.length === 0) {
      return [];
    }

    // Return all matching charts:
    // 1. All "ALL" type charts (apply to all products)
    // 2. All "TAG" type charts where tagValue matches product tags
    const matchingCharts = charts.filter((chart) => {
      if (chart.conditionType === "ALL") {
        return true;
      }

      if (
        chart.conditionType === "TAG" &&
        chart.tagValue &&
        typeof chart.tagValue === "string"
      ) {
        const normalizedChartTag = chart.tagValue.trim().toLowerCase();
        return normalizedProductTags.includes(normalizedChartTag);
      }

      return false;
    });

    return matchingCharts;
  } catch (error) {
    console.error("[findAllMatchingSizeCharts] Error finding matching charts", {
      shop,
      productTagsCount: productTags.length,
      error:
        error instanceof Error ? error.message : "Unknown error",
    });
    return [];
  }
}
