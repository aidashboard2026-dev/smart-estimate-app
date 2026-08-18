import React, { useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { MobileHeader } from './MobileHeader';
import { MobileDrawer } from './MobileDrawer';
import { GlobalSearchModal } from './GlobalSearchModal';
import { DocumentWorkspace } from '../documents/DocumentWorkspace';
import { ItemsList } from '../items/ItemsList';
import { ClientsList } from '../clients/ClientsList';
import { SettingsPage } from '../settings/SettingsPage';
import { Dashboard } from '../dashboard/Dashboard';
import { AiAssistant } from '../ai/AiAssistant';
import { useUIStore } from '../../stores/uiStore';
import { useDocumentStore } from '../../stores/documentStore';
import { documentService } from '../../services/documentService';

export const AppLayout: React.FC = () => {
  const { activeTab } = useUIStore();
  const { setDocuments, setActiveDocument } = useDocumentStore();

  useEffect(() => {
    // Initial fetch of document sections
    documentService.listDocuments()
      .then(docs => {
        setDocuments(docs);
        if (docs.length > 0) {
          setActiveDocument(docs[0]);
        }
      })
      .catch(console.error);
  }, []);

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 font-sans overflow-hidden">
      {/* Desktop Fixed Left Sidebar */}
      <Sidebar />

      {/* Main Workspace Container */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Mobile Top Header */}
        <MobileHeader />

        {/* Dynamic View Router */}
        <main className="flex-1 flex flex-col h-full overflow-hidden bg-slate-950">
          {activeTab === 'workspace' && <DocumentWorkspace />}
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'items' && <ItemsList />}
          {activeTab === 'clients' && <ClientsList />}
          {activeTab === 'settings' && <SettingsPage />}
        </main>
      </div>

      {/* Global Overlays & Drawers */}
      <MobileDrawer />
      <GlobalSearchModal />
      <AiAssistant />
    </div>
  );
};
