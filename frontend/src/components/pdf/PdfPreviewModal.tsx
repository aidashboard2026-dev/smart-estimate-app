import React, { useState } from 'react';
import { X, Download, Printer } from 'lucide-react';
import { pdfService } from '../../services/pdfService';
import { toast } from 'sonner';

interface PdfPreviewModalProps {
  documentId: string;
  documentTitle: string;
  isOpen: boolean;
  onClose: () => void;
}

export const PdfPreviewModal: React.FC<PdfPreviewModalProps> = ({
  documentId,
  documentTitle,
  isOpen,
  onClose,
}) => {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    if (!isOpen || !documentId) return;

    let objectUrl: string | null = null;

    setPdfUrl(null);
    setLoading(true);

    console.log('PDF GENERATION START:', documentId);

    pdfService
      .generatePdf(documentId)
      .then((blob) => {
        console.log('PDF RESPONSE:', {
          size: blob.size,
          type: blob.type,
        });

        if (!blob || blob.size === 0) {
          throw new Error('PDF blob is empty');
        }

        objectUrl = URL.createObjectURL(blob);

        console.log('PDF OBJECT URL:', objectUrl);

        setPdfUrl(objectUrl);
      })
      .catch((error) => {
        console.error('PDF GENERATION ERROR:', error);
        toast.error('Failed to generate PDF');
      })
      .finally(() => {
        setLoading(false);
      });

    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [isOpen, documentId]);

  if (!isOpen) return null;

  const handleDownload = () => {
    if (!pdfUrl) return;

    const a = document.createElement('a');
    a.href = pdfUrl;
    a.download = documentTitle.replace(/\s+/g, '_') + '.pdf';

    document.body.appendChild(a);
    a.click();
    a.remove();

    toast.success('Downloaded PDF document');
  };

  const handlePrint = () => {
    if (!pdfUrl) return;

    const iframe = document.createElement('iframe');

    iframe.style.position = 'fixed';
    iframe.style.width = '1px';
    iframe.style.height = '1px';
    iframe.style.opacity = '0';
    iframe.style.border = '0';

    iframe.src = pdfUrl;

    document.body.appendChild(iframe);

    iframe.onload = () => {
      setTimeout(() => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      }, 300);
    };
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="w-full max-w-4xl h-[90vh] bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col">

        <div className="p-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-xs text-slate-100">
              {documentTitle} - Official PDF Document
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownload}
              disabled={!pdfUrl}
              className="h-8 px-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>

            <button
              onClick={handlePrint}
              disabled={!pdfUrl}
              className="h-8 px-3 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 border border-slate-700 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors "
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-slate-950 p-4 flex items-center justify-center overflow-auto  ">
          {loading ? (
            <div className="text-center space-y-3">
              <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs text-slate-400 ">
                Rendering document PDF layout...
              </p>
            </div>
          ) : pdfUrl ? (
            <object
              data={pdfUrl}
              type="application/pdf"
              className="w-full h-full rounded-xl border border-slate-800 shadow-2xl bg-white"
            >
              <div className="flex h-full items-center justify-center text-center">
                <div>
                  <p className="text-sm text-slate-400 mb-3">
                    PDF Preview is not available in this browser.
                  </p>

                  <button
                    onClick={handleDownload}
                    className="h-9 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-medium"
                  >
                    Download PDF
                  </button>
                </div>
              </div>
            </object>
          ) : (
            <div className="text-xs text-slate-500 text-center">
              PDF Preview unavailable.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};