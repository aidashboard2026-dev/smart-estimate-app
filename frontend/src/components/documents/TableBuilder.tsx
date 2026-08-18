import React, { useState } from 'react';
import { Table, Check } from 'lucide-react';

interface TableBuilderProps {
  onBuild: (rows: number, cols: number) => void;
}

export const TableBuilder: React.FC<TableBuilderProps> = ({ onBuild }) => {
  const [hoverRows, setHoverRows] = useState(0);
  const [hoverCols, setHoverCols] = useState(0);
  const [open, setOpen] = useState(false);

  const MAX_ROWS = 6;
  const MAX_COLS = 6;

  const handleSelect = (r: number, c: number) => {
    onBuild(r, c);
    setOpen(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="h-8 px-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700/60 rounded-lg text-xs font-medium text-slate-200 flex items-center gap-1.5 transition-colors"
      >
        <Table className="w-3.5 h-3.5 text-indigo-400" />
        <span>Table</span>
      </button>

      {open && (
        <div className="absolute top-10 left-0 bg-slate-900 border border-slate-700 rounded-xl p-3 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-100">
          <div className="text-[11px] font-semibold text-slate-400 mb-2 flex items-center justify-between">
            <span>Grid Selector</span>
            <span className="text-indigo-400 font-mono">
              {hoverRows > 0 && hoverCols > 0 ? `${hoverRows} × ${hoverCols}` : 'Hover cells'}
            </span>
          </div>

          <div className="grid grid-cols-6 gap-1.5 bg-slate-950 p-2 rounded-lg border border-slate-800">
            {Array.from({ length: MAX_ROWS }).map((_, rIdx) => (
              <React.Fragment key={rIdx}>
                {Array.from({ length: MAX_COLS }).map((_, cIdx) => {
                  const r = rIdx + 1;
                  const c = cIdx + 1;
                  const isHovered = r <= hoverRows && c <= hoverCols;
                  return (
                    <div
                      key={cIdx}
                      onMouseEnter={() => { setHoverRows(r); setHoverCols(c); }}
                      onClick={() => handleSelect(r, c)}
                      className={`w-6 h-6 rounded cursor-pointer border transition-all ${
                        isHovered
                          ? 'bg-indigo-600 border-indigo-400 shadow-sm shadow-indigo-500/50'
                          : 'bg-slate-800/80 border-slate-700 hover:border-slate-500'
                      }`}
                    />
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
