import React, { useState, useEffect } from 'react';
import { Box, Plus, Search, LayoutGrid, List, Trash2, Edit3, Check } from 'lucide-react';
import { itemService } from '../../services/itemService';
import { Item } from '../../types/item';
import { toast } from 'sonner';

export const ItemsList: React.FC = () => {
  const [items, setItems] = useState<Item[]>([]);
  const [viewMode, setViewMode] = useState<'card' | 'table'>('card');
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [editingItem, setEditingItem] = useState<Partial<Item> | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchItems = () => {
    setLoading(true);
    itemService.listItems(search)
      .then(setItems)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchItems();
  }, [search]);

 const handleSaveItem = async (e: React.FormEvent) => {
  e.preventDefault();

  const name = editingItem?.name?.trim();
  const rate = Number(editingItem?.rate);

  if (!name) {
    toast.error('Item name is required');
    return;
  }

  if (!Number.isFinite(rate) || rate <= 0) {
    toast.error('Rate must be greater than 0');
    return;
  }

  const payload = {
    name,
    rate,
    sku: editingItem?.sku?.trim() || undefined,
    stock: Number(editingItem?.stock ?? 0),
    unit: editingItem?.unit || 'Pcs',
    tax_rate: Number(editingItem?.tax_rate ?? 0),
    quantity: Number(editingItem?.quantity ?? 0),
    reserved: Number(editingItem?.reserved ?? 0),
    low_stock_threshold: Number(editingItem?.low_stock_threshold ?? 0),
    is_active: editingItem?.is_active ?? true,
    description: editingItem?.description || undefined,
    category_id: editingItem?.category_id || undefined,
  };

  try {
    setLoading(true);

    if (editingItem?.id) {
      await itemService.updateItem(editingItem.id, payload);
      toast.success('Item updated successfully');
    } else {
      const createdItem = await itemService.createItem(payload);

      console.log('Created item:', createdItem);

      toast.success('Item created successfully');
    }

    setShowModal(false);
    setEditingItem(null);

    await fetchItems();
  } catch (err: any) {
    console.error('SAVE ITEM ERROR:', err);
    console.error('STATUS:', err?.response?.status);
    console.error('RESPONSE:', err?.response?.data);

    toast.error(
      err?.response?.data?.detail ||
      err?.response?.data?.message ||
      'Failed to save item'
    );
  } finally {
    setLoading(false);
  }
};

  const handleBulkDelete = async () => {
    if (!window.confirm(`Delete ${selectedIds.size} selected item(s)?`)) return;
    try {
      await itemService.bulkDeleteItems(Array.from(selectedIds));
      toast.success(`${selectedIds.size} items deleted`);
      setSelectedIds(new Set());
      fetchItems();
    } catch (e) {
      toast.error('Failed to delete items');
    }
  };

  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Box className="w-5 h-5 text-emerald-400" />
            <span>Reusable Items Inventory</span>
          </h2>
          <p className="text-xs text-slate-400">Manage reusable product catalog across all business documents.</p>
        </div>

        <div className="flex items-center gap-3">
          {selectedIds.size > 0 && (
            <button
              onClick={handleBulkDelete}
              className="h-9 px-3 bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/30 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete ({selectedIds.size})</span>
            </button>
          )}

          <div className="flex items-center bg-slate-900 border border-slate-800 p-0.5 rounded-xl">
            <button
              onClick={() => setViewMode('card')}
              className={`p-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors ${
                viewMode === 'card' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Cards</span>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors ${
                viewMode === 'table' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>Table</span>
            </button>
          </div>

          <button
           onClick={() => {
  setEditingItem({
    name: '',
    rate: 0,
    sku: '',
    quantity: 0,
    stock: 0,
    reserved: 0,
    unit: 'Pcs',
    tax_rate: 0,
    low_stock_threshold: 5,
    is_active: true,
    description: '',
  });

  setShowModal(true);
}}
            className="h-9 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-xl flex items-center gap-1.5 shadow-lg shadow-indigo-600/20"
          >
            <Plus className="w-4 h-4" />
            <span>New Item</span>
          </button>
        </div>
      </div>

      {/* Filter / Search Bar */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter inventory by name, SKU..."
          className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 outline-none focus:border-indigo-500 transition-colors"
        />
      </div>

      {/* View Modes */}
      {loading ? (
        <div className="py-12 text-center text-xs text-slate-400">Loading catalog items...</div>
      ) : items.length === 0 ? (
        <div className="py-16 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-2xl">
          No inventory items found. Click "+ New Item" to populate your catalog.
        </div>
      ) : viewMode === 'card' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map(item => {
            const rate = Number(item.rate ?? 0);
            return (
              <div
                key={item.id}
                onDoubleClick={() => { setEditingItem(item); setShowModal(true); }}
                className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 space-y-3 glass-card relative group"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-sm text-slate-100">{item.name}</h3>
                    <span className="text-[10px] text-slate-400 font-mono">SKU: {item.sku || 'N/A'}</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={selectedIds.has(item.id)}
                    onChange={() => {
                      const next = new Set(selectedIds);
                      if (next.has(item.id)) next.delete(item.id);
                      else next.add(item.id);
                      setSelectedIds(next);
                    }}
                    className="rounded border-slate-700 text-indigo-600 focus:ring-0"
                  />
                </div>

                <div className="flex items-baseline justify-between pt-2 border-t border-slate-800/60">
                  <span className="text-base font-bold text-emerald-400">₹{rate.toFixed(2)}</span>
                  <span className="text-[11px] text-slate-400">Stock: {item.stock} {item.unit}</span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="border border-slate-800 rounded-2xl overflow-hidden bg-slate-900/60">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 border-b border-slate-800 text-[11px] text-slate-400 uppercase">
              <tr>
                <th className="p-3 w-10">S.No</th>
                <th className="p-3">Name</th>
                <th className="p-3">SKU</th>
                <th className="p-3 text-right">Rate</th>
                <th className="p-3 text-right">Stock</th>
                <th className="p-3 text-center">Unit</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => {
                const rate = Number(item.rate ?? 0);
                return (
                  <tr key={item.id} onDoubleClick={() => { setEditingItem(item); setShowModal(true); }} className="border-b border-slate-800/40 hover:bg-slate-800/40 cursor-pointer">
                    <td className="p-3 text-slate-500 font-mono">{idx + 1}</td>
                    <td className="p-3 font-medium text-slate-100">{item.name}</td>
                    <td className="p-3 text-slate-400 font-mono">{item.sku || 'N/A'}</td>
                    <td className="p-3 text-right font-semibold text-emerald-400">₹{rate.toFixed(2)}</td>
                    <td className="p-3 text-right">{item.stock}</td>
                    <td className="p-3 text-center text-slate-400">{item.unit}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Creation / Edit Form */}
      {showModal && editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
          <form onSubmit={handleSaveItem} className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-4">
            <h3 className="font-semibold text-sm text-slate-100">{editingItem.id ? 'Edit Item' : 'New Item'}</h3>

            <div className="space-y-3">
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Item Name *</label>
                <input
                  type="text"
                  required
                  value={editingItem.name || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                  placeholder="e.g. Dell XPS 15 Laptop"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Rate (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={editingItem.rate || 0}
                    onChange={(e) => setEditingItem({ ...editingItem, rate: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">SKU</label>
                  <input
                    type="text"
                    value={editingItem.sku || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, sku: e.target.value })}
                    placeholder="PROD-001"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Stock Count</label>
                  <input
                    type="number"
                    value={editingItem.stock || 0}
                    onChange={(e) => setEditingItem({ ...editingItem, stock: parseInt(e.target.value) || 0 })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Unit</label>
                  <input
                    type="text"
                    value={editingItem.unit || 'Pcs'}
                    onChange={(e) => setEditingItem({ ...editingItem, unit: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button type="button" onClick={() => setShowModal(false)} className="px-3 py-1.5 text-xs text-slate-400">Cancel</button>
              <button type="submit" className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs rounded-lg shadow-md">
                {editingItem.id ? 'Save Changes' : 'Add Item'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
