import React, { useEffect, useState } from 'react';
import {
  FolderPlus,
  Trash2,
  RefreshCw,
  Folder,
  Package,
  ChevronRight,
  X,
} from 'lucide-react';
import { toast } from 'sonner';

import {
  sectionService,
  Section,
} from '../../services';

import { useItemSelectionStore } from '../../stores';

interface SectionsListProps {
  onClose?: () => void;
}

export const SectionsList: React.FC<SectionsListProps> = ({
  onClose,
}) => {
  const [sections, setSections] = useState<Section[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSectionId, setSelectedSectionId] = useState<
    string | null
  >(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const {
    selectedIds,
    clearSelection,
  } = useItemSelectionStore();

  const selectedItemIds = Array.from(selectedIds);

  const loadSections = async () => {
    try {
      setLoading(true);

      const data = await sectionService.listSections();

      setSections(data);
    } catch (error) {
      console.error('FETCH SECTIONS ERROR:', error);

      toast.error('Unable to load sections');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSections();
  }, []);

  const handleDeleteSection = async (
    sectionId: string,
    sectionName: string
  ) => {
    const confirmed = window.confirm(
      `Move "${sectionName}" to Recycle Bin?`
    );

    if (!confirmed) {
      return;
    }

    try {
      await sectionService.deleteSection(sectionId);

      toast.success('Section moved to Recycle Bin');

      setSelectedSectionId(null);

      await loadSections();
    } catch (error) {
      console.error('DELETE SECTION ERROR:', error);

      toast.error('Failed to delete section');
    }
  };

  const handleCreateSuccess = async () => {
    setShowCreateForm(false);

    clearSelection();

    await loadSections();

    toast.success('Section created successfully');
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center bg-slate-950">
        <div className="flex items-center gap-3 text-slate-400">
          <RefreshCw
            size={18}
            className="animate-spin"
          />

          <span>Loading sections...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-slate-950 text-slate-100">
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-slate-800 px-6 py-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
              <Folder size={20} />
            </div>

            <div>
              <h1 className="text-lg font-semibold text-white">
                Sections
              </h1>

              <p className="text-sm text-slate-400">
                Organize your items into reusable sections
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadSections}
            className="flex h-9 items-center gap-2 rounded-lg border border-slate-700 px-3 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            <RefreshCw size={15} />

            Refresh
          </button>

          <button
            type="button"
            onClick={() => setShowCreateForm(true)}
            className="flex h-9 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white transition hover:bg-indigo-500"
          >
            <FolderPlus size={16} />

            Add Section
          </button>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-800 hover:text-white"
              title="Close"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Selection information */}
      {selectedItemIds.length > 0 && (
        <div className="shrink-0 border-b border-indigo-500/20 bg-indigo-500/5 px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-indigo-300">
              <Package size={16} />

              <span>
                {selectedItemIds.length} item
                {selectedItemIds.length !== 1 ? 's' : ''}{' '}
                selected from Items
              </span>
            </div>

            <button
              type="button"
              onClick={clearSelection}
              className="text-xs text-slate-400 hover:text-white"
            >
              Clear selection
            </button>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="min-h-0 flex-1 overflow-y-auto p-6">
        {sections.length === 0 ? (
          <div className="flex h-full min-h-[400px] items-center justify-center">
            <div className="max-w-md text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-900 text-slate-500">
                <Folder size={30} />
              </div>

              <h2 className="text-lg font-semibold text-white">
                No sections yet
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-400">
                Create a section to organize multiple items
                together for faster document creation.
              </p>

              <button
                type="button"
                onClick={() => setShowCreateForm(true)}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500"
              >
                <FolderPlus size={16} />

                Create your first section
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {sections.map((section) => {
              const isSelected =
                selectedSectionId === section.id;

              return (
                <div
                  key={section.id}
                  onClick={() =>
                    setSelectedSectionId(section.id)
                  }
                  className={[
                    'group cursor-pointer rounded-2xl border p-5 transition-all',
                    isSelected
                      ? 'border-indigo-500 bg-indigo-500/10 shadow-lg shadow-indigo-500/10'
                      : 'border-slate-800 bg-slate-900/60 hover:border-slate-700 hover:bg-slate-900',
                  ].join(' ')}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={[
                          'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
                          isSelected
                            ? 'bg-indigo-500/20 text-indigo-300'
                            : 'bg-slate-800 text-slate-400',
                        ].join(' ')}
                      >
                        <Folder size={21} />
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate font-semibold text-white">
                          {section.name}
                        </h3>

                        <p className="mt-0.5 text-xs text-slate-500">
                          {section.items?.length ?? 0} item
                          {(section.items?.length ?? 0) !== 1
                            ? 's'
                            : ''}
                        </p>
                      </div>
                    </div>

                    <ChevronRight
                      size={18}
                      className={[
                        'shrink-0 transition',
                        isSelected
                          ? 'text-indigo-400'
                          : 'text-slate-600 group-hover:text-slate-400',
                      ].join(' ')}
                    />
                  </div>

                  {section.description && (
                    <p className="mt-4 line-clamp-2 text-sm leading-5 text-slate-400">
                      {section.description}
                    </p>
                  )}

                  <div className="mt-5 flex items-center justify-between border-t border-slate-800 pt-4">
                    <span
                      className={[
                        'rounded-full px-2.5 py-1 text-xs',
                        section.is_active
                          ? 'bg-emerald-500/10 text-emerald-400'
                          : 'bg-slate-800 text-slate-500',
                      ].join(' ')}
                    >
                      {section.is_active
                        ? 'Active'
                        : 'Inactive'}
                    </span>

                    {isSelected && (
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();

                          handleDeleteSection(
                            section.id,
                            section.name
                          );
                        }}
                        className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-red-400 transition hover:bg-red-500/10 hover:text-red-300"
                      >
                        <Trash2 size={14} />

                        Delete
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Section Modal */}
      {showCreateForm && (
        <SectionCreateModal
          itemIds={selectedItemIds}
          onClose={() => setShowCreateForm(false)}
          onSuccess={handleCreateSuccess}
        />
      )}
    </div>
  );
};

interface SectionCreateModalProps {
  itemIds: string[];
  onClose: () => void;
  onSuccess: () => void;
}

const SectionCreateModal: React.FC<
  SectionCreateModalProps
> = ({
  itemIds,
  onClose,
  onSuccess,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] =
    useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (
    event: React.FormEvent
  ) => {
    event.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName) {
      toast.error('Section name is required');
      return;
    }

    if (itemIds.length === 0) {
      toast.error(
        'Select at least one item before creating a section'
      );
      return;
    }

    try {
      setSaving(true);

      await sectionService.createSection({
        name: trimmedName,
        description:
          description.trim() || null,
        item_ids: itemIds,
      });

      onSuccess();
    } catch (error) {
      console.error(
        'CREATE SECTION ERROR:',
        error
      );

      toast.error('Failed to create section');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div>
            <h2 className="font-semibold text-white">
              Create Section
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {itemIds.length} selected item
              {itemIds.length !== 1 ? 's' : ''} will be
              added
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 p-6"
        >
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Section name
            </label>

            <input
              autoFocus
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              placeholder="e.g. Electrical Materials"
              maxLength={255}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Description
              <span className="ml-1 text-slate-600">
                (optional)
              </span>
            </label>

            <textarea
              value={description}
              onChange={(event) =>
                setDescription(
                  event.target.value
                )
              }
              placeholder="Describe what this section contains..."
              rows={4}
              className="w-full resize-none rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-500"
            />
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <div className="flex items-center gap-2 text-sm text-slate-300">
              <Package size={16} />

              <span>
                {itemIds.length} items selected
              </span>
            </div>

            <p className="mt-1 text-xs text-slate-500">
              These items will be associated with this
              section.
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving && (
                <RefreshCw
                  size={15}
                  className="animate-spin"
                />
              )}

              {saving
                ? 'Creating...'
                : 'Create Section'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SectionsList;