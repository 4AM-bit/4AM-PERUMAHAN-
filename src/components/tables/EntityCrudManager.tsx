import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Eye,
  Inbox,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Modal } from '@/components/ui/Modal';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { uploadPublicAsset } from '@/lib/supabase/storage';
import {
  createRecord,
  deleteRecord,
  listRecords,
  updateRecord,
  type CrudTableName,
} from '@/services/crudService';
import type { StorageBucketName } from '@/types';
import { cn } from '@/utils/cn';

export interface CrudColumn<T> {
  key: string;
  header: string;
  render: (item: T) => ReactNode;
  className?: string;
}

export interface CrudDetailField<T> {
  label: string;
  render: (item: T) => ReactNode;
  fullWidth?: boolean;
}

export interface CrudSelectOption {
  label: string;
  value: string;
}

export interface CrudFilterConfig<T> {
  key: string;
  label: string;
  options: CrudSelectOption[];
  predicate: (item: T, value: string) => boolean;
}

export interface CrudFieldConfig {
  name: string;
  label: string;
  type: 'text' | 'number' | 'email' | 'textarea' | 'select' | 'checkbox' | 'image';
  required?: boolean;
  placeholder?: string;
  options?: CrudSelectOption[];
  min?: number;
  max?: number;
  uploadBucket?: Exclude<StorageBucketName, 'payment-proofs'>;
  colSpan?: 1 | 2;
  disabledOnEdit?: boolean;
  helperText?: string;
  validate?: (value: unknown, allValues: Record<string, unknown>) => string | null;
}

export interface EntityCrudManagerProps<T extends { id: string; deleted_at?: string | null }> {
  table: CrudTableName;
  title: string;
  subtitle: string;
  entityLabel: string;
  softDelete?: boolean;
  pageSize?: number;
  columns: CrudColumn<T>[];
  detailFields: CrudDetailField<T>[];
  fields: CrudFieldConfig[];
  filters?: CrudFilterConfig<T>[];
  searchPredicate: (item: T, query: string) => boolean;
  filterRecords?: (rows: T[]) => T[];
  defaultValues: () => Record<string, unknown>;
  toFormValues: (item: T) => Record<string, unknown>;
  toPayload: (formValues: Record<string, unknown>, mode: 'create' | 'edit') => Record<string, unknown>;
  getItemLabel: (item: T) => string;
  canCreate?: boolean;
  canEdit?: (item: T) => boolean;
  canDelete?: (item: T) => boolean;
  onDataChanged?: () => void;
}

