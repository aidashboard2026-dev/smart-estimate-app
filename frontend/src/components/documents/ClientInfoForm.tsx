import React, { useEffect, useRef, useState } from 'react';
import {
  User,
  Calendar,
  ChevronDown,
  Pencil,
  Save,
  X,
} from 'lucide-react';
import { clientService } from '../../services/clientService';
import { documentService } from '../../services/documentService';
import { Client } from '../../types/client';
import { useDocumentStore } from '../../stores/documentStore';
import { toast } from 'sonner';

type ClientField =
  | 'name'
  | 'phone'
  | 'email'
  | 'gst_number'
  | 'address';

export const ClientInfoForm: React.FC = () => {
  const {
    activeDocument,
    updateActiveDocument,
  } = useDocumentStore();

  const [clients, setClients] = useState<Client[]>([]);
  const [clientSearch, setClientSearch] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  /*
   * Original client = value when Edit was opened.
   * Used ONLY for Cancel.
   */
  const [originalClient, setOriginalClient] =
    useState<Client | null>(null);

  /*
   * editClient = temporary working copy.
   *
   * IMPORTANT:
   * Selecting/searching/editing a client changes ONLY this state.
   * Invoice + DB are NOT changed until Save.
   */
  const [editClient, setEditClient] =
    useState<Client | null>(null);

  /*
   * Client shown in DISPLAY mode.
   *
   * IMPORTANT:
   * Do NOT initialize this from activeDocument.client/client_snapshot.
   * The user must explicitly search/select and save the client for this
   * document before the UI displays client details.
   */
  const [savedClient, setSavedClient] =
    useState<Client | null>(null);

  const searchTimerRef =
    useRef<ReturnType<typeof setTimeout> | null>(null);

  const searchRequestRef = useRef(0);

  const inputRef =
    useRef<HTMLInputElement>(null);

  /*
   * IMPORTANT:
   * Client details are intentionally NOT read directly from
   * activeDocument.client or activeDocument.client_snapshot.
   *
   * This prevents an existing document client from being automatically
   * displayed when the document is opened. The user must explicitly
   * search/select the client in this UI.
   */
  const currentClient = savedClient || undefined;

  /*
   * ---------------------------------------------------------
   * CLIENT SEARCH
   * ---------------------------------------------------------
   */
  const searchClients = (value: string) => {
    const search = value.trim();

    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }

    if (!search) {
      setClients([]);
      setShowDropdown(false);
      return;
    }

    setShowDropdown(true);

    searchTimerRef.current = setTimeout(
      async () => {
        const requestId =
          ++searchRequestRef.current;

        try {
          const result =
            await clientService.listClients(search);

          /*
           * Ignore old API responses.
           *
           * Example:
           * "a" request may finish after "arun".
           * Old result must not overwrite latest result.
           */
          if (
            requestId !== searchRequestRef.current
          ) {
            return;
          }

          setClients(result);
          setShowDropdown(true);
        } catch (error) {
          if (
            requestId !== searchRequestRef.current
          ) {
            return;
          }

          console.error(
            'Client search failed:',
            error
          );

          setClients([]);
        }
      },
      100
    );
  };

  /*
   * Reset the UI selection whenever the user opens a different document.
   *
   * The document may already contain a client_snapshot for PDF/history,
   * but the client must not be auto-selected in this UI.
   */
  useEffect(() => {
    /*
     * Hydrate the UI from THIS DOCUMENT'S saved client_snapshot.
     *
     * Important:
     * - Refreshing the page must show the saved client for this document.
     * - We use client_snapshot first, so another document's client data
     *   cannot overwrite this document.
     * - We do not update the Client master here.
     */
    const snapshot =
      activeDocument?.client_snapshot;

    if (snapshot?.id) {
      const savedClient: Client = {
        id: snapshot.id,
        name: snapshot.name || '',
        phone: snapshot.phone || '',
        email: snapshot.email || '',
        gst_number: snapshot.gst_number || '',
        address: snapshot.address || '',
      };

      setSavedClient(savedClient);
      setEditClient(savedClient);
      setOriginalClient(savedClient);
      setClientSearch(savedClient.name || '');
    } else {
      setSavedClient(null);
      setEditClient(null);
      setOriginalClient(null);
      setClientSearch('');
    }

    setClients([]);
    setShowDropdown(false);
    setIsEditing(false);
  }, [activeDocument?.id, activeDocument?.client_snapshot]);

  useEffect(() => {
    return () => {
      if (searchTimerRef.current) {
        clearTimeout(searchTimerRef.current);
      }
    };
  }, []);

  /*
   * ---------------------------------------------------------
   * START EDIT
   * ---------------------------------------------------------
   */
  const startEdit = () => {
    if (!currentClient) {
      return;
    }

    /*
     * Keep ORIGINAL copy.
     * Cancel will restore this.
     */
    const original = {
      ...currentClient,
    };

    /*
     * Create independent working copy.
     */
    const workingCopy = {
      ...currentClient,
    };

    setOriginalClient(original);
    setEditClient(workingCopy);

    setClientSearch(
      workingCopy.name || ''
    );

    setClients([]);
    setShowDropdown(false);
    setIsEditing(true);

    requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    });
  };

  /*
   * ---------------------------------------------------------
   * SELECT EXISTING CLIENT
   * ---------------------------------------------------------
   *
   * IMPORTANT:
   * DO NOT call updateActiveDocument() here.
   *
   * This is temporary selection only.
   */
  const handleSelectClient = (
    client: Client
  ) => {
    setEditClient({
      ...client,
    });

    setSavedClient({
      ...client,
    });

    setClientSearch(
      client.name || ''
    );

    setClients([]);
    setShowDropdown(false);

    /*
     * Keep the selected client in local edit state only.
     * The document is NOT changed until Save.
     */
    setIsEditing(true);

    // IMPORTANT:
    // Do NOT call updateActiveDocument()
  };

  /*
   * ---------------------------------------------------------
   * UPDATE LOCAL EDIT FIELD
   * ---------------------------------------------------------
   */
  const updateClientField = (
    field: ClientField,
    value: string
  ) => {
    setEditClient((prev) => {
      if (!prev) {
        return prev;
      }

      return {
        ...prev,
        [field]: value,
      };
    });
  };

  /*
   * ---------------------------------------------------------
   * CREATE NEW CLIENT
   * ---------------------------------------------------------
   */
  const handleCreateClient = async () => {
    if (!editClient) {
      toast.error('Client details are missing');
      return;
    }

    if (!editClient.name?.trim()) {
      toast.error('Client Name is required');
      return;
    }

    if (isSaving) {
      return;
    }

    setIsSaving(true);

    try {
      const createdClient =
        await clientService.createClient({
          name: editClient.name.trim(),
          phone:
            editClient.phone?.trim() || undefined,
          email:
            editClient.email?.trim() || undefined,
          gst_number:
            editClient.gst_number?.trim() ||
            undefined,
          address:
            editClient.address?.trim() ||
            undefined,
        });

      /*
       * New client is created in the Client master first.
       *
       * Then save a document-specific snapshot for THIS invoice.
       * This keeps the invoice client details isolated from other documents.
       */
      if (!activeDocument?.id) {
        toast.error('Document not found');
        return;
      }

      const updatedDocument =
        await documentService.updateDocumentClient(
          activeDocument.id,
          {
            client_id: createdClient.id,
            name: createdClient.name,
            phone: createdClient.phone || '',
            email: createdClient.email || '',
            gst_number: createdClient.gst_number || '',
            address: createdClient.address || '',
          }
        );

      /*
       * Update Zustand with the complete server document.
       * The database remains the source of truth for this document.
       */
      useDocumentStore
        .getState()
        .updateDocumentFromServer(updatedDocument);

      const savedClientDetails: Client =
        updatedDocument.client_snapshot ||
        updatedDocument.client ||
        createdClient;

      setSavedClient({
        ...savedClientDetails,
      });

      setSavedClient({
        ...savedClientDetails,
      });

      setEditClient({
        ...savedClientDetails,
      });

      setOriginalClient({
        ...savedClientDetails,
      });

      setClientSearch(
        createdClient.name || ''
      );

      setClients([]);
      setShowDropdown(false);
      setIsEditing(false);

      toast.success(
        'Client saved successfully'
      );
    } catch (error) {
      console.error(
        'Create client failed:',
        error
      );

      toast.error(
        'Failed to save client'
      );
    } finally {
      setIsSaving(false);
    }
  };

  /*
   * ---------------------------------------------------------
   * SAVE EXISTING CLIENT
   * ---------------------------------------------------------
   *
   * This is the ONLY place where an existing
   * selected client is written to DB.
   */
  const handleUpdateClient = async () => {
    if (!editClient?.id) {
      toast.error('Client not found');
      return;
    }

    if (!editClient.name?.trim()) {
      toast.error('Client Name is required');
      return;
    }

    if (!activeDocument?.id) {
      toast.error('Document not found');
      return;
    }

    if (isSaving) return;

    const clientToSave: Client = {
      ...editClient,
      name: editClient.name.trim(),
      phone: editClient.phone?.trim() || '',
      email: editClient.email?.trim() || '',
      gst_number: editClient.gst_number?.trim() || '',
      address: editClient.address?.trim() || '',
    };

    setIsSaving(true);

    try {
      /*
       * Save CLIENT SNAPSHOT to the CURRENT DOCUMENT.
       *
       * IMPORTANT:
       * Do NOT use clientService.updateClient().
       * That would modify the shared Client master.
       */
      const updatedDocument =
        await documentService.updateDocumentClient(
          activeDocument.id,
          {
            client_id: clientToSave.id,
            name: clientToSave.name,
            phone: clientToSave.phone,
            email: clientToSave.email,
            gst_number: clientToSave.gst_number,
            address: clientToSave.address,
          }
        );

      /*
       * Update Zustand with the complete server document.
       */
      useDocumentStore
        .getState()
        .updateDocumentFromServer(updatedDocument);

      /*
       * Update local editing state.
       */
      const savedClientDetails: Client =
        updatedDocument.client_snapshot ||
        updatedDocument.client ||
        clientToSave;

      setSavedClient({
        ...savedClientDetails,
      });

      setEditClient({
        ...savedClientDetails,
      });

      setOriginalClient({
        ...savedClientDetails,
      });

      setClientSearch(
        savedClientDetails.name || ''
      );

      setClients([]);
      setShowDropdown(false);
      setIsEditing(false);

      toast.success(
        'Client details saved successfully'
      );

    } catch (error: any) {
      console.error(
        'Client update failed:',
        error
      );

      toast.error(
        error?.response?.data?.detail ||
        'Failed to save client details'
      );

    } finally {
      setIsSaving(false);
    }
  };
  /*
   * ---------------------------------------------------------
   * START NEW CLIENT
   * ---------------------------------------------------------
   */
  const startNewClient = () => {
    const newClient: Client = {
      id: '',
      name: clientSearch.trim(),
      phone: '',
      email: '',
      gst_number: '',
      address: '',
    };

    /*
     * New client is LOCAL ONLY until Save.
     */
    setEditClient(newClient);
    setOriginalClient(null);

    setShowDropdown(false);
    setClients([]);
    setIsEditing(true);
  };

  /*
   * ---------------------------------------------------------
   * CANCEL EDIT
   * ---------------------------------------------------------
   *
   * IMPORTANT:
   * Do NOT update DB.
   * Do NOT update invoice.
   */
  const cancelEdit = () => {
    /*
     * Existing client:
     * restore the original local edit state.
     *
     * Since activeDocument was never changed while editing,
     * invoice already contains original client.
     */
    if (originalClient?.id) {
      setEditClient({
        ...originalClient,
      });

      setClientSearch(
        originalClient.name || ''
      );

      setClients([]);
      setShowDropdown(false);
      setIsEditing(false);

      return;
    }

    /*
     * New client:
     * nothing has been committed yet.
     */
    setEditClient(null);
    setOriginalClient(null);
    setSavedClient(null);

    setClientSearch('');
    setClients([]);
    setShowDropdown(false);
    setIsEditing(false);
  };

  /*
   * ---------------------------------------------------------
   * NO ACTIVE DOCUMENT
   * ---------------------------------------------------------
   */
  if (!activeDocument) {
    return null;
  }

  /*
   * ---------------------------------------------------------
   * DISPLAY MODE
   * ---------------------------------------------------------
   */
  if (currentClient?.id && !isEditing) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 space-y-4 glass-card">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-indigo-400" />

            <h3 className="font-semibold text-xs text-slate-200 tracking-wide uppercase">
              Client & Billed To Information
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 bg-slate-950/60 border border-slate-800 px-2.5 py-1 rounded-lg">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />

              <input
                type="date"
                value={
                  activeDocument.document_date ||
                  ''
                }
                onChange={(e) =>
                  updateActiveDocument({
                    document_date:
                      e.target.value,
                  })
                }
                className="bg-transparent text-xs text-slate-300 outline-none"
              />
            </div>

            <button
              type="button"
              onClick={startEdit}
              className="h-8 px-3 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 rounded-lg text-xs font-medium flex items-center gap-1.5"
            >
              <Pencil className="w-3.5 h-3.5" />
              Edit
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="text-[11px] font-medium text-slate-400 block mb-1">
              Client Name
            </label>

            <div className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100">
              {currentClient.name || '-'}
            </div>
          </div>

          <div>
            <label className="text-[11px] font-medium text-slate-400 block mb-1">
              Phone
            </label>

            <div className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200">
              {currentClient.phone || '-'}
            </div>
          </div>

          <div>
            <label className="text-[11px] font-medium text-slate-400 block mb-1">
              Email
            </label>

            <div className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 truncate">
              {currentClient.email || '-'}
            </div>
          </div>

          <div>
            <label className="text-[11px] font-medium text-slate-400 block mb-1">
              GSTIN / Tax ID
            </label>

            <div className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200">
              {currentClient.gst_number || '-'}
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="text-[11px] font-medium text-slate-400 block mb-1">
              Billing Address
            </label>

            <div className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 min-h-[32px]">
              {currentClient.address || '-'}
            </div>
          </div>
        </div>
      </div>
    );
  }

  /*
   * ---------------------------------------------------------
   * EDIT / NEW CLIENT MODE
   * ---------------------------------------------------------
   */
  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 space-y-4 glass-card">
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2">
          <User className="w-4 h-4 text-indigo-400" />

          <h3 className="font-semibold text-xs text-slate-200 tracking-wide uppercase">
            Client & Billed To Information
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-slate-950/60 border border-slate-800 px-2.5 py-1 rounded-lg">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />

            <input
              type="date"
              value={
                activeDocument.document_date ||
                ''
              }
              onChange={(e) =>
                updateActiveDocument({
                  document_date:
                    e.target.value,
                })
              }
              className="bg-transparent text-xs text-slate-300 outline-none"
            />
          </div>

          {currentClient?.id && (
            <button
              type="button"
              onClick={cancelEdit}
              disabled={isSaving}
              className="h-8 px-3 text-slate-400 hover:text-slate-200 disabled:opacity-50 text-xs flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              Cancel
            </button>
          )}
        </div>
      </div>

      {/* CLIENT NAME SEARCH */}
      <div className="relative">
        <label className="text-[11px] font-medium text-slate-400 block mb-1">
          Client Name *
        </label>

        <div className="relative">
          <input
            ref={inputRef}
            type="text"
            value={clientSearch}
            onChange={(e) => {
              const value = e.target.value;

              /*
               * Search input is local.
               */
              setClientSearch(value);

              /*
               * Editing existing/new client name
               * remains local only.
               */
              setEditClient((prev) => {
                if (!prev) {
                  return prev;
                }

                return {
                  ...prev,
                  name: value,
                };
              });

              if (!value.trim()) {
                setClients([]);
                setShowDropdown(false);
                return;
              }

              searchClients(value);
            }}
            onFocus={() => {
              if (clientSearch.trim()) {
                setShowDropdown(true);
              }
            }}
            placeholder="Type client name..."
            autoComplete="off"
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 pr-9 text-xs text-slate-100 outline-none focus:border-indigo-500 transition-colors"
          />

          <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 top-2.5 pointer-events-none" />
        </div>

        {/* SEARCH RESULTS */}
        {showDropdown &&
          clientSearch.trim().length > 0 && (
            <div className="absolute top-[54px] left-0 right-0 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 overflow-hidden">
              {clients.length > 0 ? (
                <div className="max-h-56 overflow-y-auto">
                  {clients.map((client) => (
                    <button
                      key={client.id}
                      type="button"
                      onMouseDown={(e) =>
                        e.preventDefault()
                      }
                      onClick={() =>
                        handleSelectClient(
                          client
                        )
                      }
                      className="w-full p-3 text-left hover:bg-indigo-600/20 border-b border-slate-800/60 last:border-b-0 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-medium text-xs text-slate-100">
                          {client.name}
                        </span>

                        {client.phone && (
                          <span className="text-[10px] text-slate-500">
                            {client.phone}
                          </span>
                        )}
                      </div>

                      <div className="mt-1 flex gap-3 text-[10px] text-slate-400">
                        {client.email && (
                          <span className="truncate">
                            {client.email}
                          </span>
                        )}

                        {client.gst_number && (
                          <span>
                            GST:{' '}
                            {client.gst_number}
                          </span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="p-3">
                  <div className="text-xs text-slate-500 text-center mb-3">
                    No matching client found
                  </div>

                  <button
                    type="button"
                    onMouseDown={(e) =>
                      e.preventDefault()
                    }
                    onClick={startNewClient}
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-medium"
                  >
                    + Add "{clientSearch}" as
                    New Client
                  </button>
                </div>
              )}
            </div>
          )}
      </div>

      {/* CLIENT DETAILS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* PHONE */}
        <div>
          <label className="text-[11px] font-medium text-slate-400 block mb-1">
            Phone
          </label>

          <input
            type="text"
            value={
              editClient?.phone || ''
            }
            onChange={(e) =>
              updateClientField(
                'phone',
                e.target.value
              )
            }
            placeholder="+91 9876543210"
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 outline-none focus:border-indigo-500"
          />
        </div>

        {/* EMAIL */}
        <div>
          <label className="text-[11px] font-medium text-slate-400 block mb-1">
            Email
          </label>

          <input
            type="email"
            value={
              editClient?.email || ''
            }
            onChange={(e) =>
              updateClientField(
                'email',
                e.target.value
              )
            }
            placeholder="client@company.com"
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 outline-none focus:border-indigo-500"
          />
        </div>

        {/* GST */}
        <div>
          <label className="text-[11px] font-medium text-slate-400 block mb-1">
            GSTIN / Tax ID
          </label>

          <input
            type="text"
            value={
              editClient?.gst_number || ''
            }
            onChange={(e) =>
              updateClientField(
                'gst_number',
                e.target.value
              )
            }
            placeholder="29ABCDE1234F1Z5"
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 outline-none focus:border-indigo-500"
          />
        </div>

        {/* ADDRESS */}
        <div className="md:col-span-3">
          <label className="text-[11px] font-medium text-slate-400 block mb-1">
            Billing Address
          </label>

          <input
            type="text"
            value={
              editClient?.address || ''
            }
            onChange={(e) =>
              updateClientField(
                'address',
                e.target.value
              )
            }
            placeholder="Full billing address..."
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* SAVE */}
      <div className="flex justify-end pt-2">
        <button
          type="button"
          disabled={isSaving}
          onClick={
            editClient?.id
              ? handleUpdateClient
              : handleCreateClient
          }
          className="h-9 px-4 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg text-xs font-medium flex items-center gap-2"
        >
          <Save className="w-3.5 h-3.5" />

          {isSaving
            ? 'Saving...'
            : editClient?.id
              ? 'Save Changes'
              : 'Save Client'}
        </button>
      </div>
    </div>
  );
};