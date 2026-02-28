import React, { useCallback, useMemo } from "react";
import {
  Card,
  BlockStack,
  ChoiceList,
  TextField,
  FormLayout,
  Text,
  Box,
} from "@shopify/polaris";
import type { ChoiceListProps } from "@shopify/polaris";

/**
 * Condition type definitions
 */
export type ConditionType = "ALL" | "TAG";

/**
 * Conditions data shape
 */
export interface ConditionsValue {
  conditionType: ConditionType;
  tagValue: string;
}

/**
 * ConditionsSection props
 */
interface ConditionsSectionProps {
  value: ConditionsValue;
  onChange: (value: ConditionsValue) => void;
}

/**
 * ConditionsSection Component
 *
 * Allows users to select visibility conditions for size chart:
 * - All Products: Chart visible on all products
 * - Specific Tag: Chart only visible on products with a specific tag
 *
 * Features:
 * - Polaris ChoiceList for selection
 * - Conditional TextField for tag input
 * - Inline validation error when TAG selected but no tag value
 * - Type-safe implementation
 * - Immutable state updates
 */
export const ConditionsSection: React.FC<ConditionsSectionProps> = ({
  value,
  onChange,
}) => {
  // Handle condition type change
  const handleConditionTypeChange = useCallback(
    (newConditionType: ConditionType) => {
      onChange({
        conditionType: newConditionType,
        // Clear tag value when switching to ALL
        tagValue: newConditionType === "ALL" ? "" : value.tagValue,
      });
    },
    [value, onChange]
  );

  // Handle tag value change
  const handleTagValueChange = useCallback(
    (newTagValue: string) => {
      onChange({
        conditionType: value.conditionType,
        tagValue: newTagValue,
      });
    },
    [value, onChange]
  );

  // Compute validation error
  const tagValueError = useMemo(() => {
    if (value.conditionType === "TAG" && !value.tagValue.trim()) {
      return "Tag value is required when using specific tag condition";
    }
    return undefined;
  }, [value.conditionType, value.tagValue]);

  // Choice list options
  const choices: ChoiceListProps["choices"] = [
    {
      label: "All Products",
      value: "ALL",
      helpText: "Size chart will be visible on all products",
    },
    {
      label: "Products with specific tag",
      value: "TAG",
      helpText: "Size chart will only appear on products with the selected tag",
    },
  ];

  return (
    <Card>
      <BlockStack gap="400">
        <BlockStack gap="200">
          <Text variant="headingMd" as="h3">
            Visibility Conditions
          </Text>
          <Text as="p" variant="bodySm" tone="subdued">
            Choose where this size chart will be displayed
          </Text>
        </BlockStack>

        <FormLayout>
          {/* Condition Type Selection */}
          <ChoiceList
            title="Show this size chart on"
            choices={choices}
            selected={[value.conditionType]}
            onChange={(selected) => {
              const newType = selected[0] as ConditionType;
              handleConditionTypeChange(newType);
            }}
          />

          {/* Tag Value Input (conditional) */}
          {value.conditionType === "TAG" && (
            <Box paddingBlockStart="200">
              <TextField
                label="Tag value"
                value={value.tagValue}
                onChange={handleTagValueChange}
                placeholder="e.g., mens-clothing, winter-collection"
                autoComplete="off"
                helpText="Enter the Shopify product tag to target"
                error={tagValueError}
              />
            </Box>
          )}
        </FormLayout>

        {/* Summary */}
        {value.conditionType === "ALL" && (
          <div
            style={{
              borderTop: "3px solid var(--p-color-green-600)",
              borderRadius: "8px",
              background: "var(--p-color-bg-surface-success)",
              padding: "12px",
            }}
          >
            <Text as="p" variant="bodySm" tone="success">
              This size chart will be visible on <strong>all products</strong>
            </Text>
          </div>
        )}

        {value.conditionType === "TAG" && value.tagValue.trim() && (
          <div
            style={{
              borderTop: "3px solid var(--p-color-green-600)",
              borderRadius: "8px",
              background: "var(--p-color-bg-surface-success)",
              padding: "12px",
            }}
          >
            <Text as="p" variant="bodySm" tone="success">
              This size chart will be visible on products with the tag{" "}
              <strong>"{value.tagValue}"</strong>
            </Text>
          </div>
        )}
      </BlockStack>
    </Card>
  );
};

export default ConditionsSection;
