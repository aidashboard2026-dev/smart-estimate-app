import React, { useState } from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown, Box } from 'lucide-react';
import { useDocumentStore } from '../../stores/documentStore';
import { DocumentTable, DocumentRow } from '../../types/document';
import { ItemSelector } from './ItemSelector';
import { Item } from '../../types/item';

interface SpreadsheetTableProps {
  table: DocumentTable;
}

export const SpreadsheetTable: React.FC<SpreadsheetTableProps> = ({ table }) => {
  const { activeDocument, updateActiveDocument } = useDocumentStore();
  const [editingCell, setEditingCell] = useState<{ rowIdx: number; colName: string } | null>(null);
  const [editValue, setEditValue] = useState('');
  const [itemSelectorOpen, setItemSelectorOpen] = useState(false);

  if (!activeDocument) return null;

  const handleCellDoubleClick = (rowIdx: number, colName: string, val: any) => {
    setEditingCell({ rowIdx, colName });
    setEditValue(val ?? '');
  };

  const handleSaveCell = (rowIdx: number, colName: string) => {
    if (!editingCell) return;
    const updatedTables = activeDocument.tables.map(t => {
      if (t.id === table.id || (!t.id && t.name === table.name)) {
        const updatedRows = [...t.rows];
        const targetRow = { ...updatedRows[rowIdx] };
        targetRow.cell_data = { ...targetRow.cell_data, [colName]: editValue };

        // Recalculate amount line if rate or quantity changes
        if (colName === 'Rate' || colName === 'Quantity' || colName === 'rate' || colName === 'quantity') {
          const r = parseFloat(targetRow.cell_data['Rate'] || targetRow.cell_data['rate'] || 0);
          const q = parseFloat(targetRow.cell_data['Quantity'] || targetRow.cell_data['quantity'] || 1);
          targetRow.cell_data['Amount'] = (r * q).toFixed(2);
        }

        updatedRows[rowIdx] = targetRow;
        return { ...t, rows: updatedRows };
      }
      return t;
    });

    // Calculate document subtotal & total
    let newSubtotal = 0;
    updatedTables.forEach(t => {
      t.rows.forEach(r => {
        const amt = parseFloat(r.cell_data['Amount'] || r.cell_data['amount'] || 0);
        newSubtotal += amt;
      });
    });

    const newTotal = Math.max(0, newSubtotal - activeDocument.discount_amount) + activeDocument.tax_amount;

    updateActiveDocument({
      tables: updatedTables,
      subtotal: newSubtotal,
      total_amount: newTotal,
      balance_amount: Math.max(0, newTotal - activeDocument.paid_amount)
    });

    setEditingCell(null);
  };

  const handleAddRow = () => {
    const newRow: DocumentRow = {
      position: table.rows.length,
      cell_data: { 'S.No': table.rows.length + 1, 'Item / Description': 'New Line Item', 'Quantity': 1, 'Rate': 0, 'Amount': 0 }
    };
    const updatedTables = activeDocument.tables.map(t => {
      if (t.id === table.id || (!t.id && t.name === table.name)) {
        return { ...t, rows: [...t.rows, newRow] };
      }
      return t;
    });
    updateActiveDocument({ tables: updatedTables });
  };

  const handleDeleteRow = (rowIdx: number) => {
    const updatedTables = activeDocument.tables.map(t => {
      if (t.id === table.id || (!t.id && t.name === table.name)) {
        const remaining = t.rows.filter((_, idx) => idx !== rowIdx).map((r, i) => ({
          ...r,
          position: i,
          cell_data: { ...r.cell_data, 'S.No': i + 1 }
        }));
        return { ...t, rows: remaining };
      }
      return t;
    });
    updateActiveDocument({ tables: updatedTables });
  };

  const handleMoveRow = (rowIdx: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? rowIdx - 1 : rowIdx + 1;
    if (targetIdx < 0 || targetIdx >= table.rows.length) return;

    const updatedRows = [...table.rows];
    const temp = updatedRows[rowIdx];
    updatedRows[rowIdx] = updatedRows[targetIdx];
    updatedRows[targetIdx] = temp;

    // Recalculate S.No positions dynamically
    const reindexed = updatedRows.map((r, i) => ({
      ...r,
      position: i,
      cell_data: { ...r.cell_data, 'S.No': i + 1 }
    }));

    const updatedTables = activeDocument.tables.map(t => (
      t.id === table.id || (!t.id && t.name === table.name) ? { ...t, rows: reindexed } : t
    ));
    updateActiveDocument({ tables: updatedTables });
  };

  const handleAddSelectedItems = (selectedItems: Item[]) => {
    const newRows: DocumentRow[] = selectedItems.map((item, idx) => {
      const rate = Number(item.rate ?? 0);
      return {
        position: table.rows.length + idx,
        item_id: item.id,
        cell_data: {
          'S.No': table.rows.length + idx + 1,
          'Item / Description': item.name,
          'Quantity': 1,
          'Rate': rate,
          'Tax': `${item.tax_rate}%`,
          'Amount': rate.toFixed(2)
        }
      };
    });

    const updatedTables = activeDocument.tables.map(t => {
      if (t.id === table.id || (!t.id && t.name === table.name)) {
        return { ...t, rows: [...t.rows, ...newRows] };
      }
      return t;
    });
    updateActiveDocument({ tables: updatedTables });
  };

  return (
    <div className="space-y-3">
      {/* Table Toolbar */}
      <div className="flex items-center justify-between">
        <h4 className="font-semibold text-xs text-slate-200 uppercase tracking-wider">{table.name}</h4>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setItemSelectorOpen(true)}
            className="h-7 px-2.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors"
          >
            <Box className="w-3.5 h-3.5" />
            <span>Add Items</span>
          </button>

          <button
            onClick={handleAddRow}
            className="h-7 px-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Row</span>
          </button>
        </div>
      </div>

      {/* Spreadsheet DOM Table */}
      <div className="overflow-x-auto border border-slate-800 rounded-2xl bg-slate-900/80 glass-card">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-950 border-b border-slate-800">
              <th className="w-10 px-3 py-2 text-center text-[11px] font-semibold text-slate-400">#</th>
              {table.columns.map((col) => (
                <th
                  key={col.name}
                  style={{ width: col.width ? `${col.width}px` : 'auto' }}
                  className="px-3 py-2 text-[11px] font-semibold text-slate-300 uppercase tracking-wider border-r border-slate-800/60 last:border-r-0"
                >
                  {col.name}
                </th>
              ))}
              <th className="w-20 px-2 py-2 text-center text-[11px] font-semibold text-slate-400">Actions</th>
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, rIdx) => (
              <tr
                key={rIdx}
                className="border-b border-slate-800/60 hover:bg-slate-800/40 transition-colors group"
              >
                <td className="px-3 py-2 text-center text-xs font-mono text-slate-500 bg-slate-950/40">
                  {rIdx + 1}
                </td>

                {table.columns.map((col) => {
                  const isEditing = editingCell?.rowIdx === rIdx && editingCell?.colName === col.name;
                  const cellVal = row.cell_data[col.name] ?? '';

                  return (
                    <td
                      key={col.name}
                      onDoubleClick={() => handleCellDoubleClick(rIdx, col.name, cellVal)}
                      className="px-3 py-1.5 border-r border-slate-800/40 last:border-r-0 text-xs text-slate-200 relative cursor-cell"
                    >
                      {isEditing ? (
                        <input
                          type="text"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveCell(rIdx, col.name);
                            if (e.key === 'Escape') setEditingCell(null);
                          }}
                          onBlur={() => handleSaveCell(rIdx, col.name)}
                          autoFocus
                          className="w-full bg-indigo-950 border border-indigo-500 rounded px-1.5 py-0.5 text-xs text-white outline-none shadow-inner"
                        />
                      ) : (
                        <span className="block truncate">{cellVal}</span>
                      )}
                    </td>
                  );
                })}

                {/* Actions per row */}
                <td className="px-2 py-1.5 text-center">
                  <div className="flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleMoveRow(rIdx, 'up')}
                      disabled={rIdx === 0}
                      className="p-1 hover:text-indigo-400 disabled:opacity-30"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleMoveRow(rIdx, 'down')}
                      disabled={rIdx === table.rows.length - 1}
                      className="p-1 hover:text-indigo-400 disabled:opacity-30"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteRow(rIdx)}
                      className="p-1 text-slate-500 hover:text-rose-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ItemSelector
        isOpen={itemSelectorOpen}
        onClose={() => setItemSelectorOpen(false)}
        onAddItems={handleAddSelectedItems}
      />
    </div>
  );
};
