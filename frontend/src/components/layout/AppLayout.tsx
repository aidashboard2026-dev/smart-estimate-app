import React, { useEffect, useState } from 'react';
import { Sidebar } from './Sidebar';
import { MobileHeader } from './MobileHeader';
import { MobileDrawer } from './MobileDrawer';
import { GlobalSearchModal } from './GlobalSearchModal';
import { DocumentWorkspace } from '../documents';
import { ItemsList } from '../items/ItemsList';
import { ClientsList } from '../clients/ClientsList';
import { SettingsPage } from '../settings/SettingsPage';
import { OffersPage } from '../offers/offersPage';
import { Dashboard } from '../dashboard/Dashboard';
import { AiAssistant } from '../ai/AiAssistant';
import { useUIStore, useDocumentStore } from '../../stores';
import { documentService } from '../../services';
import { SectionsList } from '../sections';
import { StaffManagementPage } from '../staff/StaffManagementPage';
import { StaffSettingsPage } from '../staff/StaffSettingsPage';
import { useAuthStore } from '../../stores/authStore';


export const AppLayout: React.FC = () => {
  const { activeTab, setActiveTab } = useUIStore();
  const { businessContext } = useAuthStore();

  const {
    setDocuments,
    setActiveDocument,
  } = useDocumentStore();

  const [documentsLoading, setDocumentsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const initializeDocuments = async () => {
      try {
        setDocumentsLoading(true);

        const docs = await documentService.listDocuments();

        if (cancelled) return;

        if (!Array.isArray(docs)) {
          setDocuments([]);
          setActiveDocument(null);
          return;
        }

        setDocuments(docs);

        if (docs.length === 0) {
          setActiveDocument(null);
          return;
        }

        const sortedDocuments = [...docs].sort((a, b) => {
          const aTime = new Date(
            a.updated_at ?? a.created_at ?? 0
          ).getTime();

          const bTime = new Date(
            b.updated_at ?? b.created_at ?? 0
          ).getTime();

          return bTime - aTime;
        });

        const latestDocument = sortedDocuments[0];

        if (!latestDocument?.id) {
          setActiveDocument(null);
          return;
        }

        const fullDocument =
          await documentService.getDocument(
            latestDocument.id
          );

        if (cancelled) return;

        setActiveDocument(fullDocument);

      } catch (error) {
        if (!cancelled) {
          console.error(
            'Failed to initialize documents:',
            error
          );
          setActiveDocument(null);
        }
      } finally {
        if (!cancelled) {
          setDocumentsLoading(false);
        }
      }
    };

    void initializeDocuments();

    return () => {
      cancelled = true;
    };
  }, [setDocuments, setActiveDocument]);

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
          {documentsLoading ? (
            <div className="flex-1 flex items-center justify-center bg-slate-950">
              <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 rounded-full border-2 border-slate-700 border-t-indigo-500 animate-spin" />

                <p className="text-xs text-slate-400">
                  Loading document...
                </p>
              </div>
            </div>
          ) : (
            <>
              {activeTab === 'workspace' && <DocumentWorkspace />}
              {activeTab === 'dashboard' && <Dashboard />}
              {activeTab === 'items' && <ItemsList />}
              {activeTab === 'sections' && <SectionsList />}
              {activeTab === 'clients' && <ClientsList />}
              {activeTab === 'offers' && <OffersPage />}
              {activeTab === 'settings' && businessContext?.role === 'owner' && (
                <SettingsPage />
              )}

              {activeTab === 'staff-management' && businessContext?.role === 'owner' && (
                <StaffManagementPage />
              )}

              {activeTab === 'staff-settings' && businessContext?.role === 'staff' && (
                <StaffSettingsPage />
              )}
            </>
          )}
        </main>
      </div>

      {/* Global Overlays & Drawers */}
      <MobileDrawer />
      <GlobalSearchModal />
      <AiAssistant />

    </div>
  );
};

export default AppLayout;