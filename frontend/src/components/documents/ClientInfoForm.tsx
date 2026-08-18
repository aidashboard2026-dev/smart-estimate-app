import React, { useState, useEffect } from 'react';
import { User, MapPin, Phone, Mail, FileText, Calendar, Clock, ChevronDown } from 'lucide-react';
import { clientService } from '../../services/clientService';
import { Client } from '../../types/client';
import { useDocumentStore } from '../../stores/documentStore';

export const ClientInfoForm: React.FC = () => {
  const { activeDocument, updateActiveDocument } = useDocumentStore();
  const [clients, setClients] = useState<Client[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [clientSearch, setClientSearch] = useState('');

  useEffect(() => {
    clientService.listClients()
      .then(setClients)
      .catch(console.error);
  }, []);

  if (!activeDocument) return null;

  const handleSelectClient = (client: Client) => {
    updateActiveDocument({
      client_id: client.id,
      client: client
    });
    setClientSearch(client.name);
    setShowDropdown(false);
  };

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 space-y-4 glass-card">
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2">
          <User className="w-4 h-4 text-indigo-400" />
          <h3 className="font-semibold text-xs text-slate-200 tracking-wide uppercase">Client & Billed To Information</h3>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-slate-950/60 border border-slate-800 px-2.5 py-1 rounded-lg">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <input
              type="date"
              value={activeDocument.document_date || ''}
              onChange={(e) => updateActiveDocument({ document_date: e.target.value })}
              className="bg-transparent text-xs text-slate-300 outline-none"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Client Name with Typeahead Suggestions */}
        <div className="relative">
          <label className="text-[11px] font-medium text-slate-400 block mb-1">Client Name</label>
          <div className="relative">
            <input
              type="text"
              value={clientSearch || activeDocument.client?.name || ''}
              onChange={(e) => {
                setClientSearch(e.target.value);
                setShowDropdown(true);
              }}
              onFocus={() => setShowDropdown(true)}
              placeholder="Type client name or select..."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-indigo-500 transition-colors"
            />
            <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 top-2.5 pointer-events-none" />
          </div>

          {showDropdown && (
            <div className="absolute top-14 left-0 right-0 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-40 max-h-48 overflow-y-auto">
              {clients
                .filter(c => c.name.toLowerCase().includes(clientSearch.toLowerCase()))
                .map(c => (
                  <div
                    key={c.id}
                    onClick={() => handleSelectClient(c)}
                    className="p-2 hover:bg-indigo-600/20 text-xs text-slate-200 cursor-pointer flex justify-between"
                  >
                    <span className="font-medium">{c.name}</span>
                    <span className="text-[10px] text-slate-400">{c.phone || c.gst_number || ''}</span>
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* GST Number */}
        <div>
          <label className="text-[11px] font-medium text-slate-400 block mb-1">GSTIN / Tax ID</label>
          <input
            type="text"
            value={activeDocument.client?.gst_number || ''}
            onChange={(e) => {
              if (activeDocument.client) {
                updateActiveDocument({ client: { ...activeDocument.client, gst_number: e.target.value } });
              }
            }}
            placeholder="e.g. 29ABCDE1234F1Z5"
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-indigo-500 transition-colors"
          />
        </div>

        {/* Phone */}
        <div>
          <label className="text-[11px] font-medium text-slate-400 block mb-1">Phone Number</label>
          <input
            type="text"
            value={activeDocument.client?.phone || ''}
            onChange={(e) => {
              if (activeDocument.client) {
                updateActiveDocument({ client: { ...activeDocument.client, phone: e.target.value } });
              }
            }}
            placeholder="+91 9876543210"
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-indigo-500 transition-colors"
          />
        </div>

        {/* Email */}
        <div>
          <label className="text-[11px] font-medium text-slate-400 block mb-1">Email Address</label>
          <input
            type="email"
            value={activeDocument.client?.email || ''}
            onChange={(e) => {
              if (activeDocument.client) {
                updateActiveDocument({ client: { ...activeDocument.client, email: e.target.value } });
              }
            }}
            placeholder="client@company.com"
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-indigo-500 transition-colors"
          />
        </div>

        {/* Address */}
        <div className="md:col-span-2">
          <label className="text-[11px] font-medium text-slate-400 block mb-1">Billing Address</label>
          <input
            type="text"
            value={activeDocument.client?.address || ''}
            onChange={(e) => {
              if (activeDocument.client) {
                updateActiveDocument({ client: { ...activeDocument.client, address: e.target.value } });
              }
            }}
            placeholder="Full billing address..."
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-indigo-500 transition-colors"
          />
        </div>
      </div>
    </div>
  );
};