export function EntityCrudManager<T extends { id: string; deleted_at?: string | null }>({
  table,
  title,
  subtitle,
  entityLabel,
  softDelete = false,
  pageSize = 6,
  columns,
  detailFields,
  fields,
  filters = [],
  searchPredicate,
  filterRecords,
  defaultValues,
  toFormValues,
  toPayload,
  getItemLabel,
  canCreate = true,
  canEdit = () => true,
  canDelete = () => true,
  onDataChanged,
}: EntityCrudManagerProps<T>) {
  const { user, isDemoAuth } = useAuth();
  const { toast } = useToast();

  const [rows, setRows] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({});
  const [currentPage, setCurrentPage] = useState(1);

  // Modals State
  const [detailItem, setDetailItem] = useState<T | null>(null);
  const [formModal, setFormModal] = useState<{ open: boolean; mode: 'create' | 'edit'; item: T | null }>({
    open: false,
    mode: 'create',
    item: null,
  });
  const [formValues, setFormValues] = useState<Record<string, unknown>>({});
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<T | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listRecords<T>(table);
      setRows(filterRecords ? filterRecords(data) : data);
    } catch (err) {
      const message = err instanceof Error ? err.message : `Gagal memuat data ${entityLabel}.`;
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [table, filterRecords, entityLabel]);

  useEffect(() => {
    void fetchAll();
  }, [fetchAll]);

  const filteredRows = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return rows.filter((item) => {
      if (query && !searchPredicate(item, query)) {
        return false;
      }
      for (const filter of filters) {
        const selected = activeFilters[filter.key];
        if (selected && selected !== 'all' && !filter.predicate(item, selected)) {
          return false;
        }
      }
      return true;
    });
  }, [rows, searchQuery, activeFilters, filters, searchPredicate]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredRows.slice(start, start + pageSize);
  }, [filteredRows, safePage, pageSize]);

  const hasFilters =
    searchQuery.trim() !== '' ||
    Object.values(activeFilters).some((val) => Boolean(val && val !== 'all'));

  const resetFilters = () => {
    setSearchQuery('');
    setActiveFilters({});
    setCurrentPage(1);
  };

  const openCreateModal = () => {
    setFormValues(defaultValues());
    setFormErrors({});
    setFormModal({ open: true, mode: 'create', item: null });
  };

  const openEditModal = (item: T) => {
    setFormValues(toFormValues(item));
    setFormErrors({});
    setFormModal({ open: true, mode: 'edit', item });
  };

  const closeFormModal = () => {
    if (submitting) return;
    setFormModal({ open: false, mode: 'create', item: null });
    setFormErrors({});
  };

  const handleFieldChange = (name: string, value: unknown) => {
    setFormValues((prev) => ({ ...prev, [name]: value }));
    setFormErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  const handleImageFileUpload = async (
    field: CrudFieldConfig,
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file || !field.uploadBucket) return;
    setUploadingField(field.name);
    try {
      const result = await uploadPublicAsset(field.uploadBucket, table, file);
      if (result.error) {
        toast({ title: 'Upload Gagal', description: result.error, variant: 'error' });
      } else if (result.url) {
        handleFieldChange(field.name, result.url);
        toast({
          title: 'Gambar Terunggah',
          description: `File ${file.name} berhasil diproses.`,
          variant: 'success',
        });
      }
    } finally {
      setUploadingField(null);
      event.target.value = '';
    }
  };

  const validateForm = (): boolean => {
    const nextErrors: Record<string, string> = {};

    for (const field of fields) {
      const raw = formValues[field.name];
      if (field.required) {
        if (field.type === 'number') {
          if (raw === '' || raw === null || raw === undefined || Number.isNaN(Number(raw))) {
            nextErrors[field.name] = `${field.label} wajib diisi.`;
            continue;
          }
        } else if (field.type !== 'checkbox') {
          if (!String(raw ?? '').trim()) {
            nextErrors[field.name] = `${field.label} wajib diisi.`;
            continue;
          }
        }
      }

      if (field.type === 'email' && String(raw ?? '').trim()) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(String(raw).trim())) {
          nextErrors[field.name] = 'Format alamat email tidak valid.';
          continue;
        }
      }

      if (field.type === 'number' && raw !== '' && raw !== null && raw !== undefined) {
        const num = Number(raw);
        if (Number.isNaN(num)) {
          nextErrors[field.name] = `${field.label} harus berupa angka.`;
          continue;
        }
        if (field.min !== undefined && num < field.min) {
          nextErrors[field.name] = `${field.label} minimal ${field.min}.`;
          continue;
        }
        if (field.max !== undefined && num > field.max) {
          nextErrors[field.name] = `${field.label} maksimal ${field.max}.`;
          continue;
        }
      }

      if (field.validate) {
        const customErr = field.validate(raw, formValues);
        if (customErr) {
          nextErrors[field.name] = customErr;
        }
      }
    }

    setFormErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmitForm = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    const actor = user ? { id: user.id, role: user.role } : undefined;
    try {
      const payload = toPayload(formValues, formModal.mode);
      if (formModal.mode === 'create') {
        await createRecord<T>(table, payload, actor);
        toast({
          title: `${entityLabel} Ditambahkan`,
          description: `Data ${entityLabel.toLowerCase()} baru berhasil disimpan.`,
          variant: 'success',
        });
      } else if (formModal.item) {
        await updateRecord<T>(table, formModal.item.id, payload, actor);
        toast({
          title: `${entityLabel} Diperbarui`,
          description: `Perubahan pada ${getItemLabel(formModal.item)} berhasil disimpan.`,
          variant: 'success',
        });
      }
      setFormModal({ open: false, mode: 'create', item: null });
      await fetchAll();
      onDataChanged?.();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan saat menyimpan data.';
      toast({ title: 'Gagal Menyimpan', description: message, variant: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const actor = user ? { id: user.id, role: user.role } : undefined;
    try {
      await deleteRecord(table, deleteTarget.id, actor);
      toast({
        title: softDelete ? `${entityLabel} Diarsipkan (Soft Delete)` : `${entityLabel} Dihapus`,
        description: `${getItemLabel(deleteTarget)} berhasil dihapus dari daftar aktif.`,
        variant: 'success',
      });
      setDeleteTarget(null);
      await fetchAll();
      onDataChanged?.();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal menghapus data.';
      toast({ title: 'Gagal Menghapus', description: message, variant: 'error' });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-2xl font-bold text-forest">{title}</h1>
            {softDelete && <Badge variant="neutral">Soft Delete Aktif</Badge>}
            {isDemoAuth && <Badge variant="gold">Mode Demo</Badge>}
          </div>
          <p className="mt-1 text-sm text-muted">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => void fetchAll()}
            disabled={loading}
          >
            <RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} aria-hidden="true" />
            Muat Ulang
          </Button>
          {canCreate && (
            <Button variant="primary" size="sm" onClick={openCreateModal}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Tambah {entityLabel}
            </Button>
          )}
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="rounded-2xl border border-forest/10 bg-surface p-4 shadow-card">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder={`Cari ${entityLabel.toLowerCase()}...`}
              aria-label={`Cari ${entityLabel}`}
              className="h-10 w-full rounded-xl border border-forest/15 bg-warm-white/60 pr-3.5 pl-10 text-sm text-charcoal placeholder:text-muted/70 focus:border-forest focus:bg-surface focus:outline-none focus:ring-2 focus:ring-forest/15"
            />
          </div>

          {filters.map((filter) => (
            <select
              key={filter.key}
              value={activeFilters[filter.key] ?? 'all'}
              onChange={(e) => {
                setActiveFilters((prev) => ({ ...prev, [filter.key]: e.target.value }));
                setCurrentPage(1);
              }}
              aria-label={filter.label}
              className="h-10 rounded-xl border border-forest/15 bg-warm-white/60 px-3.5 text-sm text-charcoal focus:border-forest focus:bg-surface focus:outline-none focus:ring-2 focus:ring-forest/15"
            >
              <option value="all">Semua {filter.label}</option>
              {filter.options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          ))}

          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex h-10 items-center justify-center gap-1 rounded-xl px-3 text-xs font-semibold text-emerald hover:bg-forest/5 hover:text-forest cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
            <span>{error}</span>
          </div>
          <Button variant="outline" size="sm" onClick={() => void fetchAll()}>
            Coba Lagi
          </Button>
        </div>
      )}

      {/* Table Card */}
      <div className="overflow-hidden rounded-2xl border border-forest/10 bg-surface shadow-card">
        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16">
            <Loader2 className="h-7 w-7 animate-spin text-forest" aria-hidden="true" />
            <p className="text-sm text-muted">Memuat data {entityLabel.toLowerCase()}...</p>
          </div>
        ) : paginatedRows.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-warm-white text-muted">
              <Inbox className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-heading text-base font-bold text-forest">
              Belum ada data {entityLabel.toLowerCase()}
            </h2>
            <p className="mt-1 max-w-md text-xs text-muted">
              {hasFilters
                ? 'Tidak ditemukan data yang sesuai dengan pencarian atau filter Anda.'
                : `Klik tombol "Tambah ${entityLabel}" untuk mulai menambahkan data.`}
            </p>
            {hasFilters ? (
              <Button variant="outline" size="sm" onClick={resetFilters} className="mt-4">
                Reset Filter
              </Button>
            ) : (
              canCreate && (
                <Button variant="primary" size="sm" onClick={openCreateModal} className="mt-4">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Tambah {entityLabel}
                </Button>
              )
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-forest/8 text-left text-sm">
              <thead className="bg-warm-white/75 text-xs font-semibold uppercase tracking-wider text-muted">
                <tr>
                  {columns.map((col) => (
                    <th key={col.key} className={cn('px-5 py-3.5', col.className)}>
                      {col.header}
                    </th>
                  ))}
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest/8">
                {paginatedRows.map((item) => {
                  const allowEdit = canEdit(item);
                  const allowDelete = canDelete(item);
                  return (
                    <tr key={item.id} className="transition-colors hover:bg-warm-white/50">
                      {columns.map((col) => (
                        <td key={col.key} className={cn('px-5 py-3.5 align-middle', col.className)}>
                          {col.render(item)}
                        </td>
                      ))}
                      <td className="px-5 py-3.5 text-right align-middle">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setDetailItem(item)}
                            title="Lihat Detail"
                            aria-label={`Lihat detail ${getItemLabel(item)}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-forest/12 text-forest transition-colors hover:bg-forest/8 cursor-pointer"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          {allowEdit && (
                            <button
                              type="button"
                              onClick={() => openEditModal(item)}
                              title="Ubah Data"
                              aria-label={`Ubah ${getItemLabel(item)}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-forest/12 text-emerald transition-colors hover:bg-emerald/10 cursor-pointer"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                          )}
                          {allowDelete && (
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(item)}
                              title={softDelete ? 'Hapus (Soft Delete)' : 'Hapus'}
                              aria-label={`Hapus ${getItemLabel(item)}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 text-red-600 transition-colors hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {!loading && filteredRows.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-forest/8 bg-warm-white/40 px-5 py-3.5 text-xs text-muted">
            <p>
              Menampilkan{' '}
              <strong className="text-forest">
                {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, filteredRows.length)}
              </strong>{' '}
              dari <strong className="text-forest">{filteredRows.length}</strong> data
            </p>
            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </Button>
              <span className="px-2 font-semibold text-forest">
                {safePage} / {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      <Modal
        open={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        title={`Detail ${entityLabel}`}
        subtitle={detailItem ? getItemLabel(detailItem) : undefined}
        size="lg"
      >
        {detailItem && (
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {detailFields.map((field) => (
              <div
                key={field.label}
                className={cn(
                  'rounded-xl border border-forest/8 bg-warm-white/50 p-3.5',
                  field.fullWidth && 'sm:col-span-2',
                )}
              >
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                  {field.label}
                </dt>
                <dd className="mt-1 text-sm font-medium text-charcoal">{field.render(detailItem)}</dd>
              </div>
            ))}
          </dl>
        )}
      </Modal>

      {/* Create / Edit Modal */}
      <Modal
        open={formModal.open}
        onClose={closeFormModal}
        title={
          formModal.mode === 'create'
            ? `Tambah ${entityLabel} Baru`
            : `Ubah Data ${entityLabel}`
        }
        subtitle={
          formModal.mode === 'edit' && formModal.item
            ? getItemLabel(formModal.item)
            : `Lengkapi informasi ${entityLabel.toLowerCase()} di bawah ini.`
        }
        size="lg"
      >
        <form onSubmit={handleSubmitForm} noValidate className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {fields.map((field) => {
              const value = formValues[field.name];
              const errMsg = formErrors[field.name];
              const isDisabled = formModal.mode === 'edit' && Boolean(field.disabledOnEdit);

              return (
                <div
                  key={field.name}
                  className={cn(field.colSpan === 2 && 'sm:col-span-2')}
                >
                  {field.type === 'checkbox' ? (
                    <label className="flex items-center gap-2.5 rounded-xl border border-forest/12 bg-warm-white/50 px-3.5 py-3 text-sm font-medium text-charcoal cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(value)}
                        disabled={isDisabled}
                        onChange={(e) => handleFieldChange(field.name, e.target.checked)}
                        className="h-4 w-4 rounded border-forest/30 text-forest focus:ring-forest"
                      />
                      <span>{field.label}</span>
                    </label>
                  ) : (
                    <>
                      <label
                        htmlFor={`crud-${field.name}`}
                        className="mb-1.5 block text-xs font-semibold text-charcoal"
                      >
                        {field.label}
                        {field.required && <span className="ml-0.5 text-red-600">*</span>}
                      </label>

                      {field.type === 'textarea' ? (
                        <textarea
                          id={`crud-${field.name}`}
                          rows={3}
                          disabled={isDisabled}
                          placeholder={field.placeholder}
                          value={String(value ?? '')}
                          onChange={(e) => handleFieldChange(field.name, e.target.value)}
                          className={cn(
                            'w-full rounded-xl border bg-warm-white/60 p-3 text-sm text-charcoal focus:bg-surface focus:outline-none focus:ring-2',
                            errMsg
                              ? 'border-red-400 focus:ring-red-200'
                              : 'border-forest/15 focus:border-forest focus:ring-forest/15',
                          )}
                        />
                      ) : field.type === 'select' ? (
                        <select
                          id={`crud-${field.name}`}
                          disabled={isDisabled}
                          value={String(value ?? '')}
                          onChange={(e) => handleFieldChange(field.name, e.target.value)}
                          className={cn(
                            'h-10 w-full rounded-xl border bg-warm-white/60 px-3 text-sm text-charcoal focus:bg-surface focus:outline-none focus:ring-2',
                            errMsg
                              ? 'border-red-400 focus:ring-red-200'
                              : 'border-forest/15 focus:border-forest focus:ring-forest/15',
                          )}
                        >
                          {field.options?.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      ) : field.type === 'image' ? (
                        <div className="space-y-2">
                          <div className="flex gap-2">
                            <input
                              id={`crud-${field.name}`}
                              type="text"
                              disabled={isDisabled}
                              placeholder={field.placeholder ?? '/images/project-green-valley.jpg'}
                              value={String(value ?? '')}
                              onChange={(e) => handleFieldChange(field.name, e.target.value)}
                              className={cn(
                                'h-10 flex-1 rounded-xl border bg-warm-white/60 px-3 text-sm text-charcoal focus:bg-surface focus:outline-none focus:ring-2',
                                errMsg
                                  ? 'border-red-400 focus:ring-red-200'
                                  : 'border-forest/15 focus:border-forest focus:ring-forest/15',
                              )}
                            />
                            {field.uploadBucket && (
                              <label className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-forest/20 bg-surface px-3 text-xs font-semibold text-forest hover:bg-forest/5 cursor-pointer">
                                {uploadingField === field.name ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <Upload className="h-4 w-4" />
                                )}
                                <span>Upload</span>
                                <input
                                  type="file"
                                  accept="image/jpeg,image/png,image/webp"
                                  className="hidden"
                                  onChange={(e) => void handleImageFileUpload(field, e)}
                                />
                              </label>
                            )}
                          </div>
                          {Boolean(value) && (
                            <img
                              src={String(value)}
                              alt="Pratinjau"
                              className="h-24 w-40 rounded-lg border border-forest/12 object-cover"
                            />
                          )}
                        </div>
                      ) : (
                        <input
                          id={`crud-${field.name}`}
                          type={field.type}
                          disabled={isDisabled}
                          min={field.min}
                          max={field.max}
                          placeholder={field.placeholder}
                          value={value === null || value === undefined ? '' : String(value)}
                          onChange={(e) =>
                            handleFieldChange(
                              field.name,
                              field.type === 'number'
                                ? e.target.value === ''
                                  ? ''
                                  : Number(e.target.value)
                                : e.target.value,
                            )
                          }
                          className={cn(
                            'h-10 w-full rounded-xl border bg-warm-white/60 px-3 text-sm text-charcoal focus:bg-surface focus:outline-none focus:ring-2 disabled:opacity-60',
                            errMsg
                              ? 'border-red-400 focus:ring-red-200'
                              : 'border-forest/15 focus:border-forest focus:ring-forest/15',
                          )}
                        />
                      )}

                      {field.helperText && !errMsg && (
                        <p className="mt-1 text-[11px] text-muted">{field.helperText}</p>
                      )}
                      {errMsg && <p className="mt-1 text-xs text-red-600">{errMsg}</p>}
                    </>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-forest/8 pt-4">
            <Button variant="outline" size="sm" onClick={closeFormModal} disabled={submitting}>
              Batal
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={submitting}>
              {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {formModal.mode === 'create' ? `Simpan ${entityLabel}` : 'Simpan Perubahan'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title={softDelete ? `Arsipkan ${entityLabel}?` : `Hapus ${entityLabel}?`}
        description={
          deleteTarget
            ? softDelete
              ? `Data "${getItemLabel(deleteTarget)}" akan diarsipkan menggunakan soft delete agar integritas riwayat transaksi tetap terjaga.`
              : `Data "${getItemLabel(deleteTarget)}" akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.`
            : ''
        }
        confirmLabel={softDelete ? 'Ya, Arsipkan Data' : 'Ya, Hapus Permanen'}
      />
    </div>
  );
}
