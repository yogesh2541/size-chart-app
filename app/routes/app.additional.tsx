import {
  Page,
  Layout,
  Card,
  Text,
  BlockStack,
  InlineStack,
  Badge,
  Divider,
  Box,
  List,
  CalloutCard,
} from "@shopify/polaris";
import type { MetaFunction } from "react-router";

export const meta: MetaFunction = () => [{ title: "Help & Documentation" }];

export default function HelpPage() {
  return (
    <Page
      title="Help & Documentation"
      subtitle="Learn how to set up and use the Size Chart app"
    >
      <Layout>
        {/* Quick Start */}
        <Layout.Section>
          <CalloutCard
            title="Quick Setup Guide"
            illustration="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
            primaryAction={{
              content: "Create your first size chart",
              url: "/app/size-charts/new",
            }}
          >
            <p>
              Get up and running in 3 simple steps: create a size chart, install
              the block on your theme, and assign it to products.
            </p>
          </CalloutCard>
        </Layout.Section>

        {/* Steps */}
        <Layout.Section>
          <BlockStack gap="400">
            <Text as="h2" variant="headingMd">
              Setup Steps
            </Text>

            {/* Step 1 */}
            <Card>
              <BlockStack gap="300">
                <InlineStack gap="300" align="start" blockAlign="center">
                  <Text as="h3" variant="headingSm">
                    Step 1 — Create a Size Chart
                  </Text>
                </InlineStack>
                <Text as="p" variant="bodyMd" tone="subdued">
                  Go to <strong>Size Charts → Create Size Chart</strong>. Give it a
                  title, add measurements to the table, and choose a condition:
                </Text>
                <List>
                  <List.Item>
                    <InlineStack gap="200" blockAlign="center">
                      <Badge tone="success">All Products</Badge>
                      <Text as="span" variant="bodyMd">
                        — shows for every product in your store
                      </Text>
                    </InlineStack>
                  </List.Item>
                  <List.Item>
                    <InlineStack gap="200" blockAlign="center">
                      <Badge tone="info">Tag-Based</Badge>
                      <Text as="span" variant="bodyMd">
                        — shows only for products with a specific tag (e.g. clothing)
                      </Text>
                    </InlineStack>
                  </List.Item>
                </List>
              </BlockStack>
            </Card>

            {/* Step 2 */}
            <Card>
              <BlockStack gap="300">
                <Text as="h3" variant="headingSm">
                  Step 2 — Add the Block to Your Theme
                </Text>
                <Text as="p" variant="bodyMd" tone="subdued">
                  Open the Shopify Theme Editor and add the Size Chart block to your product pages:
                </Text>
                <List type="number">
                  <List.Item>Go to Online Store → Themes → Customize</List.Item>
                  <List.Item>Navigate to a Product page template</List.Item>
                  <List.Item>Click Add block → Apps → Size Chart</List.Item>
                  <List.Item>Place the block near the Add to Cart button</List.Item>
                  <List.Item>Save your theme</List.Item>
                </List>
                <Text as="p" variant="bodySm" tone="subdued">
                  You can customize the button text and colors directly in the Theme Editor
                  block settings panel.
                </Text>
              </BlockStack>
            </Card>

            {/* Step 3 */}
            <Card>
              <BlockStack gap="300">
                <Text as="h3" variant="headingSm">
                  Step 3 — Tag Your Products (Tag-Based Charts)
                </Text>
                <Text as="p" variant="bodyMd" tone="subdued">
                  For Tag-Based size charts, add the matching tag to your products:
                </Text>
                <List type="number">
                  <List.Item>Go to Products in your Shopify admin</List.Item>
                  <List.Item>Open a product and scroll to the Tags section</List.Item>
                  <List.Item>
                    Add the same tag you set in your size chart (e.g. clothing)
                  </List.Item>
                  <List.Item>
                    Save the product — the correct chart will now appear for it
                  </List.Item>
                </List>
              </BlockStack>
            </Card>
          </BlockStack>
        </Layout.Section>

        {/* FAQ + Tips side by side */}
        <Layout.Section>
          <Card>
            <BlockStack gap="400">
              <Text as="h2" variant="headingMd">
                Frequently Asked Questions
              </Text>
              <Divider />

              <BlockStack gap="200">
                <Text as="h3" variant="headingSm">
                  Can I have multiple size charts?
                </Text>
                <Text as="p" variant="bodyMd" tone="subdued">
                  Yes. You can create as many Tag-Based size charts as you need. Only one
                  "All Products" chart is recommended since it applies globally.
                </Text>
              </BlockStack>
              <Divider />

              <BlockStack gap="200">
                <Text as="h3" variant="headingSm">
                  Which chart is shown if a product matches multiple conditions?
                </Text>
                <Text as="p" variant="bodyMd" tone="subdued">
                  Tag-Based charts always take priority. If a product has a tag that matches a
                  size chart, that chart is shown. If no tag matches, the All Products chart is
                  used as a fallback.
                </Text>
              </BlockStack>
              <Divider />

              <BlockStack gap="200">
                <Text as="h3" variant="headingSm">
                  How do I change the button text or colors?
                </Text>
                <Text as="p" variant="bodyMd" tone="subdued">
                  In the Theme Editor, click the Size Chart block. You can change the button
                  label, background color, and text color directly in the block settings.
                </Text>
              </BlockStack>
              <Divider />

              <BlockStack gap="200">
                <Text as="h3" variant="headingSm">
                  The button is not showing on my store. What do I do?
                </Text>
                <Text as="p" variant="bodyMd" tone="subdued">
                  Make sure you have completed Step 2 (added the block in the Theme Editor) and
                  that at least one active size chart exists. The button only shows if a
                  matching chart is found for that product.
                </Text>
              </BlockStack>
            </BlockStack>
          </Card>
        </Layout.Section>

        <Layout.Section variant="oneThird">
          <Card>
            <BlockStack gap="300">
              <Text as="h2" variant="headingMd">
                Tips
              </Text>
              <Divider />
              <BlockStack gap="200">
                <Text as="span" variant="bodyMd">
                  ✓ Use consistent units (cm or inches) across all charts
                </Text>
                <Text as="span" variant="bodyMd">
                  ✓ Keep chart titles descriptive (e.g. "Women's Tops Size Chart")
                </Text>
                <Text as="span" variant="bodyMd">
                  ✓ Use lowercase tags (e.g. clothing) for consistency
                </Text>
                <Text as="span" variant="bodyMd">
                  ✓ Add a description to help shoppers understand the sizing
                </Text>
              </BlockStack>
            </BlockStack>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
