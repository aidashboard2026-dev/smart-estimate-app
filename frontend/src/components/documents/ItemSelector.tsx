import React, { useState, useEffect } from 'react';
import { Search, Box, Check, X, Plus } from 'lucide-react';
import { itemService } from '../../services/itemService';
import { Item } from '../../types/item';

interface ItemSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onAddItems: (selectedItems: Item[]) => void;
}

export const ItemSelector: React.FC<ItemSelectorProps> = ({ isOpen, onClose, onAddItems }) => {
  const [items, setItems] = useState<Item[]>([]);
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setLoading(true);
    itemService.listItems(search)
      .then(setItems)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [isOpen, search]);

  if (!isOpen) return null;

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const handleSelectAll = () => {
    if (selectedIds.size === items.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(items.map(i => i.id)));
    }
  };

  const handleConfirm = () => {
    const selected = items.filter(i => selectedIds.has(i.id));
    onAddItems(selected);
    setSelectedIds(new Set());
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Box className="w-5 h-5 text-indigo-400" />
            <h3 className="font-semibold text-slate-100 text-sm">Select Items from Inventory</h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search & Actions */}
        <div className="p-3 border-b border-slate-800 bg-slate-950/40 flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search items by name, SKU..."
              className="w-full pl-9 pr-3 py-1.5 bg-slate-800 border border-slate-700/60 rounded-lg text-xs text-slate-200 outline-none"
            />
          </div>
          <button
            onClick={handleSelectAll}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-300 rounded-lg border border-slate-700/60"
          >
            {selectedIds.size === items.length && items.length > 0 ? 'Clear All' : 'Select All'}
          </button>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {loading ? (
            <div className="py-8 text-center text-xs text-slate-400">Loading inventory items...</div>
          ) : items.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">No inventory items found.</div>
          ) : (
            items.map(item => {
              const isSelected = selectedIds.has(item.id);
              const rate = Number(item.rate ?? 0);
              return (
                <div
                  key={item.id}
                  onClick={() => toggleSelect(item.id)}
                  className={`p-3 rounded-xl border cursor-pointer flex items-center justify-between transition-all ${
                    isSelected
                      ? 'bg-indigo-600/20 border-indigo-500/60 text-indigo-100 shadow-md'
                      : 'bg-slate-800/40 border-slate-800 hover:border-slate-700 text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded flex items-center justify-center border transition-colors ${
                      isSelected ? 'bg-indigo-600 border-indigo-400 text-white' : 'border-slate-600'
                    }`}>
                      {isSelected && <Check className="w-3.5 h-3.5" />}
                    </div>
                    <div>
                      <div className="font-medium text-xs text-slate-200">{item.name}</div>
                      <div className="text-[10px] text-slate-400">SKU: {item.sku || 'N/A'} • Tax: {item.tax_rate}%</div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-xs font-semibold text-emerald-400">₹{rate.toFixed(2)}</div>
                    <div className="text-[10px] text-slate-400">Per {item.unit}</div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <span className="text-xs text-slate-400">
            {selectedIds.size} item{selectedIds.size === 1 ? '' : 's'} selected
          </span>
          <div className="flex items-center gap-2">
            <button onClick={onClose} className="px-3 py-1.5 text-xs text-slate-400 hover:text-white">Cancel</button>
            <button
              onClick={handleConfirm}
              disabled={selectedIds.size === 0}
              className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-medium rounded-lg flex items-center gap-1.5 shadow-md shadow-indigo-600/20"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Selected</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
