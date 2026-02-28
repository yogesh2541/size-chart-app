import type {
  ActionFunctionArgs,
  LoaderFunctionArgs,
  MetaFunction,
} from "react-router";
import { useLoaderData, useNavigation, redirect, useRouteError, useNavigate, data as json } from "react-router";
import {
  BlockStack,
  Box,
  Text,
  Page,
} from "@shopify/polaris";
import { authenticate } from "../shopify.server";
import {
  getSizeChartById,
  updateSizeChart,
} from "../services/sizeChart.server";
import SizeChartForm from "../components/SizeChartForm";
import type { ConditionType, SizeChartTable } from "../types/sizeChart";

export const meta: MetaFunction<typeof loader> = ({ data }) => {
  return [{ title: data?.chart?.title ? `Edit: ${data.chart.title}` : "Edit Size Chart" }];
};

export const loader = async ({ request, params }: LoaderFunctionArgs) => {
  try {
    console.log("[Edit Loader] Starting - params:", params);

    // Authenticate to get session and maintain embedded app context
    const { session } = await authenticate.admin(request);

    if (!session?.shop) {
      throw new Response("Unauthorized", { status: 401 });
    }

    if (!params.id) {
      throw new Response("Chart ID is required", { status: 400 });
    }

    const chart = await getSizeChartById(params.id);
    console.log("[Edit Loader] Chart fetched:", chart?.id);

    if (!chart) {
      throw new Response("Size chart not found", { status: 404 });
    }

    // Verify chart belongs to this shop
    if (chart.shop !== session.shop) {
      throw new Response("Unauthorized", { status: 403 });
    }

    return { chart };
  } catch (error) {
    console.error("[Edit Loader] Error:", error instanceof Error ? error.message : error);
    throw error;
  }
};

export const action = async ({ request, params }: ActionFunctionArgs) => {
  console.log("[Edit Action] Started - method:", request.method);

  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, { status: 405 });
  }

  try {
    // Read formData FIRST before authenticate.admin()
    console.log("[Edit Action] About to read formData");
    const formData = await request.formData();
    const title = formData.get("title");
    const description = formData.get("description");
    const conditionType = formData.get("conditionType") as ConditionType;
    const tagValue = formData.get("tagValue");
    const tableJson = formData.get("table");

    console.log("[Edit Action] FormData parsed - title:", title);

    // THEN authenticate
    console.log("[Edit Action] About to authenticate.admin()");
    const { session } = await authenticate.admin(request);
    console.log("[Edit Action] Auth successful - shop:", session?.shop);

    if (!session?.shop) {
      console.error("[Edit Action] No shop in session");
      return json({ error: "Unauthorized", status: 401 });
    }

    if (!params.id) {
      return json({ error: "Chart ID is required" }, { status: 400 });
    }

    // Verify chart exists and belongs to this shop
    const existing = await getSizeChartById(params.id);
    if (!existing) {
      return json({ error: "Size chart not found" }, { status: 404 });
    }
    if (existing.shop !== session.shop) {
      return json({ error: "Unauthorized" }, { status: 403 });
    }

    if (!title || typeof title !== "string" || title.trim() === "") {
      return json({ error: "Title is required" }, { status: 400 });
    }

    if (!tableJson || typeof tableJson !== "string") {
      return json({ error: "Table data is required" }, { status: 400 });
    }

    let table: SizeChartTable;
    try {
      table = JSON.parse(tableJson);
    } catch {
      return json({ error: "Invalid table data" }, { status: 400 });
    }

    // Validate table has at least columns
    if (!table.columns || table.columns.length === 0) {
      return json({ error: "Table must have at least one column" }, { status: 400 });
    }

    if (!conditionType || (conditionType !== "ALL" && conditionType !== "TAG")) {
      return json({ error: "Invalid condition type" }, { status: 400 });
    }

    if (conditionType === "TAG" && (!tagValue || typeof tagValue !== "string" || !tagValue.trim())) {
      return json({ error: "Tag value is required for specific tag condition" }, { status: 400 });
    }

    console.log("[Edit Action] About to call updateSizeChart");
    await updateSizeChart(params.id, {
      title: title.trim(),
      description:
        typeof description === "string" && description.trim()
          ? description.trim()
          : null,
      table,
      conditionType,
      tagValue:
        conditionType === "TAG" && typeof tagValue === "string"
          ? tagValue.trim()
          : null,
    });

    console.log("[Edit Action] Chart updated, redirecting");
    return redirect(`/app/size-charts/${params.id}`);
  } catch (error) {
    // If it's a Response (e.g., redirect from auth), re-throw it
    if (error instanceof Response) {
      console.log("[Edit Action] Response thrown:", error.status, error.headers.get("Location"));
      throw error;
    }

    console.error("[Edit Action Error]", error instanceof Error ? error.message : error);
    return json(
      {
        error:
          error instanceof Error ? error.message : "Failed to update size chart",
      },
      { status: 500 }
    );
  }
};

