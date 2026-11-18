import { create } from 'zustand';

interface ItemSelectionState {
  selectedIds: Set<string>;

  /**
   * Select or deselect one item.
   */
  toggleItem: (itemId: string) => void;

  /**
   * Select one item.
   */
  selectItem: (itemId: string) => void;

  /**
   * Deselect one item.
   */
  deselectItem: (itemId: string) => void;

  /**
   * Select multiple items.
   */
  selectItems: (itemIds: string[]) => void;

  /**
   * Select all visible items.
   */
  selectAll: (itemIds: string[]) => void;

  /**
   * Remove all selections.
   */
  clearSelection: () => void;

  /**
   * Check whether an item is selected.
   */
  isSelected: (itemId: string) => boolean;

  /**
   * Check whether every supplied item is selected.
   */
  areAllSelected: (itemIds: string[]) => boolean;

  /**
   * Number of selected items.
   */
  getSelectedCount: () => number;
}

export const useItemSelectionStore =
  create<ItemSelectionState>((set, get) => ({
    selectedIds: new Set<string>(),

    toggleItem: (itemId) =>
      set((state) => {
        const next = new Set(state.selectedIds);

        if (next.has(itemId)) {
          next.delete(itemId);
        } else {
          next.add(itemId);
        }

        return {
          selectedIds: next,
        };
      }),

    selectItem: (itemId) =>
      set((state) => {
        const next = new Set(state.selectedIds);

        next.add(itemId);

        return {
          selectedIds: next,
        };
      }),

    deselectItem: (itemId) =>
      set((state) => {
        const next = new Set(state.selectedIds);

        next.delete(itemId);

        return {
          selectedIds: next,
        };
      }),

    selectItems: (itemIds) =>
      set((state) => {
        const next = new Set(state.selectedIds);

        itemIds.forEach((id) => {
          next.add(id);
        });

        return {
          selectedIds: next,
        };
      }),

    selectAll: (itemIds) =>
      set({
        selectedIds: new Set(itemIds),
      }),

    clearSelection: () =>
      set({
        selectedIds: new Set(),
      }),

    isSelected: (itemId) =>
      get().selectedIds.has(itemId),

    areAllSelected: (itemIds) => {
      if (itemIds.length === 0) {
        return false;
      }

      const selected =
        get().selectedIds;

      return itemIds.every((id) =>
        selected.has(id)
      );
    },

    getSelectedCount: () =>
      get().selectedIds.size,
  }));

