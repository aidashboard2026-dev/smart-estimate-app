import React from 'react';
import { X, FileText, Box, Layers, Settings, Plus, Users, Tag } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { useUIStore } from '../../stores/uiStore';
import { useDocumentStore } from '../../stores/documentStore';
import { documentService } from '../../services/documentService';
import { toast } from 'sonner';

export const MobileDrawer: React.FC = () => {
  const { mobileDrawerOpen, toggleMobileDrawer, setActiveTab } = useUIStore();
  const { documents, setDocuments, setActiveDocument } = useDocumentStore();
  const { businessContext } = useAuthStore();

  if (!mobileDrawerOpen) return null;

  const handleCreateNew = async () => {
    toggleMobileDrawer();
    try {
      const doc = await documentService.createDocument('Invoice');
      setDocuments([doc, ...documents]);
      setActiveDocument(doc);
      setActiveTab('workspace');
      toast.success('Created new Invoice section');
    } catch (e) {
      toast.error('Failed to create document');
    }
  };

  return (
    <div className="fixed inset-0 z-50 md:hidden flex">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={toggleMobileDrawer} />

      {/* Content Drawer */}
      <div className="relative w-4/5 max-w-xs bg-slate-900 h-full border-r border-slate-800 flex flex-col p-4 z-10 animate-in slide-in-from-left duration-200">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-400" />
            <span className="font-bold text-white text-base">DocuPrime</span>
          </div>
          <button onClick={toggleMobileDrawer} className="p-1 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <button
          onClick={handleCreateNew}
          className="mt-4 w-full h-10 bg-indigo-600 text-white font-medium rounded-lg text-xs flex items-center justify-center gap-2 shadow-lg"
        >
          <Plus className="w-4 h-4" />
          <span>New Invoice Section</span>
        </button>


        <div className="flex-1 overflow-y-auto mt-4 space-y-1">
          <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-2 pb-1">
            Navigation
          </div>

          <button
            onClick={() => { setActiveTab('dashboard'); toggleMobileDrawer(); }}
            className="w-full px-3 py-2.5 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 flex items-center gap-2.5"
          >
            <FileText className="w-4 h-4 text-indigo-400" />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => { setActiveTab('items'); toggleMobileDrawer(); }}
            className="w-full px-3 py-2.5 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 flex items-center gap-2.5"
          >
            <Box className="w-4 h-4 text-emerald-400" />
            <span>Items Inventory</span>
          </button>

          <button
            onClick={() => { setActiveTab('clients'); toggleMobileDrawer(); }}
            className="w-full px-3 py-2.5 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 flex items-center gap-2.5"
          >
            <Layers className="w-4 h-4 text-amber-400" />
            <span>Customers & Clients</span>
          </button>

          <button
            onClick={() => { setActiveTab('offers'); toggleMobileDrawer(); }}
            className="w-full px-3 py-2.5 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 flex items-center gap-2.5"
          >
            <Tag className="w-4 h-4 text-indigo-400" />
            <span>Offers</span>
          </button>

          {businessContext?.role === 'owner' && (
            <>
              <button
                onClick={() => { setActiveTab('staff-management'); toggleMobileDrawer(); }}
                className="w-full px-3 py-2.5 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 flex items-center gap-2.5"
              >
                <Users className="w-4 h-4 text-indigo-400" />
                <span>Staff Management</span>
              </button>

              <button
                onClick={() => { setActiveTab('settings'); toggleMobileDrawer(); }}
                className="w-full px-3 py-2.5 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 flex items-center gap-2.5"
              >
                <Settings className="w-4 h-4 text-slate-400" />
                <span>Business Settings</span>
              </button>
            </>
          )}

          {businessContext?.role === 'staff' && (
            <button
              onClick={() => { setActiveTab('staff-settings'); toggleMobileDrawer(); }}
              className="w-full px-3 py-2.5 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 flex items-center gap-2.5"
            >
              <Settings className="w-4 h-4 text-slate-400" />
              <span>Staff Settings</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
