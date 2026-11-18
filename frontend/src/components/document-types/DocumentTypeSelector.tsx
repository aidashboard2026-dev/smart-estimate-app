import React from 'react';
import {
  X,
  FileText,
  Receipt,
  ClipboardList,
  Package,
  Truck,
  RotateCcw,
  Plus,
  FilePlus2,
} from 'lucide-react';

import type { DocumentType } from '../../types/document';
import { DOCUMENT_TEMPLATE_CONFIGS } from '../../config/documentTemplateConfig';

interface DocumentTypeSelectorProps {
  open: boolean;
  selectedItemCount: number;
  onClose: () => void;
  onSelect: (documentType: DocumentType) => void;
}

interface DocumentTypeOption {
  type: DocumentType;
  icon: React.ElementType;
}

const DOCUMENT_TYPE_OPTIONS: DocumentTypeOption[] = [
  {
    type: 'Invoice',
    icon: FileText,
  },
  {
    type: 'Quotation',
    icon: ClipboardList,
  },
  {
    type: 'Estimate',
    icon: FilePlus2,
  },
  {
    type: 'Receipt',
    icon: Receipt,
  },
  {
    type: 'Item List',
    icon: Package,
  },
  {
    type: 'Purchase Order',
    icon: ClipboardList,
  },
  {
    type: 'Delivery Note',
    icon: Truck,
  },
  {
    type: 'Credit Note',
    icon: RotateCcw,
  },
  {
    type: 'Debit Note',
    icon: RotateCcw,
  },
  {
    type: 'Custom Document',
    icon: Plus,
  },
];

export const DocumentTypeSelector: React.FC<
  DocumentTypeSelectorProps
> = ({
  open,
  selectedItemCount,
  onClose,
  onSelect,
}) => {
  if (!open) {
    return null;
  }

  const handleSelect = (documentType: DocumentType) => {
    onSelect(documentType);
  };

  return (
    <div
      className="fixed inset-0 top-0 overflow-auto h-lvh z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-indigo-400" />

              <h2 className="text-base font-semibold text-white">
                Add to Document
              </h2>
            </div>

            <p className="mt-1 text-xs text-slate-400">
              {selectedItemCount} selected item
              {selectedItemCount === 1 ? '' : 's'} — choose
              a document type
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close document type selector"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Document types */}
        <div className="p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {DOCUMENT_TYPE_OPTIONS.map(
              ({ type, icon: Icon }) => {
                const config =
                  DOCUMENT_TEMPLATE_CONFIGS[type];

                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => handleSelect(type)}
                    className="group text-left p-4 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900 hover:border-indigo-500/60 hover:ring-1 hover:ring-indigo-500/30 transition-all duration-200"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center group-hover:bg-indigo-500/20">
                        <Icon className="w-5 h-5 text-indigo-400" />
                      </div>

                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-slate-100 group-hover:text-white">
                          {config.label}
                        </h3>

                        <p className="mt-1 text-[11px] leading-5 text-slate-500">
                          {config.description}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-[10px] text-slate-600">
                        {config.financialDocument
                          ? 'Financial document'
                          : 'Non-financial document'}
                      </span>

                      <span className="text-[10px] text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity">
                        Select →
                      </span>
                    </div>
                  </button>
                );
              },
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-800 bg-slate-900/40">
          <p className="text-[10px] text-slate-500">
            The selected items will be added to the new
            document.
          </p>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default DocumentTypeSelector;