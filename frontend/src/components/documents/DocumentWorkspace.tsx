import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import { FileText, Plus } from 'lucide-react';
import { toast } from 'sonner';

import { useDocumentStore } from '../../stores/documentStore';

import { ClientInfoForm } from './ClientInfoForm';
import { DocumentToolbar } from './DocumentToolbar';
import { SpreadsheetTable } from './SpreadsheetTable';
import { CalculationSummary } from './CalculationSummary';

import { PdfPreviewModal } from '../pdf/PdfPreviewModal';

import { documentService } from '../../services/documentService';


/*
 * ============================================================
 * DOCUMENT WORKSPACE
 * ============================================================
 *
 * Responsibilities:
 *
 * 1. Display the active document.
 * 2. Protect the UI from incomplete/temporary server data.
 * 3. Render document tables safely.
 * 4. Handle document auto-save.
 * 5. Open PDF preview.
 *
 * IMPORTANT:
 * The workspace must never assume that nested API data exists
 * during the first render after a server update.
 * ============================================================
 */

export const DocumentWorkspace: React.FC = () => {
  const {
    activeDocument,
    documents,
    setDocuments,
    setActiveDocument,
  } = useDocumentStore();

  const [pdfModalOpen, setPdfModalOpen] =
    useState(false);

  const saveTimerRef =
    useRef<ReturnType<typeof setTimeout> | null>(null);


  /*
   * ============================================================
   * AUTO SAVE
   * ============================================================
   */

  const saveDocument = useCallback(
    async (): Promise<boolean> => {
      const current =
        useDocumentStore.getState().activeDocument;

      if (!current) {
        return false;
      }

      useDocumentStore
        .getState()
        .setSaveStatus('saving');

      try {
        /*
         * Save the current Zustand document.
         *
         * Do not replace the local document with the
         * response here. The editor already owns the latest
         * UI state.
         */
        await documentService.updateDocument(
          current.id,
          current
        );

        useDocumentStore
          .getState()
          .setSaveStatus('saved');

        return true;
      } catch (error) {
        console.error(
          'Auto-save failed:',
          error
        );

        useDocumentStore
          .getState()
          .setSaveStatus('error');

        return false;
      }
    },
    []
  );


  /*
   * ============================================================
   * AUTO SAVE TIMER
   * ============================================================
   */

  useEffect(() => {
    if (!activeDocument) {
      return;
    }

    const saveStatus =
      useDocumentStore
        .getState()
        .saveStatus;

    if (saveStatus !== 'unsaved') {
      return;
    }

    if (saveTimerRef.current) {
      clearTimeout(
        saveTimerRef.current
      );
    }

    saveTimerRef.current =
      setTimeout(() => {
        void saveDocument();
      }, 800);

    return () => {
      if (saveTimerRef.current) {
        clearTimeout(
          saveTimerRef.current
        );

        saveTimerRef.current = null;
      }
    };
  }, [
    activeDocument,
    saveDocument,
  ]);


  /*
   * ============================================================
   * NO ACTIVE DOCUMENT
   * ============================================================
   */

  if (!activeDocument) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">

        <div className="w-16 h-16 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
          <FileText className="w-8 h-8" />
        </div>

        <div>
          <h2 className="text-base font-semibold text-slate-100">
            No Document Section Selected
          </h2>

          <p className="text-xs text-slate-400 max-w-sm mt-1">
            Select a section from the left sidebar or create
            a new invoice to get started.
          </p>
        </div>

        <button
          onClick={async () => {
            try {
              const doc =
                await documentService.createDocument(
                  'Invoice'
                );

              setDocuments([
                doc,
                ...documents,
              ]);

              setActiveDocument(doc);

              toast.success(
                'Created new Invoice section'
              );
            } catch (error) {
              console.error(
                'Failed to create invoice:',
                error
              );

              toast.error(
                'Failed to create section'
              );
            }
          }}
          className="h-10 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-xl flex items-center gap-2 shadow-lg shadow-indigo-600/20"
        >
          <Plus className="w-4 h-4" />

          <span>
            Create New Invoice
          </span>
        </button>
      </div>
    );
  }


  /*
   * ============================================================
   * SAFE DOCUMENT DATA
   * ============================================================
   *
   * Backend data can briefly arrive without nested arrays while
   * Zustand is being updated.
   *
   * Normalize them here so the rendering layer always receives
   * valid arrays.
   */

  const documentTables =
    Array.isArray(
      activeDocument.tables
    )
      ? activeDocument.tables
      : [];


  /*
   * ============================================================
   * MAIN WORKSPACE
   * ============================================================
   */

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto p-4 md:p-6 space-y-6">

      {/* ======================================================
          TITLE / SECTION HEADER
          ====================================================== */}

      <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">

        <div className="space-y-1">

          <span className="text-[10px] font-semibold tracking-wider text-indigo-400 uppercase bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
            {activeDocument.document_type}

            {' '}

            Section #

            {activeDocument.document_number}
          </span>

          <input
            type="text"
            value={
              activeDocument.title ?? ''
            }
            onChange={(event) => {
              useDocumentStore
                .getState()
                .updateActiveDocument({
                  title:
                    event.target.value,
                });
            }}
            className="text-xl font-bold text-slate-100 bg-transparent outline-none border-b border-transparent hover:border-slate-700 focus:border-indigo-500 transition-colors w-full"
          />

        </div>

      </div>


      {/* ======================================================
          CLIENT INFORMATION
          ====================================================== */}

      <ClientInfoForm />


      {/* ======================================================
          DOCUMENT TOOLBAR
          ====================================================== */}

      <DocumentToolbar
        onSave={saveDocument}
        onOpenPdfPreview={() =>
          setPdfModalOpen(true)
        }
      />


      {/* ======================================================
          DOCUMENT TABLES
          ====================================================== */}

      <div className="space-y-6">

        {documentTables.length > 0 ? (
          documentTables.map(
            (table, index) => {

              /*
               * A malformed table should not crash the entire
               * workspace.
               */

              if (!table) {
                return null;
              }

              return (
                <SpreadsheetTable
                  key={
                    table.id ??
                    `document-table-${index}`
                  }
                  table={table}
                />
              );
            }
          )
        ) : (
          <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-6 text-center">

            <FileText className="w-6 h-6 mx-auto mb-2 text-slate-500" />

            <p className="text-xs text-slate-400">
              No item table available yet.
            </p>

          </div>
        )}

      </div>


      {/* ======================================================
          CALCULATION SUMMARY
          ====================================================== */}

      <CalculationSummary />


      {/* ======================================================
          PDF PREVIEW
          ====================================================== */}

      <PdfPreviewModal
        documentId={
          activeDocument.id
        }

        documentTitle={
          activeDocument.title ?? ''
        }

        isOpen={
          pdfModalOpen
        }

        onClose={() =>
          setPdfModalOpen(false)
        }
      />

    </div>
  );
};
