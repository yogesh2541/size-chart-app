import type { LoaderFunctionArgs, HeadersFunction } from "react-router";
import { useLoaderData, useNavigate } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import { getSizeChartsByShop } from "../services/sizeChart.server";
import {
  Page,
  Layout,
  Card,
  BlockStack,
  InlineStack,
  Text,
  Button,
  Badge,
  Box,
  Divider,
  EmptyState,
  Banner,
} from "@shopify/polaris";
import type { SizeChartResponse } from "../types/sizeChart";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const shop = session?.shop || "";
  let sizeCharts: SizeChartResponse[] = [];
  try {
    sizeCharts = await getSizeChartsByShop(shop);
  } catch (e) {
    console.error("[Dashboard] Failed to load charts:", e);
  }
  return { shop, sizeCharts };
};

interface SetupStepProps {
  number: number;
  completed: boolean;
  title: string;
  description: string;
}

function SetupStep({ number, completed, title, description }: SetupStepProps) {
  return (
    <InlineStack gap="300" blockAlign="start" wrap={false}>
      <div
        style={{
          width: 28,
          height: 28,
          borderRadius: "50%",
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "13px",
          fontWeight: "bold",
          backgroundColor: completed ? "#008060" : "#f1f2f3",
          color: completed ? "#fff" : "#6d7175",
          border: completed ? "none" : "2px solid #c9cccf",
        }}
      >
        {completed ? "✓" : number}
      </div>
      <BlockStack gap="050">
        <Text as="p" fontWeight="semibold">{title}</Text>
        <Text as="p" variant="bodySm" tone="subdued">{description}</Text>
      </BlockStack>
    </InlineStack>
  );
}