/**
 * Edit Size Chart Page
 *
 * Production-ready form for editing existing size charts.
 * Features:
 * - Pre-fills form with existing chart data
 * - Validates chart ownership
 * - Updates via updateSizeChart() service
 * - Same UI as create page (60/40 layout with preview)
 * - Error boundary for chart not found
 */
export default function EditSizeChart() {
  const { chart } = useLoaderData<typeof loader>();
  const navigation = useNavigation();
  const navigate = useNavigate();

  const isSubmitting = navigation.state === "submitting";

  console.log("[EditSizeChart] Rendering - chart:", chart?.id, chart?.title);
  console.log("[EditSizeChart] chart.table:", JSON.stringify(chart?.table));

  return (
    <Page
      backAction={{ content: "Size Charts", onAction: () => navigate("/app/size-charts") }}
      title="Edit Size Chart"
    >
      <BlockStack gap="400">
        {/* Form */}
        <SizeChartForm
          initialData={{
            title: chart.title,
            description: chart.description,
            table: chart.table,
            conditionType: chart.conditionType,
            tagValue: chart.tagValue,
          }}
          isSubmitting={isSubmitting}
          submitButtonLabel="Update Chart"
        />
      </BlockStack>
    </Page>
  );
}

/**
 * Error boundary for edit route
 * Handles 404 (chart not found) and 403 (unauthorized) errors
 */
export function ErrorBoundary() {
  const error = useRouteError();
  const navigate = useNavigate();

  if (error instanceof Response) {
    if (error.status === 404) {
      return (
        <Page title="Size Chart Not Found">
          <BlockStack gap="400">
            <Text as="p" variant="bodySm" tone="subdued">
              The size chart you're looking for doesn't exist or has been deleted.
            </Text>
            <Box>
              <button
                onClick={() => navigate("/app/size-charts")}
                style={{ textDecoration: "underline", background: "none", border: "none", cursor: "pointer", padding: 0 }}
              >
                Back to Size Charts
              </button>
            </Box>
          </BlockStack>
        </Page>
      );
    }

    if (error.status === 403) {
      return (
        <Page title="Access Denied">
          <BlockStack gap="400">
            <Text as="p" variant="bodySm" tone="subdued">
              You don't have permission to edit this size chart.
            </Text>
            <Box>
              <button
                onClick={() => navigate("/app/size-charts")}
                style={{ textDecoration: "underline", background: "none", border: "none", cursor: "pointer", padding: 0 }}
              >
                Back to Size Charts
              </button>
            </Box>
          </BlockStack>
        </Page>
      );
    }
  }

  return (
    <Page title="Error">
      <BlockStack gap="400">
        <Text as="p" variant="bodySm" tone="subdued">
          An unexpected error occurred. Please try again.
        </Text>
        <Box>
          <button
            onClick={() => navigate("/app/size-charts")}
            style={{ textDecoration: "underline", background: "none", border: "none", cursor: "pointer", padding: 0 }}
          >
            Back to Size Charts
          </button>
        </Box>
      </BlockStack>
    </Page>
  );
}
