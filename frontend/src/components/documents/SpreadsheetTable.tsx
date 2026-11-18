import React, { useEffect, useRef, useState } from 'react';
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  MoreHorizontal,
  Box,
  X,
  Check,
  AlertTriangle,
} from 'lucide-react';

import { useDocumentStore } from '../../stores/documentStore';
import { documentService } from '../../services/documentService';
import {
  DocumentTable,
  DocumentRow,
  DocumentColumn,
} from '../../types/document';

import { ItemSelector } from './ItemSelector';
import { Item } from '../../types/item';
import { toast } from 'sonner';

interface SpreadsheetTableProps {
  table: DocumentTable;
}

export const SpreadsheetTable: React.FC<
  SpreadsheetTableProps
> = ({ table }) => {
  const {
    activeDocument,
    updateActiveDocument,
  } = useDocumentStore();

  const [editingCell, setEditingCell] =
    useState<{
      rowIdx: number;
      colName: string;
    } | null>(null);

  const [editValue, setEditValue] =
    useState('');

  const [itemSelectorOpen, setItemSelectorOpen] =
    useState(false);

  const [openColumnMenu, setOpenColumnMenu] =
    useState<string | null>(null);

  const [deleteColumn, setDeleteColumn] =
    useState<DocumentColumn | null>(null);

  const menuRef =
    useRef<HTMLDivElement | null>(null);

  /*
   * ---------------------------------------------------------
   * CLOSE COLUMN MENU WHEN CLICKING OUTSIDE
   * ---------------------------------------------------------
   */

  useEffect(() => {
    const handleOutsideClick = (
      event: MouseEvent
    ) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(
          event.target as Node
        )
      ) {
        setOpenColumnMenu(null);
      }
    };

    document.addEventListener(
      'mousedown',
      handleOutsideClick
    );

    return () => {
      document.removeEventListener(
        'mousedown',
        handleOutsideClick
      );
    };
  }, []);

  if (!activeDocument) {
    return null;
  }

  const currentRows: DocumentRow[] =
    Array.isArray(table.rows)
      ? table.rows
      : [];

  const currentColumns: DocumentColumn[] =
    Array.isArray(table.columns)
      ? [...table.columns].sort(
        (a, b) =>
          a.sort_order - b.sort_order
      )
      : [];

  /*
   * ---------------------------------------------------------
   * HELPERS
   * ---------------------------------------------------------
   */

  const isProtectedColumn = (
    column: DocumentColumn
  ) => {
    return (
      column.name.trim().toLowerCase() ===
      's.no'
    );
  };

  const normalizeCellName = (name: string): string =>
    name.trim().toLowerCase().replace(/[_-]+/g, ' ').replace(/\s+/g, ' ');

  const getAliasedCellValue = (
    row: DocumentRow,
    canonicalName: 'Quantity' | 'Rate' | 'Amount' | 'Tax' | 'Item / Description'
  ): unknown => {
    const data = row.cell_data || {};
    const aliases: Record<string, string[]> = {
      Quantity: ['quantity', 'qty', 'count'],
      Rate: ['rate', 'price', 'unit price', 'unit rate'],
      Amount: ['amount', 'total', 'line total', 'total amount'],
      Tax: ['tax', 'tax rate', 'gst', 'gst rate'],
      'Item / Description': [
        'item / description',
        'item',
        'item description',
        'product',
        'product name',
        'name',
        'description',
      ],
    };

    const candidates = [canonicalName, ...(aliases[canonicalName] || [])];

    for (const candidate of candidates) {
      const direct = data[candidate];
      if (direct !== undefined && direct !== null && direct !== '') {
        return direct;
      }
    }

    const normalizedEntries = Object.entries(data);
    for (const candidate of candidates) {
      const normalizedCandidate = normalizeCellName(candidate);
      const found = normalizedEntries.find(
        ([key, value]) =>
          normalizeCellName(key) === normalizedCandidate &&
          value !== undefined &&
          value !== null &&
          value !== ''
      );
      if (found) return found[1];
    }

    return undefined;
  };

  const getCellValue = (
    row: DocumentRow,
    columnName: string
  ): string => {
    const direct = row.cell_data?.[columnName];
    if (direct !== undefined && direct !== null && direct !== '') {
      return String(direct);
    }

    const normalized = normalizeCellName(columnName);
    const canonicalByColumn: Record<string, 'Quantity' | 'Rate' | 'Amount' | 'Tax' | 'Item / Description'> = {
      quantity: 'Quantity',
      qty: 'Quantity',
      count: 'Quantity',
      rate: 'Rate',
      price: 'Rate',
      'unit price': 'Rate',
      'unit rate': 'Rate',
      amount: 'Amount',
      total: 'Amount',
      'line total': 'Amount',
      'total amount': 'Amount',
      tax: 'Tax',
      'tax rate': 'Tax',
      gst: 'Tax',
      'gst rate': 'Tax',
      'item / description': 'Item / Description',
      item: 'Item / Description',
      'item description': 'Item / Description',
      product: 'Item / Description',
      'product name': 'Item / Description',
      name: 'Item / Description',
      description: 'Item / Description',
    };

    const canonical = canonicalByColumn[normalized];
    if (canonical) {
      const value = getAliasedCellValue(row, canonical);
      return value === undefined || value === null ? '' : String(value);
    }

    return '';
  };

  const calculateSubtotal = (
    tables: DocumentTable[]
  ): number => {
    let subtotal = 0;

    tables.forEach((t) => {
      const rows = Array.isArray(t.rows) ? t.rows : [];
      rows.forEach((row) => {
        const amount = Number(getAliasedCellValue(row, 'Amount') ?? 0);
        if (Number.isFinite(amount)) subtotal += amount;
      });
    });

    return Number(subtotal.toFixed(2));
  };

  /*
   * ---------------------------------------------------------
   * COMMON DOCUMENT UPDATE
   * ---------------------------------------------------------
   */

  const updateTablesAndTotals = (
    updatedTables: DocumentTable[]
  ) => {
    const subtotal =
      calculateSubtotal(updatedTables);

    const discountAmount = Number(
      activeDocument.discount_amount ?? 0
    );

    const taxAmount = Number(
      activeDocument.tax_amount ?? 0
    );

    const paidAmount = Number(
      activeDocument.paid_amount ?? 0
    );

    const totalAmount =
      Math.max(
        0,
        subtotal - discountAmount
      ) + taxAmount;

    updateActiveDocument({
      tables: updatedTables,
      subtotal,
      total_amount: totalAmount,
      balance_amount: Math.max(
        0,
        totalAmount - paidAmount
      ),
    });
  };

  /*
   * ---------------------------------------------------------
   * EDIT CELL
   * ---------------------------------------------------------
   */

  const handleCellDoubleClick = (
    rowIdx: number,
    colName: string,
    value: string
  ) => {
    setEditingCell({
      rowIdx,
      colName,
    });

    setEditValue(value);
  };

  /*
   * ---------------------------------------------------------
   * SAVE CELL
   * ---------------------------------------------------------
   */

  const handleSaveCell = async (
    rowIdx: number,
    colName: string
  ) => {
    if (!editingCell || !activeDocument) {
      return;
    }

    try {
      const normalizedColumnName =
        colName.trim().toLowerCase();

      const updatedTables =
        activeDocument.tables.map((t) => {
          const isTargetTable =
            t.id === table.id ||
            (!t.id && t.name === table.name);

          if (!isTargetTable) {
            return t;
          }

          const rows = Array.isArray(t.rows)
            ? t.rows
            : [];

          if (!rows[rowIdx]) {
            return t;
          }

          const updatedRows = [...rows];

          const oldRow = updatedRows[rowIdx];

          /*
           * --------------------------------------------------------
           * NORMALIZE USER VALUE
           * --------------------------------------------------------
           */

          let normalizedValue: string | number =
            editValue;

          const numericColumns = [
            'quantity',
            'rate',
            'amount',
            'tax',
            'discount',
          ];

          if (
            numericColumns.includes(
              normalizedColumnName
            )
          ) {
            const parsed = Number(editValue);

            normalizedValue =
              Number.isFinite(parsed)
                ? Math.max(0, parsed)
                : 0;
          }

          /*
           * --------------------------------------------------------
           * CREATE UPDATED ROW
           * --------------------------------------------------------
           */

          const updatedRow: DocumentRow = {
            ...oldRow,

            cell_data: {
              ...oldRow.cell_data,

              [colName]: normalizedValue,
            },
          };

          /*
           * --------------------------------------------------------
           * QUANTITY / RATE
           *
           * Amount is always recalculated.
           * --------------------------------------------------------
           */

          if (
            normalizedColumnName === 'quantity' ||
            normalizedColumnName === 'qty' ||
            normalizedColumnName === 'count' ||
            normalizedColumnName === 'rate' ||
            normalizedColumnName === 'price' ||
            normalizedColumnName === 'unit price' ||
            normalizedColumnName === 'unit rate'
          ) {
            const quantity = Number(
              getAliasedCellValue(updatedRow, 'Quantity') ?? 0
            );
            const rate = Number(
              getAliasedCellValue(updatedRow, 'Rate') ?? 0
            );

            const safeQuantity = Number.isFinite(quantity) ? Math.max(0, quantity) : 0;
            const safeRate = Number.isFinite(rate) ? Math.max(0, rate) : 0;
            const amount = Number((safeQuantity * safeRate).toFixed(2));

            updatedRow.cell_data.Quantity = safeQuantity;
            updatedRow.cell_data.Rate = safeRate;
            updatedRow.cell_data.Amount = amount;

            // Keep the value in the actual visible alias column too.
            if (normalizedColumnName !== 'quantity' && normalizedColumnName !== 'qty' && normalizedColumnName !== 'count') {
              updatedRow.cell_data[colName] = safeRate;
            } else {
              updatedRow.cell_data[colName] = safeQuantity;
            }
          }

          updatedRows[rowIdx] = updatedRow;

          return {
            ...t,

            rows: updatedRows,

            row_count:
              updatedRows.length,
          };
        });

      /*
       * ----------------------------------------------------------
       * CALCULATE TOTALS
       * ----------------------------------------------------------
       */

      const subtotal =
        calculateSubtotal(updatedTables);

      const discountAmount =
        Number(
          activeDocument.discount_amount ?? 0
        );

      const taxAmount =
        Number(
          activeDocument.tax_amount ?? 0
        );

      const paidAmount =
        Number(
          activeDocument.paid_amount ?? 0
        );

      const totalAmount =
        Math.max(
          0,
          subtotal - discountAmount
        ) + taxAmount;

      const balanceAmount =
        Math.max(
          0,
          totalAmount - paidAmount
        );

      /*
       * ----------------------------------------------------------
       * SAVE TO BACKEND
       *
       * Backend compares:
       *
       * old quantity
       *        ↓
       * new quantity
       *
       * and adjusts stock by the difference.
       * ----------------------------------------------------------
       */

      const updatedDocument =
        await documentService.updateDocument(
          activeDocument.id,
          {
            tables: updatedTables,

            subtotal,

            total_amount:
              totalAmount,

            balance_amount:
              balanceAmount,
          }
        );

      /*
       * ----------------------------------------------------------
       * UPDATE DOCUMENT STORE WITH SERVER RESULT
       * ----------------------------------------------------------
       */

      useDocumentStore
        .getState()
        .updateDocumentFromServer(
          updatedDocument
        );

      /*
       * ----------------------------------------------------------
       * REFRESH INVENTORY CARDS
       *
       * Backend has already changed stock.
       * ItemsList will now request fresh inventory.
       * ----------------------------------------------------------
       */

      window.dispatchEvent(
        new CustomEvent(
          'inventory:refresh'
        )
      );

      /*
       * ----------------------------------------------------------
       * CLOSE EDIT MODE
       * ----------------------------------------------------------
       */

      setEditingCell(null);

    } catch (error: any) {
      console.error(
        'FAILED TO SAVE DOCUMENT CELL:',
        error
      );

      const detail =
        error?.response?.data?.detail ||
        error?.response?.data?.message ||
        'Unable to save this change.';

      toast.error('Unable to save change', {
        description: String(detail),
        duration: 4500,
      });

      // Keep edit mode open so user can correct the value.
    }
  };

  /*
   * ---------------------------------------------------------
   * ADD ROW
   * ---------------------------------------------------------
   */

  const handleAddRow = async () => {
    if (!activeDocument?.id) {
      toast.error('Unable to add row', {
        description: 'No active document found.',
      });
      return;
    }

    try {
      const updatedTables = activeDocument.tables.map((t) => {
        const isTargetTable =
          t.id === table.id ||
          (!t.id && t.name === table.name);

        if (!isTargetTable) {
          return t;
        }

        const rows = Array.isArray(t.rows)
          ? t.rows
          : [];

        const newRow: DocumentRow = {
          position: rows.length,

          // Manual row = NOT an inventory item
          // Therefore inventory stock will not change.
          cell_data: {
            'S.No': rows.length + 1,
            'Item / Description': 'New Line Item',
            Quantity: 1,
            Rate: 0,
            Amount: '0.00',
          },
        };

        return {
          ...t,
          rows: [...rows, newRow],
          row_count: rows.length + 1,
        };
      });

      // Recalculate document subtotal
      const subtotal = calculateSubtotal(updatedTables);

      const discountAmount = Number(
        activeDocument.discount_amount ?? 0
      );

      const taxAmount = Number(
        activeDocument.tax_amount ?? 0
      );

      const paidAmount = Number(
        activeDocument.paid_amount ?? 0
      );

      const totalAmount =
        Math.max(
          0,
          subtotal - discountAmount
        ) + taxAmount;

      const balanceAmount = Math.max(
        0,
        totalAmount - paidAmount
      );

      // Save to backend
      const updatedDocument =
        await documentService.updateDocument(
          activeDocument.id,
          {
            tables: updatedTables,
            subtotal,
            total_amount: totalAmount,
            balance_amount: balanceAmount,
          }
        );

      // Backend response becomes source of truth
      updateActiveDocument(updatedDocument);

      // Refresh inventory/UI listeners
      window.dispatchEvent(
        new CustomEvent('inventory:refresh')
      );

      toast.success('Row added', {
        description:
          'New line item has been added successfully.',
      });

    } catch (error: any) {
      console.error(
        'FAILED TO ADD ROW:',
        error
      );

      const detail =
        error?.response?.data?.detail ||
        error?.response?.data?.message ||
        'Unable to add the new line item.';

      toast.error('Unable to add row', {
        description: String(detail),
        duration: 4500,
      });
    }
  };

  /*
   * ---------------------------------------------------------
   * DELETE ROW
   * ---------------------------------------------------------
   */

  const handleDeleteRow = async (
    rowIdx: number
  ) => {
    if (!activeDocument?.id) {
      toast.error('Unable to delete row', {
        description: 'No active document found.',
      });
      return;
    }

    try {
      const updatedTables =
        activeDocument.tables.map((t) => {
          const isTargetTable =
            t.id === table.id ||
            (!t.id &&
              t.name === table.name);

          if (!isTargetTable) {
            return t;
          }

          const rows = Array.isArray(t.rows)
            ? t.rows
            : [];

          const remainingRows =
            rows
              .filter(
                (_, index) =>
                  index !== rowIdx
              )
              .map(
                (row, index) => ({
                  ...row,

                  position: index,

                  cell_data: {
                    ...row.cell_data,

                    'S.No':
                      index + 1,
                  },
                })
              );

          return {
            ...t,

            rows: remainingRows,

            row_count:
              remainingRows.length,
          };
        });

      /*
       * ----------------------------------------------------------
       * RECALCULATE TOTALS
       * ----------------------------------------------------------
       */

      const subtotal =
        calculateSubtotal(updatedTables);

      const discountAmount =
        Number(
          activeDocument.discount_amount ?? 0
        );

      const taxAmount =
        Number(
          activeDocument.tax_amount ?? 0
        );

      const paidAmount =
        Number(
          activeDocument.paid_amount ?? 0
        );

      const totalAmount =
        Math.max(
          0,
          subtotal - discountAmount
        ) + taxAmount;

      const balanceAmount =
        Math.max(
          0,
          totalAmount - paidAmount
        );

      /*
       * ----------------------------------------------------------
       * SAVE TO BACKEND
       *
       * IMPORTANT:
       *
       * If deleted row is an inventory row:
       *
       * old quantity > 0
       * new quantity = 0
       *
       * Backend will return that quantity to inventory.
       *
       * If it is a manual row:
       *
       * item_id = null
       *
       * No inventory change happens.
       * ----------------------------------------------------------
       */

      const updatedDocument =
        await documentService.updateDocument(
          activeDocument.id,
          {
            tables: updatedTables,

            subtotal,

            total_amount:
              totalAmount,

            balance_amount:
              balanceAmount,
          }
        );

      /*
       * ----------------------------------------------------------
       * UPDATE ZUSTAND WITH SERVER RESULT
       * ----------------------------------------------------------
       */

      useDocumentStore
        .getState()
        .updateDocumentFromServer(
          updatedDocument
        );

      /*
       * ----------------------------------------------------------
       * REFRESH INVENTORY CARDS
       * ----------------------------------------------------------
       */

      window.dispatchEvent(
        new CustomEvent(
          'inventory:refresh'
        )
      );

      toast.success('Row deleted', {
        description:
          'The row was removed successfully.',
      });

    } catch (error: any) {
      console.error(
        'FAILED TO DELETE DOCUMENT ROW:',
        error
      );

      const detail =
        error?.response?.data?.detail ||
        error?.response?.data?.message ||
        'Unable to delete this row.';

      toast.error('Unable to delete row', {
        description: String(detail),
        duration: 4500,
      });
    }
  };

  /*
   * ---------------------------------------------------------
   * MOVE ROW
   * ---------------------------------------------------------
   */

  const handleMoveRow = (
    rowIdx: number,
    direction: 'up' | 'down'
  ) => {
    const rows = Array.isArray(table.rows)
      ? table.rows
      : [];

    const targetIdx =
      direction === 'up'
        ? rowIdx - 1
        : rowIdx + 1;

    if (
      targetIdx < 0 ||
      targetIdx >= rows.length
    ) {
      return;
    }

    const reorderedRows = [...rows];

    [
      reorderedRows[rowIdx],
      reorderedRows[targetIdx],
    ] = [
        reorderedRows[targetIdx],
        reorderedRows[rowIdx],
      ];

    const reindexedRows =
      reorderedRows.map(
        (row, index) => ({
          ...row,

          position: index,

          cell_data: {
            ...row.cell_data,

            'S.No':
              index + 1,
          },
        })
      );

    const updatedTables =
      activeDocument.tables.map((t) => {
        const isTargetTable =
          t.id === table.id ||
          (!t.id &&
            t.name === table.name);

        if (!isTargetTable) {
          return t;
        }

        return {
          ...t,

          rows: reindexedRows,

          row_count:
            reindexedRows.length,
        };
      });

    updateActiveDocument({
      tables: updatedTables,
    });
  };

  /*
   * ---------------------------------------------------------
   * ADD INVENTORY ITEMS
   * ---------------------------------------------------------
   */

  // const handleAddSelectedItems = async (
  //   selectedItems: Item[]
  // ) => {
  //   if (
  //     !activeDocument ||
  //     selectedItems.length === 0
  //   ) {
  //     return;
  //   }

  //   try {
  //     /*
  //      * ----------------------------------------------------------
  //      * 1. Existing document tables
  //      * ----------------------------------------------------------
  //      */

  //     const updatedTables =
  //       activeDocument.tables.map((t) => {

  //         const isTargetTable =
  //           t.id === table.id ||
  //           (!t.id &&
  //             t.name === table.name);

  //         if (!isTargetTable) {
  //           return t;
  //         }

  //         const existingRows =
  //           Array.isArray(t.rows)
  //             ? t.rows
  //             : [];

  //         /*
  //          * ------------------------------------------------------
  //          * 2. Prevent duplicate inventory items
  //          * ------------------------------------------------------
  //          */

  //         const existingItemIds =
  //           new Set(
  //             existingRows
  //               .map(
  //                 (row) =>
  //                   row.item_id
  //               )
  //               .filter(Boolean)
  //               .map(String)
  //           );

  //         /*
  //          * ------------------------------------------------------
  //          * 3. Only add items not already in document
  //          * ------------------------------------------------------
  //          */

  //         const itemsToAdd =
  //           selectedItems.filter(
  //             (item) =>
  //               !existingItemIds.has(
  //                 String(item.id)
  //               )
  //           );

  //         if (
  //           itemsToAdd.length === 0
  //         ) {
  //           return t;
  //         }

  //         /*
  //          * ------------------------------------------------------
  //          * 4. Create new rows
  //          * ------------------------------------------------------
  //          */

  //         const newRows: DocumentRow[] = itemsToAdd.map((item, index) => {
  //           const quantity = 1;
  //           const rate = Number(item.rate ?? 0);
  //           const tax = Number(item.tax_rate ?? 0);
  //           const amount = Number((quantity * rate).toFixed(2));
  //           const serial = existingRows.length + index + 1;

  //           const cell_data: Record<string, string | number> = {
  //             'S.No': serial,
  //             'Item / Description': item.name ?? '',
  //             Quantity: quantity,
  //             Rate: rate,
  //             Tax: tax,
  //             Amount: amount,
  //           };

  //           // Populate the actual visible columns as well, so custom
  //           // names such as Qty / Price / Total never render blank.
  //           for (const column of t.columns || []) {
  //             const key = column.name;
  //             const normalized = normalizeCellName(key);
  //             if (normalized === 's.no' || normalized === 's no' || normalized === 'serial' || normalized === 'serial no' || normalized === 'serial number' || normalized === 'no') {
  //               cell_data[key] = serial;
  //             } else if (['quantity', 'qty', 'count'].includes(normalized)) {
  //               cell_data[key] = quantity;
  //             } else if (['rate', 'price', 'unit price', 'unit rate'].includes(normalized)) {
  //               cell_data[key] = rate;
  //             } else if (['tax', 'tax rate', 'gst', 'gst rate'].includes(normalized)) {
  //               cell_data[key] = tax;
  //             } else if (['amount', 'total', 'line total', 'total amount'].includes(normalized)) {
  //               cell_data[key] = amount;
  //             } else if (['item', 'item / description', 'item description', 'product', 'product name', 'name', 'description'].includes(normalized)) {
  //               cell_data[key] = item.name ?? '';
  //             }
  //           }

  //           return {
  //             position: existingRows.length + index,
  //             item_id: item.id,
  //             cell_data,
  //           };
  //         });

  //         return {
  //           ...t,

  //           rows: [
  //             ...existingRows,
  //             ...newRows,
  //           ],

  //           row_count:
  //             existingRows.length +
  //             newRows.length,
  //         };
  //       });

  //     /*
  //      * ----------------------------------------------------------
  //      * 5. Calculate totals
  //      * ----------------------------------------------------------
  //      */

  //     const subtotal =
  //       calculateSubtotal(
  //         updatedTables
  //       );

  //     const discountAmount =
  //       Number(
  //         activeDocument.discount_amount ?? 0
  //       );

  //     const taxAmount =
  //       Number(
  //         activeDocument.tax_amount ?? 0
  //       );

  //     const paidAmount =
  //       Number(
  //         activeDocument.paid_amount ?? 0
  //       );

  //     const totalAmount =
  //       Math.max(
  //         0,
  //         subtotal - discountAmount
  //       ) + taxAmount;

  //     const balanceAmount =
  //       Math.max(
  //         0,
  //         totalAmount - paidAmount
  //       );

  //     /*
  //      * ----------------------------------------------------------
  //      * 6. SAVE TO BACKEND
  //      *
  //      * This is important.
  //      *
  //      * Backend sees:
  //      *
  //      * old Qty = 0
  //      * new Qty = 1
  //      *
  //      * therefore:
  //      *
  //      * stock - 1
  //      * ----------------------------------------------------------
  //      */

  //     const updatedDocument =
  //       await documentService.updateDocument(
  //         activeDocument.id,
  //         {
  //           tables:
  //             updatedTables,

  //           subtotal,

  //           total_amount:
  //             totalAmount,

  //           balance_amount:
  //             balanceAmount,
  //         }
  //       );

  //     /*
  //      * ----------------------------------------------------------
  //      * 7. SERVER IS SOURCE OF TRUTH
  //      * ----------------------------------------------------------
  //      */

  //     useDocumentStore
  //       .getState()
  //       .updateDocumentFromServer(
  //         updatedDocument
  //       );

  //     /*
  //      * ----------------------------------------------------------
  //      * 8. REFRESH INVENTORY CARDS
  //      * ----------------------------------------------------------
  //      */

  //     window.dispatchEvent(
  //       new CustomEvent(
  //         'inventory:refresh'
  //       )
  //     );

  //     /*
  //      * ----------------------------------------------------------
  //      * 9. CLOSE ITEM SELECTOR
  //      * ----------------------------------------------------------
  //      */

  //     setItemSelectorOpen(false);

  //   } catch (error: any) {

  //     console.error(
  //       'FAILED TO ADD ITEMS TO DOCUMENT:',
  //       error
  //     );

  //     /*
  //      * Keep selector open if save fails.
  //      */
  //   }
  // };

  /*
 * ---------------------------------------------------------
 * ADD INVENTORY ITEMS
 * ---------------------------------------------------------
 *
 * Backend is the single source of truth.
 *
 * Flow:
 * ItemSelector
 *   ↓
 * item IDs
 *   ↓
 * POST /documents/{id}/items
 *   ↓
 * Backend creates rows
 *   ↓
 * Quantity = 1
 * Rate = item rate
 * Amount = quantity × rate
 * Stock = stock - 1
 *   ↓
 * Fresh document response
 */

  const handleAddSelectedItems = async (
    selectedItems: Item[]
  ) => {
    if (
      !activeDocument ||
      selectedItems.length === 0
    ) {
      return;
    }

    try {
      /*
       * -------------------------------------------------------
       * 1. Collect item IDs
       * -------------------------------------------------------
       */

      const itemIds = selectedItems
        .map((item) => item.id)
        .filter(Boolean);

      if (itemIds.length === 0) {
        return;
      }

      /*
       * -------------------------------------------------------
       * 2. Backend creates the document rows
       * -------------------------------------------------------
       *
       * DO NOT create rows here.
       * DO NOT calculate quantity here.
       * DO NOT calculate amount here.
       * DO NOT call updateDocument() here.
       *
       * Backend owns:
       * - duplicate protection
       * - stock validation
       * - stock decrement
       * - Quantity = 1
       * - Rate
       * - Amount
       */

      const updatedDocument =
        await documentService.addItemsToDocument(
          activeDocument.id,
          itemIds
        );

      /*
       * -------------------------------------------------------
       * 3. Server response becomes frontend source of truth
       * -------------------------------------------------------
       */

      useDocumentStore
        .getState()
        .updateDocumentFromServer(
          updatedDocument
        );

      /*
       * -------------------------------------------------------
       * 4. Refresh inventory cards
       * -------------------------------------------------------
       *
       * Backend already changed items.stock.
       * ItemsList will fetch the latest stock.
       */

      window.dispatchEvent(
        new CustomEvent(
          'inventory:refresh'
        )
      );

      /*
       * -------------------------------------------------------
       * 5. Close selector
       * -------------------------------------------------------
       */

      setItemSelectorOpen(false);

    } catch (error: any) {

      console.error(
        'FAILED TO ADD ITEMS TO DOCUMENT:',
        error
      );

      const detail = String(
        error?.response?.data?.detail ||
        error?.response?.data?.message ||
        ''
      );

      let description = 'Unable to add the selected item.';

      if (detail.toLowerCase().includes('insufficient stock')) {
        const match = detail.match(
          /item '([^']+)'.*Available stock:\s*(\d+)/i
        );

        description = match
          ? `"${match[1]}" is currently out of stock. Please update the stock quantity and try again.`
          : 'One or more selected items are out of stock. Please update the stock quantity and try again.';
      } else if (detail) {
        description = detail;
      }

      toast.error('Failed to add item', {
        description,
        duration: 4500,
      });

      /*
       * Keep selector open when backend save fails.
       */
    }
  };

  /*
   * ---------------------------------------------------------
   * MOVE COLUMN
   * ---------------------------------------------------------
   */

  const handleMoveColumn = (
    columnIndex: number,
    direction: 'left' | 'right'
  ) => {
    if (
      columnIndex < 0 ||
      columnIndex >= currentColumns.length
    ) {
      return;
    }

    const column =
      currentColumns[columnIndex];

    /*
     * S.No is protected.
     */
    if (isProtectedColumn(column)) {
      return;
    }

    const targetIndex =
      direction === 'left'
        ? columnIndex - 1
        : columnIndex + 1;

    /*
     * Never move before S.No.
     */
    if (targetIndex <= 0) {
      return;
    }

    /*
     * Cannot move beyond the last data column.
     */
    if (
      targetIndex >=
      currentColumns.length
    ) {
      return;
    }

    const reorderedColumns = [
      ...currentColumns,
    ];

    [
      reorderedColumns[columnIndex],
      reorderedColumns[targetIndex],
    ] = [
        reorderedColumns[targetIndex],
        reorderedColumns[columnIndex],
      ];

    const finalColumns =
      reorderedColumns.map(
        (col, index) => ({
          ...col,
          sort_order: index,
        })
      );

    const updatedTables =
      activeDocument.tables.map((t) => {
        const isTargetTable =
          t.id === table.id ||
          (!t.id &&
            t.name === table.name);

        if (!isTargetTable) {
          return t;
        }

        return {
          ...t,
          columns: finalColumns,
        };
      });

    updateActiveDocument({
      tables: updatedTables,
    });

    setOpenColumnMenu(null);
  };

  /*
   * ---------------------------------------------------------
   * DELETE COLUMN
   * ---------------------------------------------------------
   */

  const requestDeleteColumn = (
    column: DocumentColumn
  ) => {
    if (
      isProtectedColumn(column)
    ) {
      return;
    }

    setOpenColumnMenu(null);
    setDeleteColumn(column);
  };

  const confirmDeleteColumn = () => {
    if (!deleteColumn) {
      return;
    }

    const columnName =
      deleteColumn.name;

    const updatedTables =
      activeDocument.tables.map((t) => {
        const isTargetTable =
          t.id === table.id ||
          (!t.id &&
            t.name === table.name);

        if (!isTargetTable) {
          return t;
        }

        /*
         * Remove the column.
         */
        const remainingColumns =
          t.columns
            .filter(
              (column) =>
                column.name !==
                columnName
            )
            .sort(
              (a, b) =>
                a.sort_order -
                b.sort_order
            )
            .map(
              (column, index) => ({
                ...column,
                sort_order: index,
              })
            );

        /*
         * Remove the same field from
         * every row.
         */
        const updatedRows =
          (Array.isArray(t.rows)
            ? t.rows
            : []
          ).map((row, index) => {
            const newCellData = {
              ...row.cell_data,
            };

            delete newCellData[
              columnName
            ];

            return {
              ...row,
              position: index,
              cell_data: newCellData,
            };
          });

        return {
          ...t,

          columns:
            remainingColumns,

          col_count:
            remainingColumns.length,

          rows: updatedRows,

          row_count:
            updatedRows.length,
        };
      });

    updateTablesAndTotals(
      updatedTables
    );

    setDeleteColumn(null);
  };

  /*
   * ---------------------------------------------------------
   * RENDER
   * ---------------------------------------------------------
   */

  return (
    <>
      <div className="w-full space-y-3">

        {/* TABLE HEADER */}
        <div className="flex items-center justify-between">

          <h4 className="font-semibold text-xs text-slate-200 uppercase tracking-wider">
            {table.name}
          </h4>

          <div className="flex items-center gap-2">

            <button
              type="button"
              onClick={() =>
                setItemSelectorOpen(true)
              }
              className="h-8 px-3 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 rounded-lg text-xs font-medium flex items-center gap-1.5"
            >
              <Box className="w-3.5 h-3.5" />
              Add Items
            </button>

            <button
              type="button"
              onClick={handleAddRow}
              className="h-8 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-medium flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Row
            </button>

          </div>
        </div>

        {/* TABLE */}
        <div className="w-full overflow-x-auto border border-slate-800 rounded-2xl bg-slate-900/80 glass-card">

          <table className="w-full min-w-[700px] table-fixed border-collapse">

            <thead>

              <tr className="bg-slate-950 border-b border-slate-800">

                {/* ROW NUMBER */}
                <th className="w-12 px-3 py-3 text-center text-[11px] font-semibold text-slate-400">
                  #
                </th>

                {/* COLUMNS */}
                {currentColumns.map(
                  (column, columnIndex) => {

                    const protectedColumn =
                      isProtectedColumn(
                        column
                      );

                    const canMoveLeft =
                      !protectedColumn &&
                      columnIndex > 1;

                    const canMoveRight =
                      !protectedColumn &&
                      columnIndex <
                      currentColumns.length -
                      1;

                    const menuOpen =
                      openColumnMenu ===
                      (
                        column.id ??
                        column.name
                      );

                    return (
                      <th
                        key={
                          column.id ??
                          column.name
                        }
                        style={{
                          width:
                            column.width
                              ? `${column.width}px`
                              : undefined,
                        }}
                        className="relative group px-3 py-2 text-left text-[11px] font-semibold text-slate-300 uppercase tracking-wider border-r border-slate-800/60 last:border-r-0"
                      >

                        <div className="flex items-center justify-between gap-2 min-w-0">

                          <span className="truncate">
                            {column.name}
                          </span>

                          {/* COLUMN MENU BUTTON */}
                          {!protectedColumn && (
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();

                                setOpenColumnMenu(
                                  menuOpen
                                    ? null
                                    : (
                                      column.id ??
                                      column.name
                                    )
                                );
                              }}
                              className={`shrink-0 w-6 h-6 rounded-md flex items-center justify-center transition-all ${menuOpen
                                ? 'bg-indigo-600 text-white opacity-100'
                                : 'text-slate-500 hover:text-white hover:bg-slate-800 opacity-0 group-hover:opacity-100'
                                }`}
                              title="Column options"
                            >
                              <MoreHorizontal className="w-4 h-4" />
                            </button>
                          )}

                        </div>

                        {/* COLUMN MENU */}
                        {menuOpen && (
                          <div
                            ref={menuRef}
                            onClick={(event) =>
                              event.stopPropagation()
                            }
                            className="absolute z-40 top-full right-2 mt-1 w-48 rounded-xl border border-slate-700 bg-slate-900 shadow-2xl shadow-black/40 overflow-hidden normal-case"
                          >

                            <div className="px-3 py-2 border-b border-slate-800">
                              <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                                Column
                              </div>

                              <div className="text-xs font-medium text-slate-200 truncate mt-0.5">
                                {column.name}
                              </div>
                            </div>

                            {/* MOVE LEFT */}
                            <button
                              type="button"
                              disabled={!canMoveLeft}
                              onClick={() =>
                                handleMoveColumn(
                                  columnIndex,
                                  'left'
                                )
                              }
                              className="w-full px-3 py-2.5 flex items-center gap-3 text-xs text-slate-300 hover:bg-slate-800 disabled:opacity-30 disabled:hover:bg-transparent text-left"
                            >
                              <ArrowLeft className="w-4 h-4 text-slate-400" />
                              <span>
                                Move Left
                              </span>
                            </button>

                            {/* MOVE RIGHT */}
                            <button
                              type="button"
                              disabled={!canMoveRight}
                              onClick={() =>
                                handleMoveColumn(
                                  columnIndex,
                                  'right'
                                )
                              }
                              className="w-full px-3 py-2.5 flex items-center gap-3 text-xs text-slate-300 hover:bg-slate-800 disabled:opacity-30 disabled:hover:bg-transparent text-left"
                            >
                              <ArrowRight className="w-4 h-4 text-slate-400" />
                              <span>
                                Move Right
                              </span>
                            </button>

                            <div className="h-px bg-slate-800" />

                            {/* DELETE */}
                            <button
                              type="button"
                              onClick={() =>
                                requestDeleteColumn(
                                  column
                                )
                              }
                              className="w-full px-3 py-2.5 flex items-center gap-3 text-xs text-rose-400 hover:bg-rose-500/10 text-left"
                            >
                              <Trash2 className="w-4 h-4" />
                              <span>
                                Delete Column
                              </span>
                            </button>

                          </div>
                        )}

                      </th>
                    );
                  }
                )}

                {/* ACTIONS */}
                <th className="w-24 px-2 py-3 text-center text-[11px] font-semibold text-slate-400">
                  Actions
                </th>

              </tr>

            </thead>

            <tbody>

              {currentRows.length === 0 ? (

                <tr>

                  <td
                    colSpan={
                      currentColumns.length +
                      2
                    }
                    className="px-4 py-10 text-center"
                  >

                    <div className="text-xs text-slate-500">
                      No items added yet.
                    </div>

                    <div className="mt-1 text-[10px] text-slate-600">
                      Click "Add Items" or "Add Row"
                      to add an item.
                    </div>

                  </td>

                </tr>

              ) : (

                currentRows.map(
                  (row, rowIdx) => (

                    <tr
                      key={
                        row.id ??
                        `${row.item_id ?? 'row'}-${rowIdx}`
                      }
                      className="border-b border-slate-800/60 hover:bg-slate-800/40 transition-colors group"
                    >

                      {/* ROW NUMBER */}
                      <td className="px-3 py-3 text-center text-xs font-mono text-slate-500 bg-slate-950/40">
                        {rowIdx + 1}
                      </td>

                      {/* DATA */}
                      {currentColumns.map(
                        (column) => {

                          const cellValue =
                            getCellValue(
                              row,
                              column.name
                            );

                          const isEditing =
                            editingCell?.rowIdx ===
                            rowIdx &&
                            editingCell?.colName ===
                            column.name;

                          const isNumber =
                            column.col_type ===
                            'number' ||
                            column.col_type ===
                            'currency' ||
                            column.name ===
                            'Quantity' ||
                            column.name ===
                            'Rate' ||
                            column.name ===
                            'Amount';

                          return (
                            <td
                              key={
                                column.id ??
                                column.name
                              }
                              onDoubleClick={() =>
                                handleCellDoubleClick(
                                  rowIdx,
                                  column.name,
                                  cellValue
                                )
                              }
                              className={`px-3 py-3 text-xs text-slate-200 border-r border-slate-800/40 last:border-r-0 ${isNumber
                                ? 'text-right'
                                : 'text-left'
                                }`}
                            >

                              {isEditing ? (

                                <input
                                  type="text"
                                  value={
                                    editValue
                                  }
                                  onChange={(e) =>
                                    setEditValue(
                                      e.target.value
                                    )
                                  }
                                  onKeyDown={(e) => {

                                    if (
                                      e.key ===
                                      'Enter'
                                    ) {
                                      handleSaveCell(
                                        rowIdx,
                                        column.name
                                      );
                                    }

                                    if (
                                      e.key ===
                                      'Escape'
                                    ) {
                                      setEditingCell(
                                        null
                                      );
                                    }

                                  }}
                                  onBlur={() =>
                                    handleSaveCell(
                                      rowIdx,
                                      column.name
                                    )
                                  }
                                  autoFocus
                                  className="w-full bg-indigo-950 border border-indigo-500 rounded px-2 py-1 text-xs text-white outline-none"
                                />

                              ) : (

                                <span
                                  className="block truncate"
                                  title={
                                    cellValue
                                  }
                                >
                                  {cellValue}
                                </span>

                              )}

                            </td>
                          );
                        }
                      )}

                      {/* ROW ACTIONS */}
                      <td className="px-2 py-2">

                        <div className="flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">

                          <button
                            type="button"
                            onClick={() =>
                              handleMoveRow(
                                rowIdx,
                                'up'
                              )
                            }
                            disabled={
                              rowIdx === 0
                            }
                            className="p-1.5 text-slate-500 hover:text-indigo-400 disabled:opacity-20"
                            title="Move up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleMoveRow(
                                rowIdx,
                                'down'
                              )
                            }
                            disabled={
                              rowIdx ===
                              currentRows.length -
                              1
                            }
                            className="p-1.5 text-slate-500 hover:text-indigo-400 disabled:opacity-20"
                            title="Move down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleDeleteRow(
                                rowIdx
                              )
                            }
                            className="p-1.5 text-slate-500 hover:text-rose-400"
                            title="Delete row"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>

                        </div>

                      </td>

                    </tr>

                  )
                )

              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* DELETE COLUMN CONFIRMATION */}
      {deleteColumn && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">

          <div className="w-full max-w-sm rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl overflow-hidden">

            <div className="p-5">

              <div className="flex items-start gap-3">

                <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5 text-rose-400" />
                </div>

                <div className="min-w-0">

                  <h3 className="text-sm font-semibold text-slate-100">
                    Delete column?
                  </h3>

                  <p className="mt-1.5 text-xs leading-5 text-slate-400">
                    Delete
                    <span className="mx-1 font-semibold text-slate-200">
                      "{deleteColumn.name}"
                    </span>
                    from this table?
                  </p>

                  <p className="mt-2 text-[10px] leading-4 text-slate-500">
                    This will also remove the column
                    values from all existing rows.
                  </p>

                </div>

              </div>

            </div>

            <div className="px-5 py-3 border-t border-slate-800 bg-slate-950/50 flex items-center justify-end gap-2">

              <button
                type="button"
                onClick={() =>
                  setDeleteColumn(null)
                }
                className="h-8 px-3 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={
                  confirmDeleteColumn
                }
                className="h-8 px-3 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-medium flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete Column
              </button>

            </div>

          </div>

        </div>
      )}

      {/* ITEM SELECTOR */}
      <ItemSelector
        isOpen={
          itemSelectorOpen
        }
        onClose={() =>
          setItemSelectorOpen(false)
        }
        onAddItems={
          handleAddSelectedItems
        }
      />
    </>
  );
};