import type { LoaderFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import { findMatchingSizeChart } from "../services/sizeChartMatcher.server";

/**
 * GET /api/size-chart
 *
 * Finds the best matching size chart for a product based on:
 * 1. Shop context
 * 2. Product tags
 * 3. Chart visibility conditions (ALL or TAG-based)
 *
 * Query Parameters:
 * - shop: string (required) - Shopify shop domain
 * - productId: string (optional) - Product ID for context
 * - tags: string (optional) - Comma-separated product tags
 *
 * Response:
 * {
 *   success: true,
 *   chart: { id, title, description, table, conditionType, tagValue, ... } | null
 * }
 *
 * Matching Logic (delegated to findMatchingSizeChart):
 * 1. If chart with conditionType="ALL" exists → return first one (highest priority)
 * 2. Parse product tags from comma-separated string
 * 3. For TAG-based charts, check if tagValue matches product tags (case-insensitive)
 * 4. Return first matching TAG chart
 * 5. If none match → return null
 */
export const loader = async ({ request }: LoaderFunctionArgs) => {
  console.log("[Size Chart API] Request received:", request.url);

  // Only allow GET requests
  if (request.method !== "GET") {
    return Response.json(
      { success: false, error: "Method not allowed" },
      { status: 405, headers: { "Access-Control-Allow-Origin": "*" } }
    );
  }

  try {
    // Verify this request is coming from a legitimate Shopify app proxy.
    // This validates the HMAC signature Shopify adds to all proxied requests.
    const { session } = await authenticate.public.appProxy(request);

    // The shop is provided by the authenticated session — no need to trust query params.
    const shop = session?.shop;
    if (!shop) {
      return Response.json(
        { success: false, error: "Unauthorized" },
        { status: 401, headers: { "Access-Control-Allow-Origin": "*" } }
      );
    }

    const url = new URL(request.url);
    const tagsParam = url.searchParams.get("tags");

    console.log("[Size Chart API] shop:", shop, "tags:", tagsParam);

    // Parse product tags from comma-separated string
    const productTags = tagsParam
      ? tagsParam
          .split(",")
          .map((tag) => tag.trim())
          .filter((tag) => tag.length > 0)
      : [];

    // Find matching size chart using matcher service
    const chart = await findMatchingSizeChart({ shop, productTags });

    console.log("[Size Chart API] Found chart:", chart?.id || "none");

    return Response.json(
      { success: true, chart },
      { headers: { "Access-Control-Allow-Origin": "*" } }
    );
  } catch (error) {
    // Re-throw Response objects (e.g. auth redirects from Shopify)
    if (error instanceof Response) throw error;

    console.error("[Size Chart API Error]", error);
    return Response.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500, headers: { "Access-Control-Allow-Origin": "*" } }
    );
  }
};
