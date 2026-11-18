import React, { useState, useEffect } from 'react';
import {
  Layers,
  Plus,
  Search,
  Mail,
  Phone,
  MapPin,
  Trash2,
  Check,
  X,
  MessageCircle,
} from 'lucide-react';
import { clientService } from '../../services/clientService';
import { Client } from '../../types/client';
import { toast } from 'sonner';
import { useUIStore } from '../../stores/uiStore';

export const ClientsList: React.FC = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingClient, setEditingClient] =
    useState<Partial<Client> | null>(null);
  const [loading, setLoading] = useState(false);

  /*
   * ============================================================
   * CLIENT SELECTION
   * ============================================================
   */

  const {
    selectedClientIds,
    toggleClientSelection,
    setSelectedClientIds,
    clearSelectedClients,
    setActiveTab,
  } = useUIStore();

  /*
   * ============================================================
   * FETCH CLIENTS
   * ============================================================
   */

  const fetchClients = () => {
    setLoading(true);

    clientService
      .listClients(search)
      .then(setClients)
      .catch((error) => {
        console.error('Failed to fetch clients:', error);
        toast.error('Failed to load clients');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchClients();
  }, [search]);

  /*
   * ============================================================
   * SAVE CLIENT
   * ============================================================
   */

  const handleSaveClient = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!editingClient?.name?.trim()) {
      toast.error('Client name is required');
      return;
    }

    try {
      if (editingClient.id) {
        await clientService.updateClient(
          editingClient.id,
          editingClient
        );

        toast.success('Client updated');
      } else {
        await clientService.createClient(editingClient);

        toast.success('Client created');
      }

      setShowModal(false);
      setEditingClient(null);

      fetchClients();
    } catch (err) {
      console.error('Failed to save client:', err);
      toast.error('Failed to save client');
    }
  };

  /*
   * ============================================================
   * DELETE CLIENT
   * ============================================================
   */

  const handleDeleteClient = async (id: string) => {
    if (!window.confirm('Delete this client record?')) {
      return;
    }

    try {
      await clientService.deleteClient(id);

      /*
       * Remove deleted client from current selection.
       */
      if (selectedClientIds.includes(id)) {
        setSelectedClientIds(
          selectedClientIds.filter(
            (clientId) => clientId !== id
          )
        );
      }

      toast.success('Client deleted');

      fetchClients();
    } catch (error) {
      console.error('Failed to delete client:', error);
      toast.error('Failed to delete client');
    }
  };

  /*
   * ============================================================
   * SINGLE CLICK
   *
   * Single click = SELECT / UNSELECT
   * ============================================================
   */

  const handleClientClick = (clientId: string) => {
    toggleClientSelection(clientId);
  };

  /*
   * ============================================================
   * DOUBLE CLICK
   *
   * Double click = EDIT CLIENT
   * ============================================================
   */

  const handleClientDoubleClick = (
    client: Client
  ) => {
    setEditingClient(client);
    setShowModal(true);
  };

  /*
   * ============================================================
   * SELECT ALL
   *
   * Selects all clients currently visible in the list.
   * This also respects the current search filter.
   * ============================================================
   */

  const handleSelectAll = () => {
    const visibleClientIds = clients.map(
      (client) => client.id
    );

    const allVisibleSelected =
      visibleClientIds.length > 0 &&
      visibleClientIds.every((id) =>
        selectedClientIds.includes(id)
      );

    if (allVisibleSelected) {
      /*
       * Remove only currently visible clients.
       * Keep selections that may exist outside the search.
       */
      setSelectedClientIds(
        selectedClientIds.filter(
          (id) => !visibleClientIds.includes(id)
        )
      );

      return;
    }

    /*
     * Add all visible clients while preventing duplicates.
     */
    setSelectedClientIds(
      Array.from(
        new Set([
          ...selectedClientIds,
          ...visibleClientIds,
        ])
      )
    );
  };

  /*
   * ============================================================
   * SELECT ALL STATE
   * ============================================================
   */

  const allVisibleSelected =
    clients.length > 0 &&
    clients.every((client) =>
      selectedClientIds.includes(client.id)
    );

  /*
   * ============================================================
   * WHATSAPP
   *
   * Actual offer/message workflow will be connected later.
   * For now validate the selected clients.
   * ============================================================
   */

  const handleWhatsApp = () => {
    if (selectedClientIds.length === 0) {
      toast.error('Select at least one client');
      return;
    }

    const selectedClients = clients.filter((client) =>
      selectedClientIds.includes(client.id)
    );

    const clientsWithoutPhone = selectedClients.filter(
      (client) => !client.phone?.trim()
    );

    if (clientsWithoutPhone.length > 0) {
      toast.error(
        `${clientsWithoutPhone.length} selected ${clientsWithoutPhone.length === 1
          ? 'client has'
          : 'clients have'
        } no phone number`
      );

      return;
    }

    toast.success(
      `${selectedClients.length} ${selectedClients.length === 1
        ? 'client'
        : 'clients'
      } ready for WhatsApp`
    );

    /*
     * Next step:
     * Clients → Offers → WhatsApp message preview.
     */
  };

  /*
   * ============================================================
   * CLOSE MODAL
   * ============================================================
   */

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingClient(null);
  };

  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">

        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Layers className="w-5 h-5 text-amber-400" />

            <span>
              Customers & Clients Directory
            </span>
          </h2>

          <p className="text-xs text-slate-400">
            Manage saved client details, contact info, and tax IDs.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingClient({
              name: '',
              email: '',
              phone: '',
              address: '',
              gst_number: '',
            });

            setShowModal(true);
          }}
          className="h-9 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-xl flex items-center gap-1.5 shadow-lg shadow-indigo-600/20"
        >
          <Plus className="w-4 h-4" />

          <span>
            New Client
          </span>
        </button>
      </div>

      {/* ======================================================
          SEARCH
      ====================================================== */}

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter clients by name, phone, email, GST..."
          className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 outline-none focus:border-indigo-500 transition-colors"
        />
      </div>

      {/* ======================================================
          CLIENT SELECTION TOOLBAR
      ====================================================== */}

      {selectedClientIds.length > 0 && (
        <div className="bg-indigo-600/10 border border-indigo-500/30 rounded-xl px-4 py-3">

          <div className="flex flex-wrap items-center justify-between gap-4">

            {/* LEFT SIDE */}

            <div className="flex items-center gap-3">

              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shrink-0">
                <Check className="w-4 h-4 text-white" />
              </div>

              <div>
                <p className="text-xs font-semibold text-indigo-200">
                  {selectedClientIds.length}{' '}
                  {selectedClientIds.length === 1
                    ? 'client'
                    : 'clients'}{' '}
                  selected
                </p>

                <p className="text-[10px] text-slate-400">
                  Select clients to use in Offers.
                </p>
              </div>

            </div>

            {/* RIGHT SIDE */}

            <div className="flex items-center gap-2">

              {/* SELECT ALL */}

              <button
                type="button"
                onClick={handleSelectAll}
                className="
                  h-8 px-3
                  rounded-lg
                  border border-slate-700
                  bg-slate-900/70
                  hover:bg-slate-800
                  text-xs
                  text-slate-300
                  hover:text-white
                  transition-colors
                "
              >
                {allVisibleSelected
                  ? 'Unselect All'
                  : 'Select All'}
              </button>

              {/* WHATSAPP */}

              <button
                type="button"
                onClick={() => {
                  if (selectedClientIds.length === 0) return;
                  setActiveTab('offers');
                }}
                disabled={selectedClientIds.length === 0}
                className="flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp
              </button>

              {/* CLEAR */}

              <button
                type="button"
                onClick={clearSelectedClients}
                className="
                  h-8 px-3
                  rounded-lg
                  border border-slate-700
                  bg-slate-900/70
                  hover:bg-slate-800
                  text-slate-400
                  hover:text-white
                  text-xs
                  flex
                  items-center
                  gap-1.5
                  transition-colors
                "
              >
                <X className="w-3.5 h-3.5" />

                Clear
              </button>

            </div>
          </div>
        </div>
      )
      }

      {/* ======================================================
          CLIENT LIST
      ====================================================== */}

      {
        loading ? (
          <div className="py-12 text-center text-xs text-slate-400">
            Loading client directory...
          </div>
        ) : clients.length === 0 ? (
          <div className="py-16 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-2xl">
            No clients registered yet.
            <br />
            Click "+ New Client" to save customer information.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">

            {clients.map((c) => {

              const selected =
                selectedClientIds.includes(c.id);

              return (
                <div
                  key={c.id}

                  /*
                   * SINGLE CLICK
                   * Select / unselect
                   */
                  onClick={() =>
                    handleClientClick(c.id)
                  }

                  /*
                   * DOUBLE CLICK
                   * Open edit modal
                   */
                  onDoubleClick={() =>
                    handleClientDoubleClick(c)
                  }

                  className={`
                  relative group
                  cursor-pointer
                  rounded-2xl
                  p-4
                  space-y-3
                  glass-card
                  transition-all
                  duration-200
                  select-none

                  ${selected
                      ? `
                        bg-indigo-600/10
                        border-indigo-500/60
                        ring-1
                        ring-indigo-500/30
                        shadow-lg
                        shadow-indigo-500/10
                      `
                      : `
                        bg-slate-900/60
                        border-slate-800
                        hover:border-slate-700
                        hover:bg-slate-900/80
                      `
                    }
                `}
                >

                  {/* ==================================================
                    CLIENT HEADER
                ================================================== */}

                  <div className="flex items-start justify-between">

                    <div className="min-w-0">

                      <h3 className="font-semibold text-sm text-slate-100 truncate">
                        {c.name}
                      </h3>

                      {c.gst_number && (
                        <span className="text-[10px] text-indigo-400 font-mono">
                          GST: {c.gst_number}
                        </span>
                      )}

                    </div>

                    {/* DELETE ONLY */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleDeleteClient(c.id);
                      }}
                      className="p-1 hover:text-rose-400 text-slate-500"
                      title="Delete client"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                  </div>

                  {/* ==================================================
                    CLIENT DETAILS
                ================================================== */}

                  <div className="space-y-1 text-xs text-slate-400 pt-2 border-t border-slate-800/60">

                    {c.phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-3 h-3 text-slate-500" />

                        <span>
                          {c.phone}
                        </span>
                      </div>
                    )}

                    {c.email && (
                      <div className="flex items-center gap-2">
                        <Mail className="w-3 h-3 text-slate-500" />

                        <span className="truncate">
                          {c.email}
                        </span>
                      </div>
                    )}

                    {c.address && (
                      <div className="flex items-center gap-2 truncate">
                        <MapPin className="w-3 h-3 text-slate-500 shrink-0" />

                        <span className="truncate">
                          {c.address}
                        </span>
                      </div>
                    )}

                  </div>

                </div>
              );
            })}

          </div>
        )
      }

      {/* ======================================================
          CLIENT MODAL
      ====================================================== */}

      {
        showModal && editingClient && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">

            <form
              onSubmit={handleSaveClient}
              className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-3"
            >

              <h3 className="font-semibold text-sm text-slate-100">
                {editingClient.id
                  ? 'Edit Client'
                  : 'New Client'}
              </h3>

              {/* CLIENT NAME */}

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">
                  Client Name *
                </label>

                <input
                  type="text"
                  required
                  value={editingClient.name || ''}
                  onChange={(e) =>
                    setEditingClient({
                      ...editingClient,
                      name: e.target.value,
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
                />
              </div>

              {/* GST */}

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">
                  GSTIN / Tax ID
                </label>

                <input
                  type="text"
                  value={editingClient.gst_number || ''}
                  onChange={(e) =>
                    setEditingClient({
                      ...editingClient,
                      gst_number: e.target.value,
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
                />
              </div>

              {/* PHONE + EMAIL */}

              <div className="grid grid-cols-2 gap-3">

                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">
                    Phone
                  </label>

                  <input
                    type="text"
                    value={editingClient.phone || ''}
                    onChange={(e) =>
                      setEditingClient({
                        ...editingClient,
                        phone: e.target.value,
                      })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">
                    Email
                  </label>

                  <input
                    type="email"
                    value={editingClient.email || ''}
                    onChange={(e) =>
                      setEditingClient({
                        ...editingClient,
                        email: e.target.value,
                      })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
                  />
                </div>

              </div>

              {/* ADDRESS */}

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">
                  Billing Address
                </label>

                <input
                  type="text"
                  value={editingClient.address || ''}
                  onChange={(e) =>
                    setEditingClient({
                      ...editingClient,
                      address: e.target.value,
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
                />
              </div>

              {/* FOOTER */}

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">

                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-3 py-1.5 text-xs text-slate-400"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 text-white font-medium text-xs rounded-lg"
                >
                  Save Client
                </button>

              </div>

            </form>
          </div>
        )
      }

    </div >
  );
};