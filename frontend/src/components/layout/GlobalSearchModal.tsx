import React, { useState, useEffect } from 'react';
import { Search, FileText, User, Box, X } from 'lucide-react';
import { useUIStore } from '../../stores/uiStore';
import { useDocumentStore } from '../../stores/documentStore';
import { api } from '../../services/api';

export const GlobalSearchModal: React.FC = () => {
  const { searchOpen, setSearchOpen, setActiveTab } = useUIStore();
  const { setActiveDocument } = useDocumentStore();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{ documents: any[]; clients: any[]; items: any[] }>({
    documents: [],
    clients: [],
    items: [],
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setSearchOpen]);

  useEffect(() => {
    if (!query.trim()) {
      setResults({ documents: [], clients: [], items: [] });
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.get(`/search?q=${encodeURIComponent(query)}`);
        setResults(res.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [query]);

  if (!searchOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Search Header Input */}
        <div className="p-3 border-b border-slate-800 flex items-center gap-3">
          <Search className="w-5 h-5 text-indigo-400 shrink-0 ml-1" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search sections, client name, phone, email, GST, SKU..."
            className="w-full bg-transparent text-slate-100 text-sm outline-none placeholder:text-slate-500"
            autoFocus
          />
          {query && (
            <button onClick={() => setQuery('')} className="p-1 text-slate-500 hover:text-slate-300">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Results Body */}
        <div className="max-h-96 overflow-y-auto p-3 space-y-4">
          {loading ? (
            <div className="py-8 text-center text-xs text-slate-400">Searching business records...</div>
          ) : !query.trim() ? (
            <div className="py-8 text-center text-xs text-slate-500">
              Type to search sections, customers, or inventory items...
            </div>
          ) : results.documents.length === 0 && results.clients.length === 0 && results.items.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">No matching business records found.</div>
          ) : (
            <>
              {/* Documents */}
              {results.documents.length > 0 && (
                <div>
                  <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2 px-1">
                    Document Sections ({results.documents.length})
                  </div>
                  <div className="space-y-1">
                    {results.documents.map((doc) => (
                      <div
                        key={doc.id}
                        onClick={async () => {
                          setSearchOpen(false);
                          const fullDoc = await api.get(`/documents/${doc.id}`);
                          setActiveDocument(fullDoc.data);
                          setActiveTab('workspace');
                        }}
                        className="p-2.5 rounded-lg bg-slate-800/40 hover:bg-indigo-600/20 border border-slate-700/40 cursor-pointer flex items-center justify-between transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          <FileText className="w-4 h-4 text-indigo-400" />
                          <div>
                            <div className="text-xs font-medium text-slate-200">{doc.title}</div>
                            <div className="text-[10px] text-slate-400">{doc.document_type} #{doc.document_number} {doc.client_name ? `• ${doc.client_name}` : ''}</div>
                          </div>
                        </div>
                        <span className="text-xs font-semibold text-indigo-400">₹{Number(doc.total_amount ?? 0).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Clients */}
              {results.clients.length > 0 && (
                <div>
                  <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2 px-1">
                    Customers & Clients ({results.clients.length})
                  </div>
                  <div className="space-y-1">
                    {results.clients.map((c) => (
                      <div
                        key={c.id}
                        onClick={() => { setSearchOpen(false); setActiveTab('clients'); }}
                        className="p-2.5 rounded-lg bg-slate-800/40 hover:bg-slate-800 border border-slate-700/40 cursor-pointer flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2.5">
                          <User className="w-4 h-4 text-amber-400" />
                          <div>
                            <div className="text-xs font-medium text-slate-200">{c.name}</div>
                            <div className="text-[10px] text-slate-400">{c.phone || c.email || c.gst_number || 'Client Record'}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Items */}
              {results.items.length > 0 && (
                <div>
                  <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2 px-1">
                    Inventory Items ({results.items.length})
                  </div>
                  <div className="space-y-1">
                    {results.items.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => { setSearchOpen(false); setActiveTab('items'); }}
                        className="p-2.5 rounded-lg bg-slate-800/40 hover:bg-slate-800 border border-slate-700/40 cursor-pointer flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2.5">
                          <Box className="w-4 h-4 text-emerald-400" />
                          <div>
                            <div className="text-xs font-medium text-slate-200">{item.name}</div>
                            <div className="text-[10px] text-slate-400">SKU: {item.sku || 'N/A'} • Unit: {item.unit}</div>
                          </div>
                        </div>
                        <span className="text-xs font-semibold text-emerald-400">₹{Number(item.rate ?? 0).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
