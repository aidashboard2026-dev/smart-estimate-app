import React, { useState, useEffect, useRef } from 'react';
import {
  FileText, Plus, Search, Layers, Box, Settings, User,
  ChevronDown, Pin, Archive, Tag, Trash2, Copy, Edit3,
  Sparkles, LogOut, ChevronUp
} from 'lucide-react';

import { useAuthStore } from '../../stores/authStore';
import { useUIStore } from '../../stores/uiStore';
import { useDocumentStore } from '../../stores/documentStore';
import { documentService } from '../../services/documentService';
import { DocumentType } from '../../types/document';
import { toast } from 'sonner';

const DOCUMENT_TYPES: DocumentType[] = [
  'Invoice', 'Quotation', 'Estimate', 'Receipt',
  'Purchase Order', 'Delivery Note', 'Credit Note', 'Debit Note', 'Custom Document'
];

export const Sidebar: React.FC = () => {
  const { sidebarOpen, searchOpen, setSearchOpen, setAiPanelOpen, activeTab, setActiveTab } = useUIStore();
  const { documents, activeDocument, setDocuments, setActiveDocument } = useDocumentStore();
  const [newSectionOpen, setNewSectionOpen] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameTitle, setRenameTitle] = useState('');

  const handleSelectDocument = async (doc: any) => {
    try {
      const fullDocument = await documentService.getDocument(doc.id);
      setActiveDocument(fullDocument);
      setActiveTab('workspace');
    } catch (error) {
      console.error('Failed to load document:', error);
      toast.error('Failed to load document');
    }
  };

  const handleCreateSection = async (type: DocumentType) => {
    setNewSectionOpen(false);
    try {
      const doc = await documentService.createDocument(type);
      setDocuments([doc, ...documents]);
      setActiveDocument(doc);
      setActiveTab('workspace');
      toast.success(`Created new ${type} section`);
    } catch (e) {
      toast.error('Failed to create new section');
    }
  };

  const handleDuplicate = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const dup = await documentService.duplicateDocument(id);
      setDocuments([dup, ...documents]);
      setActiveDocument(dup);
      toast.success('Section duplicated');
    } catch (e) {
      toast.error('Failed to duplicate section');
    }
  };

  const handlePin = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const updated = await documentService.togglePin(id);
      setDocuments(documents.map(d => d.id === id ? updated : d));
      toast.success(updated.is_pinned ? 'Section pinned' : 'Section unpinned');
    } catch (e) {
      toast.error('Failed to update pin state');
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this section?')) return;
    try {
      await documentService.deleteDocument(id);
      setDocuments(documents.filter(d => d.id !== id));
      if (activeDocument?.id === id) {
        setActiveDocument(null);
      }
      toast.success('Section deleted');
    } catch (e) {
      toast.error('Failed to delete section');
    }
  };

  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setSearchOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSearchOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [setSearchOpen]);

  const handleStartRename = (doc: any, e: React.MouseEvent) => {
    e.stopPropagation();
    setRenamingId(doc.id);
    setRenameTitle(doc.title);
  };

  const handleSaveRename = async (id: string) => {
    if (!renameTitle.trim()) return setRenamingId(null);
    try {
      const updated = await documentService.updateDocument(id, { title: renameTitle });
      setDocuments(documents.map(d => d.id === id ? updated : d));
      if (activeDocument?.id === id) setActiveDocument(updated);
      setRenamingId(null);
      toast.success('Section renamed');
    } catch (e) {
      toast.error('Failed to rename section');
    }
  };

  const {
    user,
    backendProfile,
    businessContext,
    logout
  } = useAuthStore();

  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const handleAccountLogout = async () => {
    try {
      await logout();
      setAccountMenuOpen(false);
      toast.success('Logged out successfully');
    } catch (error) {
      toast.error('Logout failed. Please try again.');
    }
  };

  const handleAccountSettings = () => {
    setActiveTab(
      businessContext?.role === 'staff'
        ? 'staff-settings'
        : 'settings'
    );
    setAccountMenuOpen(false);
  };

  if (!sidebarOpen) return null;

  return (
    <aside className="w-64 bg-slate-900/95 border-r border-slate-800 flex flex-col h-screen select-none z-20 transition-all duration-200">
      {/* Brand Header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800/60">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-400 flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-slate-100 text-sm tracking-tight leading-tight">DocuPrime</h1>
            <span className="text-[10px] text-indigo-400 font-medium tracking-wide uppercase">AI SaaS Platform</span>
          </div>
        </div>
        <button
          onClick={() => setAiPanelOpen(true)}
          className="p-1.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 transition-colors"
          title="AI Assistant"
        >
          <Sparkles className="w-4 h-4" />
        </button>
      </div>

      {/* Global Search Button */}
      <div className="p-3" ref={searchRef}>
        <button
          onClick={() => setSearchOpen(true)}
          className="w-full h-9 px-3 bg-slate-800/60 hover:bg-slate-800 border border-slate-700/50 rounded-lg text-slate-400 flex items-center justify-between text-xs transition-all"
        >
          <span className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5" />
            Search sections...
          </span>
          <kbd className="px-1.5 py-0.5 bg-slate-900 border border-slate-700 rounded text-[10px] text-slate-400 font-mono">Ctrl K</kbd>
        </button>
      </div>

      {/* New Section Button & Dropdown */}
      <div className="px-3 pb-3 relative">
        <button
          onClick={() => setNewSectionOpen(!newSectionOpen)}
          className="w-full h-10 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-lg text-xs flex items-center justify-center gap-2 shadow-md shadow-indigo-600/20 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>New Section</span>
          <ChevronDown className={`w-3.5 h-3.5 ml-auto transition-transform ${newSectionOpen ? 'rotate-180' : ''}`} />
        </button>

        {newSectionOpen && (
          <div className="absolute top-14 left-3 right-3 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl py-1 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
            <div className="px-3 py-1.5 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Select Document Type</div>
            {DOCUMENT_TYPES.map(type => (
              <button
                key={type}
                onClick={() => handleCreateSection(type)}
                className="w-full px-3 py-2 text-left text-xs text-slate-200 hover:bg-indigo-600/20 hover:text-indigo-300 flex items-center gap-2 transition-colors"
              >
                <FileText className="w-3.5 h-3.5 text-indigo-400" />
                <span>{type}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Section List */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-4">
        <div>
          <div className="px-2 pb-1.5 flex items-center justify-between text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            <span>Sections</span>
            <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-400">{documents.length}</span>
          </div>

          <div className="space-y-1">
            {documents.length === 0 ? (
              <div className="px-3 py-4 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-lg">
                No sections created yet.<br />Click "+ New Section" above.
              </div>
            ) : (
              documents.map(doc => {
                const isActive = activeDocument?.id === doc.id;
                return (
                  <div
                    key={doc.id}
                    onClick={() => {
                      void handleSelectDocument(doc);
                    }}
                    className={`group relative px-3 py-2 rounded-lg text-xs cursor-pointer flex items-center justify-between transition-all ${isActive
                      ? 'bg-indigo-600/20 border border-indigo-500/40 text-indigo-200 font-medium'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-slate-100'
                      }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <FileText className={`w-4 h-4 shrink-0 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`} />
                      {renamingId === doc.id ? (
                        <input
                          type="text"
                          value={renameTitle}
                          onChange={(e) => setRenameTitle(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleSaveRename(doc.id)}
                          onBlur={() => handleSaveRename(doc.id)}
                          autoFocus
                          className="bg-slate-900 border border-indigo-500 rounded px-1.5 py-0.5 text-xs text-white outline-none w-full"
                          onClick={(e) => e.stopPropagation()}
                        />
                      ) : (
                        <span className="truncate">{doc.title}</span>
                      )}
                      {doc.is_pinned && <Pin className="w-3 h-3 text-amber-400 shrink-0 fill-amber-400" />}
                    </div>

                    {/* Action Toolbar on Hover */}
                    <div className="hidden group-hover:flex items-center gap-1 bg-slate-900/90 backdrop-blur rounded px-1 py-0.5 border border-slate-700/50">
                      <button onClick={(e) => handleStartRename(doc, e)} title="Rename" className="p-1 hover:text-indigo-400">
                        <Edit3 className="w-3 h-3" />
                      </button>
                      <button onClick={(e) => handleDuplicate(doc.id, e)} title="Duplicate" className="p-1 hover:text-indigo-400">
                        <Copy className="w-3 h-3" />
                      </button>
                      <button onClick={(e) => handlePin(doc.id, e)} title="Pin" className="p-1 hover:text-amber-400">
                        <Pin className="w-3 h-3" />
                      </button>
                      <button onClick={(e) => handleDelete(doc.id, e)} title="Delete" className="p-1 hover:text-rose-400">
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>


        {/* Global Navigation Links */}
        <div className="pt-2 border-t border-slate-800 space-y-1">
          {/* Items */}
          <button
            onClick={() => setActiveTab('items')}
            className={`w-full px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2.5 transition-colors ${activeTab === 'items'
                ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
          >
            <Box className="w-4 h-4" />
            <span>Items List</span>
          </button>

          {/* Clients */}
          <button
            onClick={() => setActiveTab('clients')}
            className={`w-full px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2.5 transition-colors ${activeTab === 'clients'
                ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
          >
            <Layers className="w-4 h-4" />
            <span>Customers & Clients</span>
          </button>

          {/* Offers */}
          <button
            type="button"
            onClick={() => setActiveTab('offers')}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${activeTab === 'offers'
                ? 'bg-indigo-600/15 text-indigo-400'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
          >
            <Tag className="h-4 w-4" />
            <span>Offers</span>
          </button>

          {/* Owner Navigation */}
          {businessContext?.role === 'owner' && (
            <>
              <button
                onClick={() => setActiveTab('staff-management')}
                className={`w-full px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2.5 transition-colors ${activeTab === 'staff-management'
                    ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
              >
                <User className="w-4 h-4" />
                <span>Staff Management</span>
              </button>

              <button
                onClick={() => setActiveTab('settings')}
                className={`w-full px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2.5 transition-colors ${activeTab === 'settings'
                    ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
              >
                <Settings className="w-4 h-4" />
                <span>Business Settings</span>
              </button>
            </>
          )}

          {/* Staff Navigation */}
          {businessContext?.role === 'staff' && (
            <button
              onClick={() => setActiveTab('staff-settings')}
              className={`w-full px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2.5 transition-colors ${activeTab === 'staff-settings'
                  ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
            >
              <Settings className="w-4 h-4" />
              <span>Staff Settings</span>
            </button>
          )}
        </div>
      </div>

      {/* Account Footer */}

      {/* Account Footer */}
      <div className="relative p-3 border-t border-slate-800 bg-slate-950/50">

        {/* Account Dropdown */}
        {accountMenuOpen && (
          <div className="absolute bottom-full left-3 right-3 mb-2 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden z-50">

            {/* User Information */}
            <div className="p-4 border-b border-slate-800">
              <div className="flex items-center gap-3">

                {user?.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt="Profile"
                    className="w-11 h-11 rounded-full object-cover border border-slate-700"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-indigo-600/20 flex items-center justify-center text-indigo-400">
                    <User size={22} />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-white truncate">
                    {user?.displayName || 'Smart Estimate User'}
                  </div>

                  <div className="text-xs text-slate-400 truncate">
                    {user?.email || 'No email available'}
                  </div>
                </div>
              </div>
            </div>

            {/* Account Actions */}
            <div className="p-2">

              <button
                type="button"
                onClick={handleAccountSettings}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition"
              >
                <Settings size={17} />
                Account Settings
              </button>

              <div className="h-px bg-slate-800 my-2" />

              <button
                type="button"
                onClick={handleAccountLogout}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-400 hover:bg-red-500/10 transition"
              >
                <LogOut size={17} />
                Sign Out
              </button>

            </div>
          </div>
        )}

        {/* Account Button */}
        <button
          type="button"
          onClick={() => setAccountMenuOpen(!accountMenuOpen)}
          className="w-full flex items-center justify-between rounded-lg p-1.5 hover:bg-slate-800/70 transition"
        >
          <div className="flex items-center gap-2.5 min-w-0">

            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt="User profile"
                className="w-7 h-7 rounded-full object-cover border border-slate-700"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-7 h-7 rounded-full bg-slate-700 flex items-center justify-center text-slate-200">
                <User className="w-4 h-4" />
              </div>
            )}

            <div className="min-w-0 text-left">
              <div className="text-xs font-medium text-slate-200 truncate">
                {user?.displayName ||
                  user?.email?.split('@')[0] ||
                  'Account'}
              </div>

              <div className="text-[10px] text-slate-400 truncate">
                {backendProfile?.role || 'Signed In'}
              </div>
            </div>
          </div>

          {accountMenuOpen ? (
            <ChevronDown size={16} className="text-slate-400" />
          ) : (
            <ChevronUp size={16} className="text-slate-400" />
          )}
        </button>
      </div>
    </aside>
  );
};
