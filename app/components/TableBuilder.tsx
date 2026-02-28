import React, { useCallback } from "react";
import {
  Card,
  BlockStack,
  InlineStack,
  TextField,
  Button,
  Box,
  Text,
} from "@shopify/polaris";
import { DeleteIcon, PlusIcon } from "@shopify/polaris-icons";

/**
 * Table data shape
 */
export interface TableData {
  columns: string[];
  rows: string[][];
}

/**
 * TableBuilder component props
 */
interface TableBuilderProps {
  value: TableData;
  onChange: (data: TableData) => void;
}

/**
 * TableBuilder Component
 *
 * Production-ready table builder using Polaris layout components.
 * Allows adding/removing columns and rows with editable cells.
 *
 * Features:
 * - Add/remove columns
 * - Add/remove rows
 * - Editable cells with TextField
 * - Immutable state updates
 * - Proper TypeScript types
 * - Clean UI with Polaris components
 */
export const TableBuilder: React.FC<TableBuilderProps> = ({
  value,
  onChange,
}) => {
  // Add a new column
  const handleAddColumn = useCallback(() => {
    const newData: TableData = {
      columns: [...value.columns, `Column ${value.columns.length + 1}`],
      rows: value.rows.map((row) => [...row, ""]),
    };
    onChange(newData);
  }, [value, onChange]);

  // Remove a column by index
  const handleRemoveColumn = useCallback(
    (columnIndex: number) => {
      const newData: TableData = {
        columns: value.columns.filter((_, i) => i !== columnIndex),
        rows: value.rows.map((row) =>
          row.filter((_, i) => i !== columnIndex)
        ),
      };
      onChange(newData);
    },
    [value, onChange]
  );

  // Add a new row
  const handleAddRow = useCallback(() => {
    const newRow = Array(value.columns.length).fill("");
    const newData: TableData = {
      columns: value.columns,
      rows: [...value.rows, newRow],
    };
    onChange(newData);
  }, [value, onChange]);

  // Remove a row by index
  const handleRemoveRow = useCallback(
    (rowIndex: number) => {
      const newData: TableData = {
        columns: value.columns,
        rows: value.rows.filter((_, i) => i !== rowIndex),
      };
      onChange(newData);
    },
    [value, onChange]
  );

  // Update column name
  const handleColumnChange = useCallback(
    (columnIndex: number, newName: string) => {
      const newColumns = [...value.columns];
      newColumns[columnIndex] = newName;
      const newData: TableData = {
        columns: newColumns,
        rows: value.rows,
      };
      onChange(newData);
    },
    [value, onChange]
  );

  // Update cell value
  const handleCellChange = useCallback(
    (rowIndex: number, columnIndex: number, newValue: string) => {
      const newRows = value.rows.map((row, rIdx) => {
        if (rIdx !== rowIndex) return row;
        return row.map((cell, cIdx) =>
          cIdx === columnIndex ? newValue : cell
        );
      });
      const newData: TableData = {
        columns: value.columns,
        rows: newRows,
      };
      onChange(newData);
    },
    [value, onChange]
  );

  return (
    <Card>
      <BlockStack gap="400">
        {/* Header Section */}
        <BlockStack gap="200">
          <Text variant="headingMd" as="h3">
            Table Structure
          </Text>
          <InlineStack gap="200">
            <Button
              icon={PlusIcon}
              onClick={handleAddColumn}
              variant="secondary"
            >
              Add Column
            </Button>
            <Button
              icon={PlusIcon}
              onClick={handleAddRow}
              variant="secondary"
            >
              Add Row
            </Button>
          </InlineStack>
        </BlockStack>

        {/* Table Grid */}
        <BlockStack gap="200">
          {/* Column Headers */}
          <div
            style={{ borderBottom: "1px solid var(--p-color-border)", paddingBottom: "8px" }}
          >
            <InlineStack gap="200" wrap={false}>
              {/* Row number column header */}
              <Box minWidth="60px">
                <Text as="span" variant="bodySm" fontWeight="semibold">
                  #
                </Text>
              </Box>

              {/* Column headers with edit and delete */}
              {value.columns.map((column, colIndex) => (
                <div key={`col-header-${colIndex}`} style={{ flex: "1 1 auto" }}>
                  <BlockStack gap="100">
                    <TextField
                      label={`Column ${colIndex + 1}`}
                      value={column}
                      onChange={(newValue) =>
                        handleColumnChange(colIndex, newValue)
                      }
                      autoComplete="off"
                      placeholder="Column name"
                    />
                    <Button
                      icon={DeleteIcon}
                      onClick={() => handleRemoveColumn(colIndex)}
                      variant="tertiary"
                      tone="critical"
                      size="slim"
                      aria-label={`Delete column ${colIndex + 1}`}
                    />
                  </BlockStack>
                </div>
              ))}
            </InlineStack>
          </div>

          {/* Rows */}
          <BlockStack gap="200">
            {value.rows.map((row, rowIndex) => (
              <div
                key={`row-${rowIndex}`}
                style={{ borderBottom: "1px solid var(--p-color-border)", paddingBottom: "8px" }}
              >
                <InlineStack gap="200" wrap={false} align="start">
                  {/* Row number and delete button */}
                  <Box minWidth="60px">
                    <BlockStack gap="100">
                      <Text as="span" variant="bodySm">
                        {rowIndex + 1}
                      </Text>
                      <Button
                        icon={DeleteIcon}
                        onClick={() => handleRemoveRow(rowIndex)}
                        variant="tertiary"
                        tone="critical"
                        size="slim"
                        aria-label={`Delete row ${rowIndex + 1}`}
                      />
                    </BlockStack>
                  </Box>

                  {/* Cells */}
                  {row.map((cell, colIndex) => (
                    <div key={`cell-${rowIndex}-${colIndex}`} style={{ flex: "1 1 auto" }}>
                      <TextField
                        label={`Row ${rowIndex + 1}, ${value.columns[colIndex] || `Col ${colIndex + 1}`}`}
                        value={cell}
                        onChange={(newValue) =>
                          handleCellChange(rowIndex, colIndex, newValue)
                        }
                        autoComplete="off"
                        placeholder="Enter value"
                      />
                    </div>
                  ))}
                </InlineStack>
              </div>
            ))}
          </BlockStack>

          {/* Empty state */}
          {value.rows.length === 0 && value.columns.length === 0 && (
            <Box padding="400" borderRadius="200" background="bg-surface-secondary">
              <Text as="p" variant="bodySm" tone="subdued">
                Click "Add Column" and "Add Row" to start building your table
              </Text>
            </Box>
          )}
        </BlockStack>

        {/* Summary */}
        <div style={{ borderTop: "1px solid var(--p-color-border)", paddingTop: "8px" }}>
          <Text as="p" variant="bodySm" tone="subdued">
            Columns: {value.columns.length} | Rows: {value.rows.length}
          </Text>
        </div>
      </BlockStack>
    </Card>
  );
};

export default TableBuilder;
