import type {
  LoaderFunctionArgs,
  MetaFunction,
  ActionFunctionArgs,
} from "react-router";
import {
  useLoaderData,
  useRouteError,
  redirect,
  useNavigation,
  useNavigate,
  useSubmit,
} from "react-router";
import {
  BlockStack,
  Box,
  Text,
  Card,
  InlineStack,
  Button,
  Page,
  Badge,
} from "@shopify/polaris";
import { EditIcon, DeleteIcon } from "@shopify/polaris-icons";
import { authenticate } from "../shopify.server";
import {
  getSizeChartById,
  deleteSizeChart,
} from "../services/sizeChart.server";
import { useAppBridge } from "@shopify/app-bridge-react";

export const meta: MetaFunction<typeof loader> = ({ data }) => {
  return [{ title: data?.chart?.title || "View Size Chart" }];
};

export const loader = async ({ request, params }: LoaderFunctionArgs) => {
  console.log("[View Loader] Starting - params:", params);

  // Authenticate to get session and maintain embedded app context
  const { session } = await authenticate.admin(request);

  if (!session?.shop) {
    throw new Response("Unauthorized", { status: 401 });
  }

  if (!params.id) {
    console.error("[View Loader] No chart ID provided");
    throw new Response("Chart ID is required", { status: 400 });
  }

  const chart = await getSizeChartById(params.id);
  console.log("[View Loader] Chart fetched:", chart?.id);

  if (!chart) {
    console.error("[View Loader] Chart not found");
    throw new Response("Size chart not found", { status: 404 });
  }

  // Verify chart belongs to this shop
  if (chart.shop !== session.shop) {
    throw new Response("Unauthorized", { status: 403 });
  }

  return { chart };
};

export const action = async ({ request, params }: ActionFunctionArgs) => {
  // Read formData FIRST before authenticate.admin()
  const formData = await request.formData();

  // THEN authenticate
  const { session } = await authenticate.admin(request);

  if (!session?.shop) {
    return { error: "Unauthorized", status: 401 };
  }

  if (!params.id) {
    return { error: "Chart ID is required", status: 400 };
  }

  if (request.method !== "DELETE" && request.method !== "POST") {
    return { error: "Method not allowed", status: 405 };
  }

  try {
    // Verify chart exists and belongs to this shop
    const existing = await getSizeChartById(params.id);
    if (!existing) {
      return { error: "Size chart not found", status: 404 };
    }

    if (existing.shop !== session.shop) {
      return { error: "Unauthorized", status: 403 };
    }

    // DELETE action
    if (request.method === "DELETE" || request.method === "POST") {
      const action = formData.get("action");

      if (action === "delete") {
        await deleteSizeChart(params.id);
        return redirect("/app/size-charts");
      }
    }

    return { error: "Invalid action", status: 400 };
  } catch (error) {
    // If it's a Response (e.g., redirect from auth), re-throw it
    if (error instanceof Response) {
      console.log("[View Action] Response thrown:", error.status, error.headers.get("Location"));
      throw error;
    }

    console.error("[View Size Chart Action Error]", error);
    return {
      error:
        error instanceof Error ? error.message : "Failed to process request",
      status: 500,
    };
  }
};

/**
 * View Size Chart Page (Read-only Detail View)
 *
 * Displays:
 * - Chart title and description
 * - Table preview
 * - Visibility conditions
 * - Action buttons (Edit, Delete, Back)
 */
