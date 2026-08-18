import React, { useState } from 'react';
import { useDocumentStore } from '../../stores/documentStore';
import { ClientInfoForm } from './ClientInfoForm';
import { DocumentToolbar } from './DocumentToolbar';
import { SpreadsheetTable } from './SpreadsheetTable';
import { CalculationSummary } from './CalculationSummary';
import { PdfPreviewModal } from '../pdf/PdfPreviewModal';
import { FileText, Plus } from 'lucide-react';
import { documentService } from '../../services/documentService';
import { toast } from 'sonner';

export const DocumentWorkspace: React.FC = () => {
  const { activeDocument, documents, setDocuments, setActiveDocument } = useDocumentStore();
  const [pdfModalOpen, setPdfModalOpen] = useState(false);

  if (!activeDocument) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
          <FileText className="w-8 h-8" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-slate-100">No Document Section Selected</h2>
          <p className="text-xs text-slate-400 max-w-sm mt-1">Select a section from the left sidebar or create a new invoice to get started.</p>
        </div>
        <button
          onClick={async () => {
            try {
              const doc = await documentService.createDocument('Invoice');
              setDocuments([doc, ...documents]);
              setActiveDocument(doc);
              toast.success('Created new Invoice section');
            } catch (e) {
              toast.error('Failed to create section');
            }
          }}
          className="h-10 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-xl flex items-center gap-2 shadow-lg shadow-indigo-600/20"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Invoice</span>
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto p-4 md:p-6 space-y-6">
      {/* Title & Section Header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
        <div className="space-y-1">
          <span className="text-[10px] font-semibold tracking-wider text-indigo-400 uppercase bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
            {activeDocument.document_type} Section #{activeDocument.document_number}
          </span>
          <input
            type="text"
            value={activeDocument.title}
            onChange={(e) => useDocumentStore.getState().updateActiveDocument({ title: e.target.value })}
            className="text-xl font-bold text-slate-100 bg-transparent outline-none border-b border-transparent hover:border-slate-700 focus:border-indigo-500 transition-colors w-full"
          />
        </div>
      </div>

      {/* Part 1: Client Information Form */}
      <ClientInfoForm />

      {/* Document Action Toolbar */}
      <DocumentToolbar onOpenPdfPreview={() => setPdfModalOpen(true)} />

      {/* Part 2: Dynamic Document Tables */}
      <div className="space-y-6">
        {activeDocument.tables.map((table, idx) => (
          <SpreadsheetTable key={table.id || idx} table={table} />
        ))}
      </div>

      {/* Financial Calculations & Payment Tracking */}
      <CalculationSummary />

      {/* PDF Modal */}
      <PdfPreviewModal
        documentId={activeDocument.id}
        documentTitle={activeDocument.title}
        isOpen={pdfModalOpen}
        onClose={() => setPdfModalOpen(false)}
      />
    </div>
  );
};
