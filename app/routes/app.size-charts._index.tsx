import { useState, useCallback, useEffect } from "react";
import type {
  ActionFunctionArgs,
  LoaderFunctionArgs,
  MetaFunction,
} from "react-router";
import {
  useLoaderData,
  useFetcher,
  useRevalidator,
  useNavigate,
} from "react-router";
import { useAppBridge } from "@shopify/app-bridge-react";
import {
  Page,
  Layout,
  Card,
  IndexTable,
  useIndexResourceState,
  Badge,
  Button,
  Text,
  InlineStack,
  EmptyState,
  Modal,
} from "@shopify/polaris";
import { EditIcon, DeleteIcon } from "@shopify/polaris-icons";
import { authenticate } from "../shopify.server";
import {
  getSizeChartsByShop,
  deleteSizeChart,
  deleteSizeChartsByIds,
} from "../services/sizeChart.server";
import type { SizeChartResponse } from "../types/sizeChart";

export const meta: MetaFunction = () => {
  return [{ title: "Size Charts" }];
};

export const loader = async ({ request }: LoaderFunctionArgs) => {
  // Authenticate and get shop from session
  const { session } = await authenticate.admin(request);
  
  if (!session?.shop) {
    return { sizeCharts: [], shop: null, error: "Unauthorized" };
  }

  try {
    const sizeCharts = await getSizeChartsByShop(session.shop);
    return { sizeCharts, shop: session.shop };
  } catch (error) {
    console.error("[Size Charts List Loader Error]", error);
    return { sizeCharts: [], shop: session.shop, error: "Failed to load size charts" };
  }
};

export const action = async ({ request }: ActionFunctionArgs) => {
  // Read formData before authenticate (which may consume the body)
  const formData = await request.formData();
  const { session } = await authenticate.admin(request);

  if (!session?.shop) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (request.method !== "DELETE") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  try {
    const intent = formData.get("intent");

    // Bulk delete: ids[]=id1&ids[]=id2...
    if (intent === "bulkDelete") {
      const ids = formData.getAll("ids[]").filter((v) => typeof v === "string") as string[];
      if (ids.length === 0) {
        return Response.json({ error: "No IDs provided" }, { status: 400 });
      }
      const deleted = await deleteSizeChartsByIds(ids, session.shop);
      return Response.json({
        success: true,
        message: `${deleted} size chart${deleted !== 1 ? "s" : ""} deleted`,
      });
    }

    // Single delete
    const chartId = formData.get("id");
    if (!chartId || typeof chartId !== "string") {
      return Response.json({ error: "Chart ID is required" }, { status: 400 });
    }

    // Verify chart belongs to this shop
    const { getSizeChartById } = await import("../services/sizeChart.server");
    const chart = await getSizeChartById(chartId);

    if (!chart || chart.shop !== session.shop) {
      return Response.json(
        { error: "Chart not found or unauthorized" },
        { status: 404 }
      );
    }

    await deleteSizeChart(chartId);

    return Response.json({
      success: true,
      message: `"${chart.title}" deleted successfully`,
    });
  } catch (error) {
    if (error instanceof Response) {
      console.log("[List Action] Response thrown:", error.status, error.headers.get("Location"));
      throw error;
    }

    console.error("[Size Chart Delete Error]", error);
    return Response.json(
      {
        error: error instanceof Error ? error.message : "Failed to delete chart",
      },
      { status: 500 }
    );
  }
};

interface LoaderData {
  sizeCharts: SizeChartResponse[];
  shop: string;
  error?: string;
}

