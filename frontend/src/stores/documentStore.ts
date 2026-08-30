import { create } from 'zustand';
import { Document } from '../types/document';

interface DocumentState {
  documents: Document[];
  activeDocument: Document | null;
  saveStatus: 'saved' | 'unsaved' | 'saving' | 'error';
  history: Document[];
  historyIndex: number;
  
  setDocuments: (docs: Document[]) => void;
  setActiveDocument: (doc: Document | null) => void;
  updateActiveDocument: (partial: Partial<Document>) => void;
  setSaveStatus: (status: 'saved' | 'unsaved' | 'saving' | 'error') => void;
  undo: () => void;
  redo: () => void;
}

export const useDocumentStore = create<DocumentState>((set, get) => ({
  documents: [],
  activeDocument: null,
  saveStatus: 'saved',
  history: [],
  historyIndex: -1,

  setDocuments: (docs) => set({ documents: docs }),
  setActiveDocument: (doc) => {
    set({
      activeDocument: doc,
      history: doc ? [JSON.parse(JSON.stringify(doc))] : [],
      historyIndex: doc ? 0 : -1,
      saveStatus: 'saved',
    });
  },
  updateActiveDocument: (partial) => {
    const { activeDocument, history, historyIndex } = get();
    if (!activeDocument) return;

    const updated = { ...activeDocument, ...partial };
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(JSON.parse(JSON.stringify(updated)));

    set({
      activeDocument: updated,
      history: newHistory,
      historyIndex: newHistory.length - 1,
      saveStatus: 'unsaved',
    });
  },
  setSaveStatus: (status) => set({ saveStatus: status }),
  undo: () => {
    const { history, historyIndex } = get();
    if (historyIndex > 0) {
      const prev = history[historyIndex - 1];
      set({
        activeDocument: JSON.parse(JSON.stringify(prev)),
        historyIndex: historyIndex - 1,
      });
    }
  },
  redo: () => {
    const { history, historyIndex } = get();
    if (historyIndex < history.length - 1) {
      const next = history[historyIndex + 1];
      set({
        activeDocument: JSON.parse(JSON.stringify(next)),
        historyIndex: historyIndex + 1,
      });
    }
  },
}));