export default function ViewSizeChart() {
  const { chart } = useLoaderData<typeof loader>();
  const navigation = useNavigation();
  const navigate = useNavigate();
  const submit = useSubmit();
  const shopify = useAppBridge();

  const isDeleting = navigation.state === "submitting";

  const handleDelete = () => {
    if (!confirm("Are you sure you want to delete this size chart?")) {
      return;
    }

    // Use React Router's submit hook to ensure session token header is included
    const formData = new FormData();
    formData.append("action", "delete");
    submit(formData, { method: "POST" });
  };

  return (
    <Page
      backAction={{ content: "Size Charts", url: "/app/size-charts" }}
      title={chart.title}
      primaryAction={{
        content: "Edit",
        icon: EditIcon,
        onAction: () => navigate(`/app/size-charts/${chart.id}/edit`),
      }}
      secondaryActions={[
        {
          content: isDeleting ? "Deleting..." : "Delete",
          icon: DeleteIcon,
          destructive: true,
          loading: isDeleting,
          disabled: isDeleting,
          onAction: handleDelete,
        },
      ]}
    >
      <BlockStack gap="400">
        {chart.description && (
          <Text as="p" variant="bodySm" tone="subdued">
            {chart.description}
          </Text>
        )}

        {/* Chart Details */}
        <Card>
          <BlockStack gap="400">
            {/* Table Preview */}
            {chart.table && chart.table.columns && chart.table.rows && (
              <BlockStack gap="200">
                <Text variant="headingMd" as="h2">
                  Table Preview
                </Text>
                <Box borderRadius="200">
                  <div style={{ overflowX: "auto" }}>
                    <table
                      style={{
                        width: "100%",
                        borderCollapse: "collapse",
                        fontSize: "14px",
                      }}
                    >
                      <thead>
                        <tr>
                          {chart.table.columns.map((col, idx) => (
                            <th
                              key={idx}
                              style={{
                                border: "1px solid #e5e7eb",
                                padding: "12px",
                                textAlign: "left",
                                backgroundColor: "#f9fafb",
                                fontWeight: "600",
                              }}
                            >
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {(chart.table.rows as Array<Record<string, string | number>>).map((row, rowIdx) => (
                          <tr key={rowIdx}>
                            {(chart.table.columns as string[]).map((col, colIdx) => (
                              <td
                                key={colIdx}
                                style={{
                                  border: "1px solid #e5e7eb",
                                  padding: "12px",
                                }}
                              >
                                {String(row[col] ?? "")}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Box>
              </BlockStack>
            )}

            {/* Visibility Conditions */}
            <BlockStack gap="200">
              <Text variant="headingMd" as="h2">
                Visibility
              </Text>
              <Box
                borderRadius="200"
                padding="300"
                background="bg-surface-secondary"
              >
                <InlineStack gap="200" blockAlign="center">
                  <Badge tone={chart.conditionType === "ALL" ? "success" : "info"}>
                    {chart.conditionType === "ALL" ? "All Products" : "Tag-Based"}
                  </Badge>
                  <Text as="p" variant="bodySm">
                    {chart.conditionType === "ALL"
                      ? "Shown on all products in your store"
                      : `Shown on products with tag: "${chart.tagValue}"`}
                  </Text>
                </InlineStack>
              </Box>
            </BlockStack>

            {/* Metadata */}
            <BlockStack gap="200">
              <Text as="p" variant="bodySm" tone="subdued">
                Created:{" "}
                {new Date(chart.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </Text>
              {chart.updatedAt !== chart.createdAt && (
                <Text as="p" variant="bodySm" tone="subdued">
                  Last Updated:{" "}
                  {new Date(chart.updatedAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </Text>
              )}
            </BlockStack>
          </BlockStack>
        </Card>
      </BlockStack>
    </Page>
  );
}

/**
 * Error boundary for view route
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
              <Button variant="primary" onClick={() => navigate("/app/size-charts")}>
                Back to Size Charts
              </Button>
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
              You don't have permission to view this size chart.
            </Text>
            <Box>
              <Button variant="primary" onClick={() => navigate("/app/size-charts")}>
                Back to Size Charts
              </Button>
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
          <Button variant="primary" onClick={() => navigate("/app/size-charts")}>
            Back to Size Charts
          </Button>
        </Box>
      </BlockStack>
    </Page>
  );
}
