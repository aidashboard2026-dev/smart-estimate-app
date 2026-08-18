import React, { useState, useEffect } from 'react';
import { Layers, Plus, Search, User, Mail, Phone, MapPin, Trash2, Edit3 } from 'lucide-react';
import { clientService } from '../../services/clientService';
import { Client } from '../../types/client';
import { toast } from 'sonner';

export const ClientsList: React.FC = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingClient, setEditingClient] = useState<Partial<Client> | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchClients = () => {
    setLoading(true);
    clientService.listClients(search)
      .then(setClients)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchClients();
  }, [search]);

  const handleSaveClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingClient?.name) return toast.error('Client name is required');
    try {
      if (editingClient.id) {
        await clientService.updateClient(editingClient.id, editingClient);
        toast.success('Client updated');
      } else {
        await clientService.createClient(editingClient);
        toast.success('Client created');
      }
      setShowModal(false);
      setEditingClient(null);
      fetchClients();
    } catch (err) {
      toast.error('Failed to save client');
    }
  };

  const handleDeleteClient = async (id: string) => {
    if (!window.confirm('Delete this client record?')) return;
    try {
      await clientService.deleteClient(id);
      toast.success('Client deleted');
      fetchClients();
    } catch (e) {
      toast.error('Failed to delete client');
    }
  };

  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Layers className="w-5 h-5 text-amber-400" />
            <span>Customers & Clients Directory</span>
          </h2>
          <p className="text-xs text-slate-400">Manage saved client details, contact info, and tax IDs.</p>
        </div>

        <button
          onClick={() => {
            setEditingClient({ name: '', email: '', phone: '', address: '', gst_number: '' });
            setShowModal(true);
          }}
          className="h-9 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-xl flex items-center gap-1.5 shadow-lg shadow-indigo-600/20"
        >
          <Plus className="w-4 h-4" />
          <span>New Client</span>
        </button>
      </div>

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

      {loading ? (
        <div className="py-12 text-center text-xs text-slate-400">Loading client directory...</div>
      ) : clients.length === 0 ? (
        <div className="py-16 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-2xl">
          No clients registered yet. Click "+ New Client" to save customer information.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {clients.map(c => (
            <div key={c.id} className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 space-y-3 glass-card relative group">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-sm text-slate-100">{c.name}</h3>
                  {c.gst_number && <span className="text-[10px] text-indigo-400 font-mono">GST: {c.gst_number}</span>}
                </div>
                <div className="flex gap-1">
                  <button onClick={() => { setEditingClient(c); setShowModal(true); }} className="p-1 hover:text-indigo-400 text-slate-500">
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDeleteClient(c.id)} className="p-1 hover:text-rose-400 text-slate-500">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="space-y-1 text-xs text-slate-400 pt-2 border-t border-slate-800/60">
                {c.phone && <div className="flex items-center gap-2"><Phone className="w-3 h-3 text-slate-500" /><span>{c.phone}</span></div>}
                {c.email && <div className="flex items-center gap-2"><Mail className="w-3 h-3 text-slate-500" /><span>{c.email}</span></div>}
                {c.address && <div className="flex items-center gap-2 truncate"><MapPin className="w-3 h-3 text-slate-500 shrink-0" /><span className="truncate">{c.address}</span></div>}
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && editingClient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
          <form onSubmit={handleSaveClient} className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-3">
            <h3 className="font-semibold text-sm text-slate-100">{editingClient.id ? 'Edit Client' : 'New Client'}</h3>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Client Name *</label>
              <input
                type="text"
                required
                value={editingClient.name || ''}
                onChange={(e) => setEditingClient({ ...editingClient, name: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">GSTIN / Tax ID</label>
              <input
                type="text"
                value={editingClient.gst_number || ''}
                onChange={(e) => setEditingClient({ ...editingClient, gst_number: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Phone</label>
                <input
                  type="text"
                  value={editingClient.phone || ''}
                  onChange={(e) => setEditingClient({ ...editingClient, phone: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Email</label>
                <input
                  type="email"
                  value={editingClient.email || ''}
                  onChange={(e) => setEditingClient({ ...editingClient, email: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
                />
              </div>
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Billing Address</label>
              <input
                type="text"
                value={editingClient.address || ''}
                onChange={(e) => setEditingClient({ ...editingClient, address: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button type="button" onClick={() => setShowModal(false)} className="px-3 py-1.5 text-xs text-slate-400">Cancel</button>
              <button type="submit" className="px-4 py-1.5 bg-indigo-600 text-white font-medium text-xs rounded-lg">Save Client</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
