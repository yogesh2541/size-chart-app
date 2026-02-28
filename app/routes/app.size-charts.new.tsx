import { useState, useCallback } from "react";
import type {
  ActionFunctionArgs,
  LoaderFunctionArgs,
  MetaFunction,
} from "react-router";
import { useActionData, useLoaderData, useNavigation, useNavigate, redirect } from "react-router";
import { useAppBridge } from "@shopify/app-bridge-react";
import { SaveIcon } from "@shopify/polaris-icons";
import {
  BlockStack,
  Box,
  Banner,
  Text,
  Page,
} from "@shopify/polaris";
import { authenticate } from "../shopify.server";
import { createSizeChart } from "../services/sizeChart.server";
import SizeChartForm from "../components/SizeChartForm";
import TableBuilder, { type TableData } from "../components/TableBuilder";
import ConditionsSection, { type ConditionsValue } from "../components/ConditionsSection";
import type { ConditionType, SizeChartTable } from "../types/sizeChart";

export const meta: MetaFunction = () => {
  return [{ title: "Create Size Chart" }];
};

export const loader = async ({ request }: LoaderFunctionArgs) => {
  // Authenticate to maintain embedded app context
  const { session } = await authenticate.admin(request);
  return { shop: session?.shop };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  console.log("[Create Action] Started - method:", request.method);
  
  if (request.method !== "POST") {
    return { error: "Method not allowed", status: 405 };
  }

  try {
    // Read form data first before authenticating
    console.log("[Create Action] Reading formData");
    const formData = await request.formData();

    console.log("[Create Action] Authenticating");
    const { session } = await authenticate.admin(request);
    console.log("[Create Action] Auth successful - shop:", session?.shop);

    if (!session?.shop) {
      console.error("[Create Action] No shop in session");
      return { error: "Unauthorized: No shop", status: 401 };
    }

    const title = formData.get("title");
    const description = formData.get("description");
    const conditionType = formData.get("conditionType") as ConditionType;
    const tagValue = formData.get("tagValue");
    const tableJson = formData.get("table");

    console.log("[Create Action] FormData:", { title, conditionType, hasTableJson: !!tableJson });

    // Validate required fields
    if (!title || typeof title !== "string" || title.trim() === "") {
      console.error("[Create Action] Title validation failed");
      return { error: "Title is required", status: 400 };
    }

    if (!tableJson || typeof tableJson !== "string") {
      console.error("[Create Action] Table validation failed");
      return { error: "Table data is required", status: 400 };
    }

    let table: SizeChartTable;
    try {
      table = JSON.parse(tableJson);
      console.log("[Create Action] Table parsed successfully");
    } catch (e) {
      console.error("[Create Action] Table parse error:", e);
      return { error: "Invalid table data", status: 400 };
    }

    // Validate table has at least columns
    if (!table.columns || table.columns.length === 0) {
      console.error("[Create Action] No columns in table");
      return { error: "Table must have at least one column", status: 400 };
    }

    if (!conditionType || (conditionType !== "ALL" && conditionType !== "TAG")) {
      console.error("[Create Action] Invalid conditionType:", conditionType);
      return { error: "Invalid condition type", status: 400 };
    }

    if (conditionType === "TAG" && (!tagValue || typeof tagValue !== "string" || !tagValue.trim())) {
      console.error("[Create Action] Tag validation failed");
      return { error: "Tag value is required for specific tag condition", status: 400 };
    }

    console.log("[Create Action] All validations passed, calling createSizeChart");
    const sizeChart = await createSizeChart({
      shop: session.shop,
      title: title.trim(),
      description:
        typeof description === "string" && description.trim()
          ? description.trim()
          : undefined,
      table,
      conditionType,
      tagValue:
        conditionType === "TAG" && typeof tagValue === "string"
          ? tagValue.trim()
          : null,
    });

    console.log("[Create Action] Chart created successfully:", sizeChart.id);
    return redirect(`/app/size-charts/${sizeChart.id}`);
  } catch (error) {
    // If it's a Response (e.g., redirect from auth), re-throw it
    if (error instanceof Response) {
      console.log("[Create Action] Response thrown:", error.status, error.headers.get("Location"));
      throw error;
    }

    console.error("[Create Size Chart Error]", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("[Create Size Chart Error Details]", errorMessage);
    return {
      error: errorMessage || "Failed to create size chart",
      status: 500,
    };
  }
};

/**
 * Form state shape
 */
interface FormState {
  title: string;
  description: string;
  table: TableData;
  conditions: ConditionsValue;
  errors: {
    title?: string;
    table?: string;
    tagValue?: string;
  };
}

/**
 * Create Size Chart Page
 *
 * Production-ready form for creating new size charts.
 * Uses reusable SizeChartForm component.
 */
export default function CreateSizeChart() {
  const { shop } = useLoaderData<typeof loader>();
  const navigation = useNavigation();
  const actionData = useActionData<typeof action>();
  const shopify = useAppBridge();
  const navigate = useNavigate();

  const isSubmitting = navigation.state === "submitting";

  return (
    <Page
      backAction={{ content: "Size Charts", onAction: () => navigate("/app/size-charts") }}
      title="Create Size Chart"
    >
      <BlockStack gap="400">
        {actionData?.error && (
          <Banner tone="critical" title="Save failed">
            {actionData.error}
          </Banner>
        )}

        <SizeChartForm
          isSubmitting={isSubmitting}
          submitButtonLabel="Create Chart"
        />
      </BlockStack>
    </Page>
  );
}