import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Check, Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import {
  createCategory,
  deleteCategory,
  extractApiError,
  updateCategory,
} from '../api/client';
import type { Category } from '../types';
import { ConfirmDialog } from './ConfirmDialog';

interface CategoryModalProps {
  isOpen: boolean;
  categories: Category[];
  onClose: () => void;
}

const PRESET_COLORS = [
  '#18181B',
  '#52525B',
  '#059669',
  '#D97706',
  '#DC2626',
  '#7C3AED',
  '#0284C7',
  '#DB2777',
];

export const CategoryModal = ({ isOpen, categories, onClose }: CategoryModalProps) => {
  const queryClient = useQueryClient();
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState(PRESET_COLORS[0]);
  const [formError, setFormError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editColor, setEditColor] = useState(PRESET_COLORS[0]);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);

  // Invalidasi cache kategori dan tugas agar perubahan label/warna langsung tampil di dashboard
  const invalidateAll = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['categories'] }),
      queryClient.invalidateQueries({ queryKey: ['tasks'] }),
    ]);

  const createMutation = useMutation({
    mutationFn: createCategory,
    onSuccess: async () => {
      await invalidateAll();
      setNewName('');
      setNewColor(PRESET_COLORS[0]);
      setFormError(null);
      toast.success('Kategori berhasil ditambahkan');
    },
    onError: (error) => {
      const apiError = extractApiError(error);
      setFormError(apiError.errors?.name || apiError.message);
      toast.error(apiError.message);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, name, color }: { id: string; name: string; color: string }) =>
      updateCategory(id, { name, color }),
    onSuccess: async () => {
      await invalidateAll();
      setEditingId(null);
      toast.success('Kategori berhasil diperbarui');
    },
    onError: (error) => toast.error(extractApiError(error).message),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCategory,
    onSuccess: async () => {
      await invalidateAll();
      setDeletingCategory(null);
      toast.success('Kategori berhasil dihapus');
    },
    onError: (error) => toast.error(extractApiError(error).message),
  });

  if (!isOpen) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) {
      setFormError('Nama kategori wajib diisi');
      return;
    }
    setFormError(null);
    createMutation.mutate({ name: trimmed, color: newColor });
  };

  const handleSaveEdit = (id: string) => {
    const trimmed = editName.trim();
    if (!trimmed) {
      toast.error('Nama kategori tidak boleh kosong');
      return;
    }
    updateMutation.mutate({ id, name: trimmed, color: editColor });
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/45 backdrop-blur-[1px] p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="category-modal-title"
      >
        <div className="w-full max-w-lg max-h-[90vh] flex flex-col bg-white rounded-xl shadow-lg border border-zinc-200 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200">
            <div>
              <h2 id="category-modal-title" className="text-base font-semibold text-zinc-900">
                Kelola Kategori
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                Kelompokkan tugas Anda dengan label warna kustom.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 overflow-y-auto space-y-6">
            <form
              onSubmit={handleCreate}
              className="space-y-3 bg-zinc-50 p-4 rounded-xl border border-zinc-200"
            >
              <label
                htmlFor="new-category-name"
                className="block text-sm font-medium text-zinc-900"
              >
                Tambah Kategori Baru
              </label>

              <div className="flex gap-2">
                <input
                  id="new-category-name"
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Contoh: Kuliah, Proyek, Pribadi"
                  maxLength={50}
                  className="flex-1 h-10 px-3 text-sm rounded-lg border border-zinc-300 bg-white text-zinc-900 placeholder:text-zinc-500 focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
                />
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="h-10 px-4 inline-flex items-center gap-1.5 text-sm font-medium text-white bg-zinc-900 rounded-lg hover:bg-zinc-800 disabled:opacity-60 transition-colors"
                >
                  {createMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                  Tambah
                </button>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-zinc-500">Warna:</span>
                {PRESET_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setNewColor(color)}
                    aria-label={`Pilih warna ${color}`}
                    className={`w-6 h-6 rounded-md transition ${
                      newColor === color ? 'ring-2 ring-offset-2 ring-zinc-900' : ''
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>

              {formError && <p className="text-xs text-red-600">{formError}</p>}
            </form>

            <div className="space-y-2.5">
              <h3 className="text-sm font-semibold text-zinc-900">
                Daftar Kategori ({categories.length})
              </h3>

              {categories.length === 0 ? (
                <p className="text-sm text-zinc-500 py-5 text-center border border-dashed border-zinc-300 rounded-xl">
                  Belum ada kategori. Tambahkan kategori pertama Anda di atas.
                </p>
              ) : (
                <ul className="divide-y divide-zinc-100 border border-zinc-200 rounded-xl overflow-hidden">
                  {categories.map((cat) => (
                    <li
                      key={cat.id}
                      className="p-3 bg-white flex items-center justify-between gap-2"
                    >
                      {editingId === cat.id ? (
                        <div className="flex-1 flex flex-wrap items-center gap-2">
                          <input
                            type="color"
                            value={editColor}
                            onChange={(e) => setEditColor(e.target.value)}
                            aria-label="Pilih warna kategori"
                            className="w-8 h-8 rounded-md cursor-pointer border border-zinc-300 p-0.5 bg-white"
                          />
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            maxLength={50}
                            className="flex-1 min-w-[140px] h-8 px-2.5 text-sm rounded-lg border border-zinc-300 text-zinc-900 focus:border-zinc-900 focus:outline-none"
                          />
                          <button
                            type="button"
                            disabled={updateMutation.isPending}
                            onClick={() => handleSaveEdit(cat.id)}
                            className="h-8 w-8 inline-flex items-center justify-center rounded-lg bg-zinc-900 text-white hover:bg-zinc-800 disabled:opacity-60 transition-colors"
                            title="Simpan"
                          >
                            {updateMutation.isPending ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Check className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="h-8 w-8 inline-flex items-center justify-center rounded-lg bg-zinc-100 text-zinc-600 hover:bg-zinc-200 transition-colors"
                            title="Batal"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="w-3 h-3 rounded-sm shrink-0"
                              style={{ backgroundColor: cat.color || '#71717A' }}
                            />
                            <span className="text-sm font-medium text-zinc-900 truncate">
                              {cat.name}
                            </span>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(cat.id);
                                setEditName(cat.name);
                                setEditColor(cat.color || PRESET_COLORS[0]);
                              }}
                              className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
                              title="Edit kategori"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingCategory(cat)}
                              className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-zinc-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                              title="Hapus kategori"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="px-6 py-3.5 border-t border-zinc-200 flex justify-end bg-zinc-50">
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-4 text-sm font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-100 transition-colors"
            >
              Selesai
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={Boolean(deletingCategory)}
        title="Hapus Kategori?"
        description={`Kategori "${deletingCategory?.name ?? ''}" akan dihapus permanen. Tugas yang menggunakan kategori ini tetap tersimpan tanpa label kategori.`}
        confirmLabel="Ya, Hapus Kategori"
        isLoading={deleteMutation.isPending}
        onCancel={() => setDeletingCategory(null)}
        onConfirm={() => {
          if (deletingCategory) deleteMutation.mutate(deletingCategory.id);
        }}
      />
    </>
  );
};
