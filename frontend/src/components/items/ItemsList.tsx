import React, {
  useCallback,
  useEffect,
  useState,
} from 'react';

import {
  Box,
  Plus,
  Search,
  LayoutGrid,
  List,
  Trash2,
  Edit3,
  Eye,
  X,
  FilePlus2,
  Check,
} from 'lucide-react';

import { useUIStore } from '../../stores/uiStore';
import { useItemSelectionStore } from '../../stores/itemSelectionStore';
import { itemService } from '../../services/itemService';
import { Item } from '../../types/item';
import { toast } from 'sonner';
import { DocumentTypeSelector } from '../document-types';
import { documentService } from '../../services/documentService';
import { useDocumentStore } from '../../stores/documentStore';

export const ItemsList: React.FC = () => {
  /*
   * ============================================================
   * GLOBAL NAVIGATION
   * ============================================================
   */

  const setActiveTab = useUIStore(
    (state) => state.setActiveTab
  );

  const {
    setDocuments,
    setActiveDocument,
  } = useDocumentStore();

  /*
   * ============================================================
   * GLOBAL ITEM SELECTION
   * ============================================================
   */

  const selectedIds = useItemSelectionStore(
    (state) => state.selectedIds
  );

  const toggleItem = useItemSelectionStore(
    (state) => state.toggleItem
  );

  const selectAllItems = useItemSelectionStore(
    (state) => state.selectAll
  );

  const clearSelection = useItemSelectionStore(
    (state) => state.clearSelection
  );

  /*
   * ============================================================
   * LOCAL UI STATE
   * ============================================================
   */

  const [items, setItems] = useState<Item[]>([]);

  const [viewMode, setViewMode] =
    useState<'card' | 'table'>('card');

  const [search, setSearch] = useState('');

  const [editingItem, setEditingItem] =
    useState<Partial<Item> | null>(null);

  const [showModal, setShowModal] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [selectedItem, setSelectedItem] =
    useState<Item | null>(null);

  const [showDetails, setShowDetails] =
    useState(false);

  const [uploadingImage, setUploadingImage] =
    useState(false);

  const [
    showDocumentTypeSelector,
    setShowDocumentTypeSelector,
  ] = useState(false);

  const [creatingDocument, setCreatingDocument] =
    useState(false);

  /*
   * ============================================================
   * IMAGE URL
   * ============================================================
   */

  const getImageUrl = useCallback(
    (imageUrl?: string | null): string | undefined => {
      if (!imageUrl) {
        return undefined;
      }

      if (
        imageUrl.startsWith('http://') ||
        imageUrl.startsWith('https://')
      ) {
        return imageUrl;
      }

      if (imageUrl.startsWith('/')) {
        return `http://localhost:8000${imageUrl}`;
      }

      return `http://localhost:8000/${imageUrl}`;
    },
    []
  );

  /*
   * ============================================================
   * FETCH ITEMS
   * ============================================================
   *
   * This is the single source used whenever inventory needs
   * to be refreshed:
   *
   * - Initial page load
   * - Search
   * - Inventory refresh event
   * - Item create/update
   * - Item delete
   * ============================================================
   */

  const fetchItems = useCallback(async () => {
    try {
      setLoading(true);

      const data = await itemService.listItems(search);

      setItems(data);

      /*
       * Remove selected IDs that no longer exist
       * in the current visible item list.
       *
       * Read the latest selection directly from Zustand
       * so selection changes do NOT recreate fetchItems().
       */
      const currentSelectedIds =
        useItemSelectionStore.getState().selectedIds;

      const visibleIds = new Set(
        data.map((item) => item.id)
      );

      const stillSelected = Array.from(
        currentSelectedIds
      ).filter((id) =>
        visibleIds.has(id)
      );

      if (
        stillSelected.length !==
        currentSelectedIds.size
      ) {
        useItemSelectionStore
          .getState()
          .selectAll(stillSelected);
      }
    } catch (error: any) {
      console.error(
        'FETCH ITEMS ERROR:',
        error
      );

      toast.error(
        error?.response?.data?.detail ||
        'Failed to load inventory items'
      );
    } finally {
      setLoading(false);
    }
  }, [search]);

  /*
   * ============================================================
   * INITIAL LOAD + SEARCH
   * ============================================================
   *
   * Search is debounced so the API is not called on every
   * keyboard character immediately.
   * ============================================================
   */

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchItems();
    }, 300);

    return () => {
      window.clearTimeout(timer);
    };
  }, [fetchItems]);

  /*
   * ============================================================
   * INVENTORY REFRESH EVENT
   * ============================================================
   *
   * Document/Spreadsheet changes dispatch:
   *
   * window.dispatchEvent(
   *   new CustomEvent('inventory:refresh')
   * )
   *
   * This listener reloads the inventory from the backend.
   *
   * Example:
   *
   * Stock 10
   *      ↓
   * Add item to Invoice
   *      ↓
   * Backend stock = 9
   *      ↓
   * inventory:refresh
   *      ↓
   * fetchItems()
   *      ↓
   * Card displays Stock: 9
   * ============================================================
   */

  useEffect(() => {
    const handleInventoryRefresh = () => {
      console.log(
        'INVENTORY REFRESH EVENT RECEIVED'
      );

      void fetchItems();
    };

    window.addEventListener(
      'inventory:refresh',
      handleInventoryRefresh
    );

    return () => {
      window.removeEventListener(
        'inventory:refresh',
        handleInventoryRefresh
      );
    };
  }, [fetchItems]);

  /*
   * ============================================================
   * SELECTION
   * ============================================================
   */

  const handleToggleSelection = (
    itemId: string
  ) => {
    toggleItem(itemId);
  };

  const handleSelectAll = () => {
    if (items.length === 0) {
      return;
    }

    const allSelected = items.every(
      (item) => selectedIds.has(item.id)
    );

    if (allSelected) {
      clearSelection();
      return;
    }

    selectAllItems(
      items.map((item) => item.id)
    );
  };

  const allSelected =
    items.length > 0 &&
    items.every(
      (item) => selectedIds.has(item.id)
    );

  /*
   * ============================================================
   * NEW ITEM
   * ============================================================
   */

  const handleNewItem = () => {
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
      image_url: '',
    });

    setShowModal(true);
  };

  /*
   * ============================================================
   * EDIT ITEM
   * ============================================================
   */

  const handleEditItem = (
    item: Item
  ) => {
    setEditingItem({
      ...item,
    });

    setShowModal(true);
  };

  const closeItemModal = () => {
    setShowModal(false);
    setEditingItem(null);
    setUploadingImage(false);
  };

  /*
   * ============================================================
   * SAVE ITEM
   * ============================================================
   */

  const handleSaveItem = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    const name =
      editingItem?.name?.trim();

    const rate =
      Number(editingItem?.rate);

    if (!name) {
      toast.error(
        'Item name is required'
      );
      return;
    }

    if (
      !Number.isFinite(rate) ||
      rate <= 0
    ) {
      toast.error(
        'Rate must be greater than 0'
      );
      return;
    }

    const payload = {
      name,
      rate,

      sku:
        editingItem?.sku?.trim() ||
        undefined,

      image_url:
        editingItem?.image_url ||
        undefined,

      stock: Number(
        editingItem?.stock ?? 0
      ),

      unit:
        editingItem?.unit ||
        'Pcs',

      tax_rate: Number(
        editingItem?.tax_rate ?? 0
      ),

      quantity: Number(
        editingItem?.quantity ?? 0
      ),

      reserved: Number(
        editingItem?.reserved ?? 0
      ),

      low_stock_threshold: Number(
        editingItem?.low_stock_threshold ??
        0
      ),

      is_active:
        editingItem?.is_active ??
        true,

      description:
        editingItem?.description ||
        undefined,

      category_id:
        editingItem?.category_id ||
        undefined,
    };

    try {
      setLoading(true);

      if (editingItem?.id) {
        await itemService.updateItem(
          editingItem.id,
          payload
        );

        toast.success(
          'Item updated successfully'
        );
      } else {
        await itemService.createItem(
          payload
        );

        toast.success(
          'Item created successfully'
        );
      }

      closeItemModal();

      await fetchItems();
    } catch (error: any) {
      console.error(
        'SAVE ITEM ERROR:',
        error
      );

      toast.error(
        error?.response?.data?.detail ||
        error?.response?.data?.message ||
        'Failed to save item'
      );
    } finally {
      setLoading(false);
    }
  };

  /*
   * ============================================================
   * IMAGE UPLOAD
   * ============================================================
   */

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file =
      e.target.files?.[0];

    if (!file) {
      return;
    }

    if (
      file.size >
      5 * 1024 * 1024
    ) {
      toast.error(
        'Image size must be 5MB or less'
      );

      e.target.value = '';
      return;
    }

    try {
      setUploadingImage(true);

      const imageUrl =
        await itemService.uploadImage(
          file
        );

      setEditingItem(
        (previous) => ({
          ...previous,
          image_url: imageUrl,
        })
      );

      toast.success(
        'Image uploaded successfully'
      );
    } catch (error: any) {
      console.error(
        'IMAGE UPLOAD ERROR:',
        error
      );

      toast.error(
        error?.response?.data?.detail ||
        'Failed to upload image'
      );
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  /*
   * ============================================================
   * DELETE / RECYCLE BIN
   * ============================================================
   */

  const handleDeleteSelected =
    async () => {
      if (selectedIds.size === 0) {
        return;
      }

      const count =
        selectedIds.size;

      const confirmed =
        window.confirm(
          `Move ${count} selected item${count === 1 ? '' : 's'
          } to Recycle Bin?`
        );

      if (!confirmed) {
        return;
      }

      try {
        setLoading(true);

        await itemService.bulkDeleteItems(
          Array.from(selectedIds)
        );

        toast.success(
          `${count} item${count === 1 ? '' : 's'
          } moved to Recycle Bin`
        );

        clearSelection();

        await fetchItems();
      } catch (error: any) {
        console.error(
          'MOVE TO RECYCLE BIN ERROR:',
          error
        );

        toast.error(
          error?.response?.data?.detail ||
          'Failed to move items to Recycle Bin'
        );
      } finally {
        setLoading(false);
      }
    };

  /*
   * ============================================================
   * ADD ITEMS TO EXISTING DOCUMENT
   * ============================================================
   */

  const handleAddToDocument = async (
    documentId: string,
    selectedItemIds: string[]
  ) => {
    if (!documentId) {
      toast.error(
        'Please select a document'
      );
      return;
    }

    if (
      selectedItemIds.length === 0
    ) {
      toast.error(
        'Please select at least one item'
      );
      return;
    }

    try {
      setLoading(true);

      const updatedDocument =
        await documentService.addItemsToDocument(
          documentId,
          selectedItemIds
        );

      console.log(
        'ADD ITEMS RESPONSE:',
        updatedDocument
      );

      useDocumentStore
        .getState()
        .updateDocumentFromServer(
          updatedDocument
        );

      /*
       * Backend stock has changed.
       * Refresh inventory immediately.
       */
      window.dispatchEvent(
        new CustomEvent(
          'inventory:refresh'
        )
      );

      toast.success(
        `${selectedItemIds.length} item${selectedItemIds.length > 1
          ? 's'
          : ''
        } added to document`
      );

      setShowDocumentTypeSelector(
        false
      );
    } catch (error: any) {
      console.error(
        'ADD ITEMS TO DOCUMENT FAILED:',
        error
      );

      toast.error(
        error?.response?.data?.detail ||
        'Failed to add items to document'
      );
    } finally {
      setLoading(false);
    }
  };

  /*
   * ============================================================
   * CREATE DOCUMENT FROM SELECTED ITEMS
   * ============================================================
   */

  const handleDocumentTypeSelected =
    async (
      documentType: import('../../types/document').DocumentType
    ) => {
      if (selectedIds.size === 0) {
        toast.error(
          'Select at least one item'
        );
        return;
      }

      try {
        setCreatingDocument(true);

        const itemIds =
          Array.from(selectedIds);

        console.log(
          'CREATE DOCUMENT FROM ITEMS:',
          {
            documentType,
            itemIds,
          }
        );

        /*
         * 1. Create empty document
         */
        const newDocument =
          await documentService.createDocument(
            documentType
          );

        console.log(
          'NEW DOCUMENT:',
          newDocument
        );

        /*
         * 2. Add selected inventory items.
         *
         * addItemsToDocument() POSTs the items
         * and then GETs the fresh document.
         */
        const updatedDocument =
          await documentService.addItemsToDocument(
            newDocument.id,
            itemIds
          );

        console.log(
          'FRESH DOCUMENT FROM BACKEND:',
          updatedDocument
        );

        console.log(
          'FRESH TABLES:',
          updatedDocument.tables
        );

        console.log(
          'FRESH ROWS:',
          updatedDocument.tables?.[0]?.rows
        );

        console.log(
          'FRESH ROW COUNT:',
          updatedDocument.tables?.[0]?.rows?.length
        );

        /*
         * 3. Update Zustand immediately.
         */
        useDocumentStore
          .getState()
          .updateDocumentFromServer(
            updatedDocument
          );

        /*
         * 4. Update documents list immediately.
         */
        const currentDocuments =
          useDocumentStore
            .getState()
            .documents;

        const existingIndex =
          currentDocuments.findIndex(
            (doc) =>
              doc.id ===
              updatedDocument.id
          );

        if (existingIndex === -1) {
          useDocumentStore
            .getState()
            .setDocuments([
              updatedDocument,
              ...currentDocuments,
            ]);
        } else {
          const nextDocuments = [
            ...currentDocuments,
          ];

          nextDocuments[
            existingIndex
          ] = updatedDocument;

          useDocumentStore
            .getState()
            .setDocuments(
              nextDocuments
            );
        }

        /*
         * 5. IMPORTANT:
         * Inventory stock was changed by
         * addItemsToDocument().
         *
         * Notify ItemsList so the card/table
         * gets the fresh stock immediately.
         */
        window.dispatchEvent(
          new CustomEvent(
            'inventory:refresh'
          )
        );

        /*
         * 6. Clear selection.
         */
        clearSelection();

        /*
         * 7. Close selector.
         */
        setShowDocumentTypeSelector(
          false
        );

        /*
         * 8. Open workspace.
         */
        setActiveDocument(
          updatedDocument
        );

        setActiveTab(
          'workspace'
        );

        toast.success(
          `${itemIds.length} item${itemIds.length === 1
            ? ''
            : 's'
          } added to ${documentType}`
        );
      } catch (error: any) {
        console.error(
          'CREATE DOCUMENT FROM ITEMS ERROR:',
          error
        );

        const detail = String(
          error?.response?.data?.detail ||
          error?.response?.data?.message ||
          ''
        );

        let description = 'Unable to add the selected item.';

        if (detail.toLowerCase().includes('insufficient stock')) {
          const match = detail.match(
            /item '([^']+)'.*Available stock:\s*(\d+)/i
          );

          description = match
            ? `"${match[1]}" is currently out of stock. Please update the stock quantity and try again.`
            : 'One or more selected items are out of stock. Please update the stock quantity and try again.';
        } else if (detail) {
          description = detail;
        }

        toast.error('Failed to add item', {
          description,
          duration: 4500,
        });
      } finally {
        setCreatingDocument(false);
      }
    };

  /*
   * ============================================================
   * DETAILS
   * ============================================================
   */

  const handleShowDetails = (
    item: Item
  ) => {
    setSelectedItem(item);
    setShowDetails(true);
  };

  const closeDetails = () => {
    setShowDetails(false);
    setSelectedItem(null);
  };

  /*
   * ============================================================
   * RENDER
   * ============================================================
   */

  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto">

      {/* ====================================================== */}
      {/* HEADER */}
      {/* ====================================================== */}

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">

        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Box className="w-5 h-5 text-emerald-400" />

            <span>
              Reusable Items Inventory
            </span>
          </h2>

          <p className="text-xs text-slate-400">
            Manage reusable product catalog across all business documents.
          </p>
        </div>

        <div className="flex items-center gap-3">

          {/* View mode */}
          <div className="flex items-center bg-slate-900 border border-slate-800 p-0.5 rounded-xl">

            <button
              type="button"
              onClick={() =>
                setViewMode('card')
              }
              className={`p-1.5 rounded-lg text-xs font-medium flex items-center gap-1 ${viewMode === 'card'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white'
                }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Cards
            </button>

            <button
              type="button"
              onClick={() =>
                setViewMode('table')
              }
              className={`p-1.5 rounded-lg text-xs font-medium flex items-center gap-1 ${viewMode === 'table'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white'
                }`}
            >
              <List className="w-3.5 h-3.5" />
              Table
            </button>

          </div>

          {/* New item */}
          <button
            type="button"
            onClick={handleNewItem}
            className="h-9 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-xl flex items-center gap-1.5 shadow-lg shadow-indigo-600/20"
          >
            <Plus className="w-4 h-4" />
            New Item
          </button>

        </div>
      </div>

      {/* ====================================================== */}
      {/* SELECTION TOOLBAR */}
      {/* ====================================================== */}

      {selectedIds.size > 0 && (
        <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 p-3 bg-slate-900/95 backdrop-blur-xl border border-indigo-500/30 rounded-xl shadow-xl shadow-black/20">

          <div className="flex items-center gap-3">

            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400">
              <Check className="w-4 h-4" />
            </div>

            <div>
              <p className="text-xs font-semibold text-white">
                {selectedIds.size} item
                {selectedIds.size === 1
                  ? ''
                  : 's'} selected
              </p>

              <p className="text-[10px] text-slate-500">
                Choose an action for the selected items
              </p>
            </div>

          </div>

          <div className="flex items-center gap-2">

            {/* Select All / Clear */}
            {items.length > 0 && (
              <button
                type="button"
                onClick={
                  handleSelectAll
                }
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs"
              >
                {allSelected
                  ? 'Clear Selection'
                  : 'Select All'}
              </button>
            )}

            {/* Add to Document */}
            <button
              type="button"
              onClick={() =>
                setShowDocumentTypeSelector(
                  true
                )
              }
              disabled={
                creatingDocument
              }
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg text-xs font-medium flex items-center gap-1.5"
            >
              <FilePlus2 className="w-3.5 h-3.5" />

              {creatingDocument
                ? 'Creating...'
                : 'Add to Document'}
            </button>

            <DocumentTypeSelector
              open={
                showDocumentTypeSelector
              }
              selectedItemCount={
                selectedIds.size
              }
              onClose={() =>
                setShowDocumentTypeSelector(
                  false
                )
              }
              onSelect={
                handleDocumentTypeSelected
              }
            />

            {/* Delete */}
            <button
              type="button"
              onClick={
                handleDeleteSelected
              }
              disabled={loading}
              className="px-3 py-1.5 bg-rose-600/20 hover:bg-rose-600/30 disabled:opacity-50 text-rose-300 border border-rose-500/30 rounded-lg text-xs font-medium flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>

            {/* Clear */}
            <button
              type="button"
              onClick={
                clearSelection
              }
              className="p-1.5 text-slate-500 hover:text-white"
              aria-label="Clear selection"
            >
              <X className="w-4 h-4" />
            </button>

          </div>
        </div>
      )}

      {/* ====================================================== */}
      {/* SEARCH */}
      {/* ====================================================== */}

      <div className="relative max-w-md">

        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />

        <input
          type="text"
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
          placeholder="Filter inventory by name, SKU..."
          className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 outline-none focus:border-indigo-500"
        />

      </div>

      {/* ====================================================== */}
      {/* CONTENT */}
      {/* ====================================================== */}

      {loading ? (
        <div className="py-12 text-center text-xs text-slate-400">
          Loading catalog items...
        </div>
      ) : items.length === 0 ? (
        <div className="py-16 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-2xl">
          No inventory items found.
          Click "+ New Item" to populate your catalog.
        </div>
      ) : viewMode === 'card' ? (

        /* ==================================================== */
        /* CARD VIEW */
        /* ==================================================== */

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">

          {items.map((item) => {
            const rate =
              Number(item.rate ?? 0);

            const imageUrl =
              getImageUrl(
                item.image_url
              );

            const isSelected =
              selectedIds.has(
                item.id
              );

            const availableStock =
              Number(item.stock ?? 0) -
              Number(item.reserved ?? 0);

            const isLowStock =
              availableStock <=
              Number(item.low_stock_threshold ?? 0);

            return (
              <div
                key={item.id}
                onClick={() =>
                  handleToggleSelection(
                    item.id
                  )
                }
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  handleEditItem(item);
                }}
                className={`
                  relative overflow-hidden rounded-2xl
                  border cursor-pointer
                  transition-all duration-200
                  ${isSelected
                    ? `
                        bg-indigo-600/20
                        border-indigo-500
                        ring-2
                        ring-indigo-500/30
                        shadow-xl
                        shadow-indigo-950/40
                      `
                    : `
                        bg-slate-900/60
                        border-slate-800
                        hover:border-slate-700
                        hover:bg-slate-900
                      `
                  }
                `}
              >

                {/* Selected indicator */}
                {isSelected && (
                  <div className="absolute top-3 left-3 z-10 w-6 h-6 rounded-full bg-indigo-600 border-2 border-indigo-300 flex items-center justify-center shadow-lg">
                    <Check className="w-3.5 h-3.5 text-white" />
                  </div>
                )}

                {/* Image */}
                <div className="h-40 bg-slate-950 flex items-center justify-center overflow-hidden">

                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display =
                          'none';
                      }}
                    />
                  ) : (
                    <Box className="w-12 h-12 text-slate-700" />
                  )}

                </div>

                {/* Content */}
                <div className="p-4 space-y-3">

                  <div className="min-w-0">

                    <h3 className="font-semibold text-sm text-slate-100 truncate">
                      {item.name}
                    </h3>

                    <span className="text-[10px] text-slate-400 font-mono">
                      SKU: {item.sku || 'N/A'}
                    </span>

                  </div>

                  {/* Price / Stock */}
                  <div className="flex items-baseline justify-between pt-2 border-t border-slate-800/60">

                    <span className="text-base font-bold text-emerald-400">
                      ₹{rate.toFixed(2)}
                    </span>

                    <span
                      className={`text-[11px] font-medium ${isLowStock
                        ? 'text-rose-400'
                        : 'text-emerald-400'
                        }`}
                    >
                      {isLowStock
                        ? `Low Stock: ${availableStock}`
                        : `Stock: ${availableStock}`}{' '}
                      {item.unit}
                    </span>

                  </div>

                  {/* More Details */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();

                      handleShowDetails(
                        item
                      );
                    }}
                    className="w-full h-8 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    More Details
                  </button>

                </div>
              </div>
            );
          })}

        </div>

      ) : (

        /* ==================================================== */
        /* TABLE VIEW */
        /* ==================================================== */

        <div className="border border-slate-800 rounded-2xl overflow-hidden bg-slate-900/60">

          <div className="overflow-x-auto">

            <table className="w-full text-left text-xs text-slate-300">

              <thead className="bg-slate-950 border-b border-slate-800 text-[11px] text-slate-400 uppercase">

                <tr>
                  <th className="p-3">
                    S.No
                  </th>

                  <th className="p-3">
                    Image
                  </th>

                  <th className="p-3">
                    Name
                  </th>

                  <th className="p-3">
                    SKU
                  </th>

                  <th className="p-3 text-right">
                    Rate
                  </th>

                  <th className="p-3 text-right">
                    Stock
                  </th>

                  <th className="p-3 text-center">
                    Unit
                  </th>

                  <th className="p-3 text-center">
                    Status
                  </th>

                  <th className="p-3 text-center">
                    Details
                  </th>
                </tr>

              </thead>

              <tbody>

                {items.map(
                  (item, idx) => {
                    const rate =
                      Number(
                        item.rate ?? 0
                      );

                    const imageUrl =
                      getImageUrl(
                        item.image_url
                      );

                    const isSelected =
                      selectedIds.has(
                        item.id
                      );

                    return (
                      <tr
                        key={item.id}
                        onClick={() =>
                          handleToggleSelection(
                            item.id
                          )
                        }
                        onDoubleClick={() =>
                          handleEditItem(
                            item
                          )
                        }
                        className={`
                          border-b
                          border-slate-800/40
                          cursor-pointer
                          transition-colors
                          ${isSelected
                            ? 'bg-indigo-600/15'
                            : 'hover:bg-slate-800/40'
                          }
                        `}
                      >

                        <td className="p-3 text-slate-500 font-mono">
                          {idx + 1}
                        </td>

                        <td className="p-3">

                          <div className="w-10 h-10 rounded-lg bg-slate-950 border border-slate-800 overflow-hidden flex items-center justify-center">

                            {imageUrl ? (
                              <img
                                src={imageUrl}
                                alt={item.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Box className="w-5 h-5 text-slate-700" />
                            )}

                          </div>

                        </td>

                        <td className="p-3 font-medium text-slate-100">
                          {item.name}
                        </td>

                        <td className="p-3 text-slate-400 font-mono">
                          {item.sku || 'N/A'}
                        </td>

                        <td className="p-3 text-right font-semibold text-emerald-400">
                          ₹{rate.toFixed(2)}
                        </td>

                        <td className="p-3 text-right">
                          {item.stock}
                        </td>

                        <td className="p-3 text-center text-slate-400">
                          {item.unit}
                        </td>

                        <td className="p-3 text-center">

                          <span
                            className={`inline-flex px-2 py-1 rounded-md text-[11px] font-medium ${item.is_active
                              ? 'bg-emerald-500/10 text-emerald-400'
                              : 'bg-rose-500/10 text-rose-400'
                              }`}
                          >
                            {item.is_active
                              ? 'Active'
                              : 'Inactive'}
                          </span>

                        </td>

                        <td className="p-3 text-center">

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();

                              handleShowDetails(
                                item
                              );
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-[11px]"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Details
                          </button>

                        </td>

                      </tr>
                    );
                  }
                )}

              </tbody>

            </table>

          </div>

        </div>
      )}

      {/* ====================================================== */}
      {/* DETAILS MODAL */}
      {/* ====================================================== */}

      {showDetails &&
        selectedItem && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            onClick={closeDetails}
          >

            <div
              className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden"
              onClick={(e) =>
                e.stopPropagation()
              }
            >

              <div className="flex items-center justify-between p-5 border-b border-slate-800">

                <div>
                  <h3 className="text-lg font-semibold text-white">
                    {selectedItem.name}
                  </h3>

                  <p className="text-xs text-slate-400">
                    Item Details
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeDetails}
                  className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>

              </div>

              <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-6">

                <div className="h-64 bg-slate-950 rounded-xl overflow-hidden flex items-center justify-center">

                  {getImageUrl(
                    selectedItem.image_url
                  ) ? (
                    <img
                      src={getImageUrl(
                        selectedItem.image_url
                      )}
                      alt={
                        selectedItem.name
                      }
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <Box className="w-16 h-16 text-slate-700" />
                  )}

                </div>

                <div className="space-y-3">

                  <div>
                    <p className="text-[11px] text-slate-500">
                      Name
                    </p>

                    <p className="text-sm text-white">
                      {selectedItem.name}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] text-slate-500">
                      SKU
                    </p>

                    <p className="text-sm text-slate-200">
                      {selectedItem.sku ||
                        'N/A'}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">

                    <div>
                      <p className="text-[11px] text-slate-500">
                        Rate
                      </p>

                      <p className="text-sm font-semibold text-emerald-400">
                        ₹
                        {Number(
                          selectedItem.rate ??
                          0
                        ).toFixed(2)}
                      </p>
                    </div>

                    <div>
                      <p className="text-[11px] text-slate-500">
                        Tax
                      </p>

                      <p className="text-sm text-slate-200">
                        {Number(
                          selectedItem.tax_rate ??
                          0
                        )}
                        %
                      </p>
                    </div>

                  </div>

                  <div className="grid grid-cols-2 gap-4">

                    <div>
                      <p className="text-[11px] text-slate-500">
                        Stock
                      </p>

                      <p className="text-sm text-slate-200">
                        {selectedItem.stock}{' '}
                        {selectedItem.unit}
                      </p>
                    </div>

                    <div>
                      <p className="text-[11px] text-slate-500">
                        Reserved
                      </p>

                      <p className="text-sm text-slate-200">
                        {selectedItem.reserved}
                      </p>
                    </div>

                  </div>

                  <div>
                    <p className="text-[11px] text-slate-500">
                      Low Stock Threshold
                    </p>

                    <p className="text-sm text-slate-200">
                      {
                        selectedItem.low_stock_threshold
                      }
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] text-slate-500">
                      Description
                    </p>

                    <p className="text-sm text-slate-300">
                      {
                        selectedItem.description ||
                        'No description available.'
                      }
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] text-slate-500">
                      Status
                    </p>

                    <span
                      className={`inline-flex px-2 py-1 rounded-md text-[11px] font-medium ${selectedItem.is_active
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : 'bg-rose-500/10 text-rose-400'
                        }`}
                    >
                      {selectedItem.is_active
                        ? 'Active'
                        : 'Inactive'}
                    </span>
                  </div>

                </div>

              </div>

              <div className="flex justify-end gap-2 p-5 border-t border-slate-800">

                <button
                  type="button"
                  onClick={() => {
                    closeDetails();
                    handleEditItem(
                      selectedItem
                    );
                  }}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-medium flex items-center gap-1.5"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit Item
                </button>

                <button
                  type="button"
                  onClick={closeDetails}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs"
                >
                  Close
                </button>

              </div>

            </div>

          </div>
        )}

      {/* ====================================================== */}
      {/* CREATE / EDIT MODAL */}
      {/* ====================================================== */}

      {showModal &&
        editingItem && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            onClick={closeItemModal}
          >

            <form
              onSubmit={
                handleSaveItem
              }
              onClick={(e) =>
                e.stopPropagation()
              }
              className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
            >

              <div className="flex items-center justify-between">

                <h3 className="font-semibold text-sm text-slate-100">
                  {editingItem.id
                    ? 'Edit Item'
                    : 'New Item'}
                </h3>

                <button
                  type="button"
                  onClick={
                    closeItemModal
                  }
                  className="p-1 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>

              </div>

              {/* Image */}
              <div>

                <label className="text-[11px] text-slate-400 block mb-1">
                  Item Image
                </label>

                <div className="flex items-center gap-4">

                  <div className="w-24 h-24 rounded-xl bg-slate-950 border border-slate-800 overflow-hidden flex items-center justify-center">

                    {getImageUrl(
                      editingItem.image_url
                    ) ? (
                      <img
                        src={getImageUrl(
                          editingItem.image_url
                        )}
                        alt={
                          editingItem.name ||
                          'Item image'
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Box className="w-8 h-8 text-slate-700" />
                    )}

                  </div>

                  <div>

                    <input
                      id="item-image-upload"
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="hidden"
                      disabled={
                        uploadingImage
                      }
                      onChange={
                        handleImageUpload
                      }
                    />

                    <label
                      htmlFor="item-image-upload"
                      className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium ${uploadingImage
                        ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        : 'bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer'
                        }`}
                    >
                      {uploadingImage
                        ? 'Uploading...'
                        : 'Choose Image'}
                    </label>

                    <p className="text-[10px] text-slate-500 mt-2">
                      JPG, PNG, WEBP or GIF
                    </p>

                    <p className="text-[10px] text-slate-500">
                      Maximum size: 5MB
                    </p>

                  </div>

                </div>

              </div>

              {/* Name */}
              <div>

                <label className="text-[11px] text-slate-400 block mb-1">
                  Item Name *
                </label>

                <input
                  type="text"
                  required
                  value={
                    editingItem.name ||
                    ''
                  }
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      name: e.target.value,
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
                />

              </div>

              {/* Rate / SKU */}
              <div className="grid grid-cols-2 gap-3">

                <div>

                  <label className="text-[11px] text-slate-400 block mb-1">
                    Rate (₹) *
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={
                      editingItem.rate ??
                      0
                    }
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        rate:
                          parseFloat(
                            e.target.value
                          ) || 0,
                      })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
                  />

                </div>

                <div>

                  <label className="text-[11px] text-slate-400 block mb-1">
                    SKU
                  </label>

                  <input
                    type="text"
                    value={
                      editingItem.sku ||
                      ''
                    }
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        sku:
                          e.target.value,
                      })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
                  />

                </div>

              </div>

              {/* Stock / Unit */}
              <div className="grid grid-cols-2 gap-3">

                <div>

                  <label className="text-[11px] text-slate-400 block mb-1">
                    Stock Count
                  </label>

                  <input
                    type="number"
                    min="0"
                    value={
                      editingItem.stock ??
                      0
                    }
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        stock:
                          parseInt(
                            e.target.value,
                            10
                          ) || 0,
                      })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
                  />

                </div>

                <div>

                  <label className="text-[11px] text-slate-400 block mb-1">
                    Unit
                  </label>

                  <input
                    type="text"
                    value={
                      editingItem.unit ||
                      'Pcs'
                    }
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        unit:
                          e.target.value,
                      })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
                  />

                </div>

              </div>

              {/* Actions */}
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">

                <button
                  type="button"
                  onClick={
                    closeItemModal
                  }
                  className="px-3 py-1.5 text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    loading ||
                    uploadingImage
                  }
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium text-xs rounded-lg"
                >
                  {loading
                    ? 'Saving...'
                    : editingItem.id
                      ? 'Save Changes'
                      : 'Add Item'}
                </button>

              </div>

            </form>

          </div>
        )}

    </div>
  );
};