export default function Index() {
  const { sizeCharts } = useLoaderData<typeof loader>();
  const navigate = useNavigate();

  const totalCharts = sizeCharts.length;
  const allProductsCharts = sizeCharts.filter((c) => c.conditionType === "ALL").length;
  const tagBasedCharts = sizeCharts.filter((c) => c.conditionType === "TAG").length;
  const recentCharts = sizeCharts.slice(0, 5);
  const hasMultipleAllCharts = allProductsCharts > 1;

  return (
    <Page title="Dashboard">
      <Layout>
        <Layout.Section>
          <BlockStack gap="500">
            {hasMultipleAllCharts && (
              <Banner title="Multiple 'All Products' charts detected" tone="warning">
                <p>
                  You have {allProductsCharts} charts set to "All Products". Only the
                  newest one shows to customers. Consider removing extras or converting
                  them to tag-based.
                </p>
              </Banner>
            )}
            {/* Stats Cards */}
            <InlineStack gap="400" wrap>
              <div style={{ flex: "1 1 160px" }}>
                <Card>
                  <BlockStack gap="100">
                    <Text as="p" variant="bodySm" tone="subdued">Total Size Charts</Text>
                    <Text as="p" variant="heading2xl">{totalCharts}</Text>
                  </BlockStack>
                </Card>
              </div>
              <div style={{ flex: "1 1 160px" }}>
                <Card>
                  <BlockStack gap="100">
                    <Text as="p" variant="bodySm" tone="subdued">All Products</Text>
                    <Text as="p" variant="heading2xl">{allProductsCharts}</Text>
                  </BlockStack>
                </Card>
              </div>
              <div style={{ flex: "1 1 160px" }}>
                <Card>
                  <BlockStack gap="100">
                    <Text as="p" variant="bodySm" tone="subdued">Tag-Based</Text>
                    <Text as="p" variant="heading2xl">{tagBasedCharts}</Text>
                  </BlockStack>
                </Card>
              </div>
            </InlineStack>

            {/* Recent Charts or Empty State */}
            {totalCharts > 0 ? (
              <Card>
                <BlockStack gap="400">
                  <InlineStack align="space-between" blockAlign="center">
                    <Text variant="headingMd" as="h2">Recent Size Charts</Text>
                    <Button variant="plain" onClick={() => navigate("/app/size-charts")}>
                      View all
                    </Button>
                  </InlineStack>
                  <Divider />
                  <BlockStack gap="300">
                    {recentCharts.map((chart) => (
                      <InlineStack key={chart.id} align="space-between" blockAlign="center" wrap={false}>
                        <BlockStack gap="050">
                          <Text as="p" fontWeight="semibold">{chart.title}</Text>
                          {chart.description && (
                            <Text as="p" variant="bodySm" tone="subdued">
                              {chart.description.length > 60
                                ? chart.description.slice(0, 60) + "..."
                                : chart.description}
                            </Text>
                          )}
                        </BlockStack>
                        <InlineStack gap="200" blockAlign="center">
                          <Badge tone={chart.conditionType === "ALL" ? "success" : "info"}>
                            {chart.conditionType === "ALL" ? "All Products" : `Tag: ${chart.tagValue}`}
                          </Badge>
                          <Button variant="plain" onClick={() => navigate(`/app/size-charts/${chart.id}`)}>
                            View
                          </Button>
                        </InlineStack>
                      </InlineStack>
                    ))}
                  </BlockStack>
                </BlockStack>
              </Card>
            ) : (
              <Card>
                <EmptyState
                  heading="Create your first size chart"
                  action={{ content: "Create Size Chart", onAction: () => navigate("/app/size-charts/new") }}
                  image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
                >
                  <p>Size charts help customers find the right fit, reducing returns and increasing satisfaction.</p>
                </EmptyState>
              </Card>
            )}
          </BlockStack>
        </Layout.Section>

        {/* Sidebar */}
        <Layout.Section variant="oneThird">
          <BlockStack gap="400">
            {/* Quick Actions */}
            <Card>
              <BlockStack gap="300">
                <Text variant="headingMd" as="h2">Quick Actions</Text>
                <Button variant="primary" fullWidth onClick={() => navigate("/app/size-charts/new")}>
                  Create Size Chart
                </Button>
                <Button variant="secondary" fullWidth onClick={() => navigate("/app/size-charts")}>
                  Manage Charts
                </Button>
              </BlockStack>
            </Card>

            {/* Setup Guide */}
            <Card>
              <BlockStack gap="400">
                <Text variant="headingMd" as="h2">Setup Guide</Text>
                <BlockStack gap="400">
                  <SetupStep
                    number={1}
                    completed={totalCharts > 0}
                    title="Create a size chart"
                    description="Build your size chart with custom measurements and assign to products."
                  />
                  <SetupStep
                    number={2}
                    completed={false}
                    title="Add block to your theme"
                    description="Theme Editor → Product page → Add block → Size Chart"
                  />
                  <SetupStep
                    number={3}
                    completed={false}
                    title="Test on your store"
                    description="Visit any product page to verify the View Size Chart button appears."
                  />
                </BlockStack>
              </BlockStack>
            </Card>

            {/* How It Works */}
            <Card>
              <BlockStack gap="300">
                <Text variant="headingMd" as="h2">How It Works</Text>
                <Box background="bg-surface-secondary" padding="200" borderRadius="200">
                  <BlockStack gap="050">
                    <Text as="p" variant="bodySm" fontWeight="semibold">All Products</Text>
                    <Text as="p" variant="bodySm" tone="subdued">
                      One size chart displays on every product page in your store.
                    </Text>
                  </BlockStack>
                </Box>
                <Box background="bg-surface-secondary" padding="200" borderRadius="200">
                  <BlockStack gap="050">
                    <Text as="p" variant="bodySm" fontWeight="semibold">Tag-Based</Text>
                    <Text as="p" variant="bodySm" tone="subdued">
                      Shows only on products with the matching tag. Takes priority over All Products.
                    </Text>
                  </BlockStack>
                </Box>
              </BlockStack>
            </Card>
          </BlockStack>
        </Layout.Section>
      </Layout>
    </Page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
