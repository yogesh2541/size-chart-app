import { useState, useCallback } from "react";
import { useSubmit, useNavigate } from "react-router";
import type { ConditionType, SizeChartTable } from "../types/sizeChart";
import {
  Card,
  BlockStack,
  InlineStack,
  TextField,
  Button,
  Box,
  Text,
  FormLayout,
} from "@shopify/polaris";
import { SaveIcon } from "@shopify/polaris-icons";
import TableBuilder, { type TableData } from "./TableBuilder";
import ConditionsSection, { type ConditionsValue } from "./ConditionsSection";

/**
 * Form state shape
 */
export interface SizeChartFormState {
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
 * Props for SizeChartForm component
 */
export interface SizeChartFormProps {
  initialData?: {
    title: string;
    description: string | null;
    table: SizeChartTable;
    conditionType: ConditionType;
    tagValue: string | null;
  };
  isSubmitting: boolean;
  submitButtonLabel?: string;
}

/**
 * Reusable Size Chart Form Component
 *
 * Used for both creating and editing size charts.
 * Features:
 * - Title and description inputs
 * - Table builder with columns and rows
 * - Visibility conditions (all products or specific tag)
 * - Form validation with error display
 * - Live preview on the right side (60/40 layout)
 * - Loading state during submission
 *
 * @param initialData - Pre-populate form with existing chart data (for edit mode)
 * @param onSubmit - Callback when form is submitted
 * @param isSubmitting - Whether form is currently submitting
 * @param submitButtonLabel - Label for submit button (default: "Save Chart")
 */
export const SizeChartForm: React.FC<SizeChartFormProps> = ({
  initialData,
  isSubmitting,
  submitButtonLabel = "Save Chart",
}) => {
  // Use React Router's submit hook - this properly includes session token headers
  const submit = useSubmit();
  // Use React Router's navigate hook - this properly maintains embedded app context
  const navigate = useNavigate();
  
  // Convert SizeChartTable to TableData format (columns[], rows[][])
  const getInitialTableData = (): TableData => {
    console.log("[SizeChartForm] getInitialTableData called");
    console.log("[SizeChartForm] initialData?.table:", JSON.stringify(initialData?.table));
    
    if (!initialData?.table) {
      console.log("[SizeChartForm] No initial table data");
      return { columns: [], rows: [] };
    }

    const table = initialData.table;
    console.log("[SizeChartForm] table.columns:", table.columns);
    console.log("[SizeChartForm] table.rows:", table.rows);
    console.log("[SizeChartForm] Array.isArray(table.columns):", Array.isArray(table.columns));
    console.log("[SizeChartForm] Array.isArray(table.rows):", Array.isArray(table.rows));
    
    // Support both old format (columns/rows arrays) and new format
    if (Array.isArray(table.columns) && Array.isArray(table.rows)) {
      // Convert rows from Record[] to string[][]
      const rowsArray = (table.rows as Array<Record<string, string | number>>).map((row) =>
        (table.columns as string[]).map((col) => String(row[col] ?? ""))
      );
      console.log("[SizeChartForm] Converted rowsArray:", rowsArray);
      return {
        columns: table.columns as string[],
        rows: rowsArray,
      };
    }

    console.log("[SizeChartForm] Returning empty table - format not recognized");
    return { columns: [], rows: [] };
  };

  const [form, setForm] = useState<SizeChartFormState>({
    title: initialData?.title ?? "",
    description: initialData?.description ?? "",
    table: getInitialTableData(),
    conditions: {
      conditionType: initialData?.conditionType ?? "ALL",
      tagValue: initialData?.tagValue ?? "",
    },
    errors: {},
  });

  // Validate form
  const validateForm = useCallback((): boolean => {
    const newErrors: SizeChartFormState["errors"] = {};

    if (!form.title.trim()) {
      newErrors.title = "Title is required";
    }

    if (form.table.columns.length === 0) {
      newErrors.table = "Table must have at least one column";
    }

    if (
      form.conditions.conditionType === "TAG" &&
      !form.conditions.tagValue.trim()
    ) {
      newErrors.tagValue = "Tag value is required";
    }

    setForm((prev) => ({ ...prev, errors: newErrors }));
    return Object.keys(newErrors).length === 0;
  }, [form]);

  // Handle title change
  const handleTitleChange = useCallback((value: string) => {
    setForm((prev) => ({
      ...prev,
      title: value,
      errors: { ...prev.errors, title: undefined },
    }));
  }, []);

  // Handle description change
  const handleDescriptionChange = useCallback((value: string) => {
    setForm((prev) => ({ ...prev, description: value }));
  }, []);

  // Handle table change
  const handleTableChange = useCallback((newTable: TableData) => {
    setForm((prev) => ({
      ...prev,
      table: newTable,
      errors: { ...prev.errors, table: undefined },
    }));
  }, []);

  // Handle conditions change
  const handleConditionsChange = useCallback((newConditions: ConditionsValue) => {
    setForm((prev) => ({
      ...prev,
      conditions: newConditions,
      errors: { ...prev.errors, tagValue: undefined },
    }));
  }, []);

  // Handle form submission using React Router's submit hook
  // This ensures the session token header is properly included
  const handleSubmit = useCallback(
    (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      
      console.log("Form submission started");
      console.log("Current form state:", {
        title: form.title,
        tableColumns: form.table.columns.length,
        tableRows: form.table.rows.length,
        conditionType: form.conditions.conditionType,
        tagValue: form.conditions.tagValue,
      });

      if (!validateForm()) {
        console.log("Validation failed:", form.errors);
        return;
      }

      console.log("Validation passed, submitting form via useSubmit");
      
      // Convert table from { columns: string[], rows: string[][] } 
      // to { columns: string[], rows: Record<string, string>[] } format for server
      const tableForServer = {
        columns: form.table.columns,
        rows: form.table.rows.map((row) => {
          const rowObj: Record<string, string> = {};
          form.table.columns.forEach((col, idx) => {
            rowObj[col] = row[idx] ?? "";
          });
          return rowObj;
        }),
      };
      
      // Use FormData and submit via React Router's submit hook
      // This ensures the session token is properly included in the request
      const formData = new FormData();
      formData.append("title", form.title);
      formData.append("description", form.description);
      formData.append("conditionType", form.conditions.conditionType);
      formData.append("tagValue", form.conditions.tagValue);
      formData.append("table", JSON.stringify(tableForServer));
      
      submit(formData, { method: "POST" });
    },
    [form, validateForm, submit]
  );

  return (
    <form onSubmit={handleSubmit} method="POST">
      {/* Hidden inputs for form submission */}
      <input type="hidden" name="title" value={form.title} />
      <input type="hidden" name="description" value={form.description} />
      <input type="hidden" name="conditionType" value={form.conditions.conditionType} />
      <input type="hidden" name="tagValue" value={form.conditions.tagValue} />
      <input type="hidden" name="table" value={JSON.stringify(form.table)} />

      <InlineStack gap="400" align="start" wrap={false}>
        {/* Left Column - Form Fields */}
        <div style={{ flex: "0 1 60%", minWidth: 0, width: "100%" }}>
          <BlockStack gap="400">
            {/* Basic Information */}
            <Card>
              <BlockStack gap="400">
                <BlockStack gap="200">
                  <Text variant="headingMd" as="h2">
                    Basic Information
                  </Text>
                </BlockStack>

                <FormLayout>
                  <TextField
                    label="Title"
                    placeholder="e.g., Men's Clothing"
                    value={form.title}
                    onChange={handleTitleChange}
                    autoComplete="off"
                    error={form.errors.title}
                  />

                  <TextField
                    label="Description"
                    placeholder="Optional details about this size chart"
                    value={form.description}
                    onChange={handleDescriptionChange}
                    autoComplete="off"
                    multiline={3}
                  />
                </FormLayout>
              </BlockStack>
            </Card>

            {/* Table Builder */}
            <Box>
              <TableBuilder
                value={form.table}
                onChange={handleTableChange}
              />
              {form.errors.table && (
                <Box paddingBlockStart="200">
                  <Text as="p" variant="bodySm" tone="critical">
                    {form.errors.table}
                  </Text>
                </Box>
              )}
            </Box>

            {/* Conditions */}
            <ConditionsSection
              value={form.conditions}
              onChange={handleConditionsChange}
            />

            {/* Action Buttons */}
            <InlineStack gap="200">
              <Button
                variant="primary"
                icon={SaveIcon}
                disabled={isSubmitting}
                loading={isSubmitting}
                submit
              >
                {isSubmitting ? "Saving..." : submitButtonLabel}
              </Button>

              <Button
                variant="plain"
                onClick={() => navigate("/app/size-charts")}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
            </InlineStack>
          </BlockStack>
        </div>

        {/* Right Column - Preview */}
        <div style={{ flex: "0 1 40%", minWidth: 0, width: "100%", position: "sticky", top: 0 }}>
          <BlockStack gap="400">
            {/* Preview */}
            <Card>
              <BlockStack gap="400">
                <BlockStack gap="200">
                  <Text variant="headingMd" as="h2">
                    Preview
                  </Text>
                </BlockStack>

                {form.title ? (
                  <BlockStack gap="300">
                    <BlockStack gap="100">
                      <Text variant="headingMd" as="h3">
                        {form.title}
                      </Text>
                      {form.description && (
                        <Text as="p" variant="bodySm" tone="subdued">
                          {form.description}
                        </Text>
                      )}
                    </BlockStack>

                    {form.table.columns.length > 0 && (
                      <Box borderRadius="200">
                        <div style={{ overflow: "auto" }}>
                        <table
                          style={{
                            width: "100%",
                            borderCollapse: "collapse",
                            fontSize: "14px",
                          }}
                        >
                          <thead>
                            <tr>
                              {form.table.columns.map((col, idx) => (
                                <th
                                  key={idx}
                                  style={{
                                    border: "1px solid #e5e7eb",
                                    padding: "8px 12px",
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
                            {form.table.rows.map((row, rowIdx) => (
                              <tr key={rowIdx}>
                                {row.map((cell, colIdx) => (
                                  <td
                                    key={colIdx}
                                    style={{
                                      border: "1px solid #e5e7eb",
                                      padding: "8px 12px",
                                    }}
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        </div>
                      </Box>
                    )}

                    <Box
                      borderRadius="200"
                      padding="200"
                      background="bg-surface-secondary"
                    >
                      <Text as="p" variant="bodySm">
                        <strong>Visible to:</strong>{" "}
                        {form.conditions.conditionType === "ALL"
                          ? "All products"
                          : `Products with tag: "${form.conditions.tagValue}"`}
                      </Text>
                    </Box>
                  </BlockStack>
                ) : (
                  <Box
                    borderRadius="200"
                    padding="300"
                    background="bg-surface-secondary"
                  >
                    <Text as="p" variant="bodySm" tone="subdued">
                      Enter a title to see preview
                    </Text>
                  </Box>
                )}
              </BlockStack>
            </Card>
          </BlockStack>
        </div>
      </InlineStack>
    </form>
  );
};

export default SizeChartForm;
