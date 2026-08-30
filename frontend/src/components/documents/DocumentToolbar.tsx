import React from 'react';
import { Undo2, Redo2, Eye, Save, CheckCircle, AlertCircle } from 'lucide-react';
import { useDocumentStore } from '../../stores/documentStore';
import { TableBuilder } from './TableBuilder';
import { documentService } from '../../services/documentService';
import { toast } from 'sonner';

interface DocumentToolbarProps {
  onOpenPdfPreview: () => void;
}

export const DocumentToolbar: React.FC<DocumentToolbarProps> = ({ onOpenPdfPreview }) => {
  const { activeDocument, setActiveDocument, updateActiveDocument, undo, redo, saveStatus, setSaveStatus } = useDocumentStore();

  if (!activeDocument) return null;

  const handleSave = async () => {
    setSaveStatus('saving');
    try {
      const savedDocument = await documentService.updateDocument(activeDocument.id, activeDocument);
      setActiveDocument(savedDocument);
      setSaveStatus('saved');
      toast.success('Document section saved');
    } catch (e) {
      setSaveStatus('error');
      toast.error('Failed to save document section');
    }
  };

  const handleBuildTable = (rows: number, cols: number) => {
    const newTable = {
      name: `Table (${rows}x${cols})`,
      sort_order: activeDocument.tables.length,
      row_count: rows,
      col_count: cols,
      columns: Array.from({ length: cols }).map((_, c) => ({
        name: c === 0 ? 'Item / Description' : c === 1 ? 'Quantity' : c === 2 ? 'Rate' : `Col ${c + 1}`,
        col_type: (c === 1 || c === 2) ? 'number' : 'text',
        width: 140,
        alignment: c === 0 ? 'left' : 'right',
        sort_order: c
      })),
      rows: Array.from({ length: rows }).map((_, r) => ({
        position: r,
        cell_data: { 'Item / Description': `Item ${r + 1}`, 'Quantity': 1, 'Rate': 100, 'Amount': 100 }
      }))
    };

    updateActiveDocument({
      tables: [...activeDocument.tables, newTable as any]
    });
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-2 px-3 flex flex-wrap items-center justify-between gap-3 shadow-lg">
      <div className="flex items-center gap-2">
        <TableBuilder onBuild={handleBuildTable} />

        <div className="h-4 w-[1px] bg-slate-800" />

        <button
          onClick={undo}
          title="Undo (Ctrl Z)"
          className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-200 transition-colors"
        >
          <Undo2 className="w-4 h-4" />
        </button>

        <button
          onClick={redo}
          title="Redo (Ctrl Shift Z)"
          className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-200 transition-colors"
        >
          <Redo2 className="w-4 h-4" />
        </button>

        <div className="h-4 w-[1px] bg-slate-800" />

        <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-slate-950 border border-slate-800 text-[10px] text-slate-400">
          {saveStatus === 'error' ? (
            <AlertCircle className="w-3 h-3 text-rose-400" />
          ) : (
            <CheckCircle className={`w-3 h-3 ${saveStatus === 'saved' ? 'text-emerald-400' : 'text-amber-400'} ${saveStatus === 'saving' ? 'animate-spin' : ''}`} />
          )}
          <span>{saveStatus === 'saved' ? 'Saved' : saveStatus === 'error' ? 'Save failed' : saveStatus === 'saving' ? 'Saving...' : 'Unsaved'}</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={handleSave}
          className="h-8 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/60 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors"
        >
          <Save className="w-3.5 h-3.5 text-emerald-400" />
          <span>Save</span>
        </button>

        <button
          onClick={onOpenPdfPreview}
          className="h-8 px-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-medium flex items-center gap-1.5 shadow-md shadow-indigo-600/20 transition-colors"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>PDF Preview & Print</span>
        </button>
      </div>
    </div>
  );
};