function formatDate(date: Date): string {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function SizeChartsIndex() {
  const loaderData = useLoaderData<LoaderData>();
  const revalidator = useRevalidator();
  const deleteFetcher = useFetcher();
  const shopify = useAppBridge();
  const navigate = useNavigate();

  const sizeCharts = loaderData.sizeCharts || [];

  const { selectedResources, allResourcesSelected, handleSelectionChange, clearSelection } =
    useIndexResourceState(sizeCharts as unknown as { [key: string]: unknown }[]);

  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    chartId: string | null;
    chartTitle: string | null;
    isBulk: boolean;
  }>({ isOpen: false, chartId: null, chartTitle: null, isBulk: false });

  // Handle delete success / error via fetcher state
  useEffect(() => {
    if (deleteFetcher.state === "idle" && deleteFetcher.data) {
      if (deleteFetcher.data.success) {
        shopify.toast.show(deleteFetcher.data.message || "Size chart deleted");
        setDeleteModal({ isOpen: false, chartId: null, chartTitle: null, isBulk: false });
        clearSelection();
        revalidator.revalidate();
      } else if (deleteFetcher.data.error) {
        shopify.toast.show(deleteFetcher.data.error, { isError: true });
      }
    }
  }, [deleteFetcher.state, deleteFetcher.data, shopify, revalidator, clearSelection]);

  const handleDeleteClick = useCallback((chartId: string, title: string) => {
    setDeleteModal({ isOpen: true, chartId, chartTitle: title, isBulk: false });
  }, []);

  const handleBulkDeleteClick = useCallback(() => {
    setDeleteModal({ isOpen: true, chartId: null, chartTitle: null, isBulk: true });
  }, []);

  const handleDeleteConfirm = useCallback(() => {
    if (deleteModal.isBulk) {
      const fd = new FormData();
      fd.append("intent", "bulkDelete");
      selectedResources.forEach((id) => fd.append("ids[]", id));
      deleteFetcher.submit(fd, { method: "DELETE" });
    } else if (deleteModal.chartId) {
      const fd = new FormData();
      fd.append("id", deleteModal.chartId);
      deleteFetcher.submit(fd, { method: "DELETE" });
    }
  }, [deleteModal, selectedResources, deleteFetcher]);

  const handleDeleteCancel = useCallback(() => {
    setDeleteModal({ isOpen: false, chartId: null, chartTitle: null, isBulk: false });
  }, []);

  const isDeleting = deleteFetcher.state === "submitting";

  const rowMarkup = sizeCharts.map((chart: SizeChartResponse, index: number) => (
    <IndexTable.Row
      id={chart.id}
      key={chart.id}
      selected={selectedResources.includes(chart.id)}
      position={index}
    >
      <IndexTable.Cell>
        <Button variant="plain" onClick={() => navigate("/app/size-charts/" + chart.id)}>
          {chart.title}
        </Button>
      </IndexTable.Cell>
      <IndexTable.Cell>
        {chart.description ? (
          <Text as="span" variant="bodySm" tone="subdued">
            {chart.description.length > 60
              ? chart.description.slice(0, 60) + "..."
              : chart.description}
          </Text>
        ) : (
          <Text as="span" variant="bodySm" tone="subdued">
            —
          </Text>
        )}
      </IndexTable.Cell>
      <IndexTable.Cell>
        <Badge tone={chart.conditionType === "ALL" ? "success" : "info"}>
          {chart.conditionType === "ALL" ? "All Products" : `Tag: ${chart.tagValue}`}
        </Badge>
      </IndexTable.Cell>
      <IndexTable.Cell>
        <Text as="span" variant="bodySm" tone="subdued">
          {formatDate(chart.createdAt)}
        </Text>
      </IndexTable.Cell>
      <IndexTable.Cell>
        <InlineStack gap="100">
          <Button
            variant="tertiary"
            icon={EditIcon}
            onClick={() => navigate(`/app/size-charts/${chart.id}/edit`)}
            accessibilityLabel={`Edit ${chart.title}`}
          />
          <Button
            variant="tertiary"
            icon={DeleteIcon}
            tone="critical"
            onClick={() => handleDeleteClick(chart.id, chart.title)}
            disabled={isDeleting}
            accessibilityLabel={`Delete ${chart.title}`}
          />
        </InlineStack>
      </IndexTable.Cell>
    </IndexTable.Row>
  ));

  return (
    <Page
      title="Size Charts"
      primaryAction={{
        content: "Create Size Chart",
        onAction: () => navigate("/app/size-charts/new"),
      }}
    >
      <Layout>
        <Layout.Section>
          <Card padding="0">
            {sizeCharts.length === 0 ? (
              <EmptyState
                heading="No size charts yet"
                action={{
                  content: "Create Size Chart",
                  onAction: () => navigate("/app/size-charts/new"),
                }}
                image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
              >
                <p>
                  Create size charts and assign them to products using tags, or apply one to
                  all products in your store.
                </p>
              </EmptyState>
            ) : (
              <IndexTable
                resourceName={{ singular: "size chart", plural: "size charts" }}
                itemCount={sizeCharts.length}
                selectedItemsCount={allResourcesSelected ? "All" : selectedResources.length}
                onSelectionChange={handleSelectionChange}
                headings={[
                  { title: "Title" },
                  { title: "Description" },
                  { title: "Condition" },
                  { title: "Created" },
                  { title: "Actions" },
                ]}
                bulkActions={[
                  {
                    content: "Delete selected",
                    onAction: handleBulkDeleteClick,
                  },
                ]}
              >
                {rowMarkup}
              </IndexTable>
            )}
          </Card>
        </Layout.Section>
      </Layout>

      {/* Delete Confirmation Modal */}
      <Modal
        open={deleteModal.isOpen}
        onClose={handleDeleteCancel}
        title={deleteModal.isBulk ? "Delete Selected Charts?" : "Delete Size Chart?"}
        primaryAction={{
          content: "Delete",
          destructive: true,
          loading: isDeleting,
          onAction: handleDeleteConfirm,
        }}
        secondaryActions={[{ content: "Cancel", onAction: handleDeleteCancel }]}
      >
        <Modal.Section>
          {deleteModal.isBulk ? (
            <Text as="p">
              Are you sure you want to delete {selectedResources.length} selected size chart
              {selectedResources.length !== 1 ? "s" : ""}? This action cannot be undone.
            </Text>
          ) : (
            <Text as="p">
              Are you sure you want to delete{" "}
              <strong>&ldquo;{deleteModal.chartTitle}&rdquo;</strong>? This action cannot be
              undone.
            </Text>
          )}
        </Modal.Section>
      </Modal>
    </Page>
  );
}
