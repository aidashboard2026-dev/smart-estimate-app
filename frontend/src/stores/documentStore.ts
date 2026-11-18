import { create } from 'zustand';
import { Document } from '../types/document';

const normalizeDocument = (
  doc: Document | null | undefined
): Document | null => {
  if (!doc || typeof doc !== 'object') return null;

  return {
    ...doc,
    tables: Array.isArray(doc.tables)
      ? doc.tables
      : [],
  };
};

interface DocumentState {
  documents: Document[];
  activeDocument: Document | null;
  saveStatus: 'saved' | 'unsaved' | 'saving' | 'error';
  history: Document[];
  historyIndex: number;

  setDocuments: (docs: Document[]) => void;
  setActiveDocument: (doc: Document | null) => void;
  updateActiveDocument: (partial: Partial<Document>) => void;

  // Server response -> UI immediately
  updateDocumentFromServer: (doc: Document) => void;

  setSaveStatus: (
    status: 'saved' | 'unsaved' | 'saving' | 'error'
  ) => void;

  undo: () => void;
  redo: () => void;
}

export const useDocumentStore = create<DocumentState>((set, get) => ({
  documents: [],
  activeDocument: null,

  saveStatus: 'saved',

  history: [],
  historyIndex: -1,

  setDocuments: (docs) => {
    set({
      documents: docs,
    });
  },

  setActiveDocument: (doc) => {
    if (!doc || typeof doc !== 'object') {
      set({
        activeDocument: null,
        history: [],
        historyIndex: -1,
        saveStatus: 'saved',
      });
      return;
    }

    const currentActive = get().activeDocument;
    const normalizedDoc = normalizeDocument(doc);

    if (!normalizedDoc) return;

    const preserveTables =
      currentActive &&
      currentActive.id === normalizedDoc.id &&
      Array.isArray(currentActive.tables) &&
      currentActive.tables.length > 0 &&
      (!Array.isArray(doc.tables) || doc.tables.length === 0);

    const resolvedDoc = preserveTables
      ? {
          ...normalizedDoc,
          tables: currentActive.tables,
        }
      : normalizedDoc;

    set({
      activeDocument: resolvedDoc,

      history: [
        JSON.parse(JSON.stringify(resolvedDoc)),
      ],

      historyIndex: 0,

      saveStatus: 'saved',
    });
  },

  updateActiveDocument: (partial) => {
    const {
      activeDocument,
      history,
      historyIndex,
    } = get();

    if (!activeDocument) return;

    const updated: Document = {
      ...activeDocument,
      ...partial,
      tables: Array.isArray(partial.tables)
        ? partial.tables
        : activeDocument.tables,
    };

    const newHistory =
      history.slice(0, historyIndex + 1);

    newHistory.push(
      JSON.parse(JSON.stringify(updated))
    );

    set({
      activeDocument: updated,

      history: newHistory,

      historyIndex:
        newHistory.length - 1,

      saveStatus: 'unsaved',
    });
  },

  /*
   * IMPORTANT
   *
   * Backend returns the latest document
   * after adding items.
   *
   * This updates the workspace immediately.
   */
  updateDocumentFromServer: (doc) => {
    if (!doc) return;

    const currentActive = get().activeDocument;
    const normalizedDoc = normalizeDocument(doc);

    if (!normalizedDoc) return;

    const preserveTables =
      currentActive &&
      currentActive.id === normalizedDoc.id &&
      Array.isArray(currentActive.tables) &&
      currentActive.tables.length > 0 &&
      (!Array.isArray(doc.tables) || doc.tables.length === 0);

    const resolvedDoc = preserveTables
      ? {
          ...normalizedDoc,
          tables: currentActive.tables,
        }
      : normalizedDoc;

    set({
      activeDocument: resolvedDoc,

      history: [
        JSON.parse(JSON.stringify(resolvedDoc)),
      ],

      historyIndex: 0,

      saveStatus: 'saved',
    });
  },

  setSaveStatus: (status) => {
    set({
      saveStatus: status,
    });
  },

  undo: () => {
    const {
      history,
      historyIndex,
    } = get();

    if (historyIndex <= 0) {
      return;
    }

    const previous =
      history[historyIndex - 1];

    set({
      activeDocument:
        JSON.parse(
          JSON.stringify(previous)
        ),

      historyIndex:
        historyIndex - 1,

      saveStatus: 'unsaved',
    });
  },

  redo: () => {
    const {
      history,
      historyIndex,
    } = get();

    if (
      historyIndex >=
      history.length - 1
    ) {
      return;
    }

    const next =
      history[historyIndex + 1];

    set({
      activeDocument:
        JSON.parse(
          JSON.stringify(next)
        ),

      historyIndex:
        historyIndex + 1,

      saveStatus: 'unsaved',
    });
  },
}));