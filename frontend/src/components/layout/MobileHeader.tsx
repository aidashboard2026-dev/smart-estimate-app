import React from 'react';
import { Menu, FileText, Sparkles, Search } from 'lucide-react';
import { useUIStore } from '../../stores/uiStore';

export const MobileHeader: React.FC = () => {
  const { toggleMobileDrawer, setSearchOpen, setAiPanelOpen } = useUIStore();

  return (
    <header className="md:hidden h-14 bg-slate-900 border-b border-slate-800 px-4 flex items-center justify-between z-30 sticky top-0">
      <button
        onClick={toggleMobileDrawer}
        className="p-2 text-slate-300 hover:text-white rounded-lg bg-slate-800/60 border border-slate-700/50"
      >
        <Menu className="w-5 h-5" />
      </button>

      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
          <FileText className="w-4 h-4" />
        </div>
        <span className="font-bold text-sm text-slate-100">DocuPrime</span>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          onClick={() => setSearchOpen(true)}
          className="p-2 text-slate-300 hover:text-white rounded-lg bg-slate-800/60"
        >
          <Search className="w-4 h-4" />
        </button>

        <button
          onClick={() => setAiPanelOpen(true)}
          className="p-2 text-indigo-400 rounded-lg bg-indigo-500/10 border border-indigo-500/20"
        >
          <Sparkles className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
