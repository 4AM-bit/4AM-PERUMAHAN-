import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { EntityCrudManager } from '@/components/tables/EntityCrudManager';
import { listRecords } from '@/services/crudService';
import type { DbFacility, DbProject } from '@/types';

const ICON_OPTIONS = [
  { label: 'Kolam Renang / Clubhouse (Waves)', value: 'Waves' },
  { label: 'Keamanan 24 Jam (ShieldCheck)', value: 'ShieldCheck' },
  { label: 'Taman & Ruang Hijau (Trees)', value: 'Trees' },
  { label: 'Kebugaran / Gym (Dumbbell)', value: 'Dumbbell' },
  { label: 'Infrastruktur (Building2)', value: 'Building2' },
  { label: 'Smart Home / Premium (Sparkles)', value: 'Sparkles' },
];

export function AdminFacilitiesPage() {
  const [projects, setProjects] = useState<DbProject[]>([]);

  useEffect(() => {
    void listRecords<DbProject>('projects').then(setProjects).catch(() => setProjects([]));
  }, []);

  const projectMap = new Map(projects.map((p) => [p.id, p.name]));
  const projectOptions = [
    { label: 'Semua Kawasan / Umum', value: '' },
    ...projects.map((p) => ({ label: p.name, value: p.id })),
  ];

  return (
    <EntityCrudManager<DbFacility>
      table="facilities"
      title="Manajemen Fasilitas Perumahan"
      subtitle="Kelola daftar fasilitas unggulan kawasan seperti clubhouse, keamanan 24 jam, taman botani, dan smart home."
      entityLabel="Fasilitas"
      columns={[
        {
          key: 'title',
          header: 'Nama Fasilitas',
          render: (f) => (
            <div>
              <p className="font-heading text-sm font-bold text-forest">{f.title}</p>
              <p className="line-clamp-1 max-w-sm text-xs text-muted">{f.description}</p>
            </div>
          ),
        },
        {
          key: 'category',
          header: 'Kategori',
          render: (f) => <Badge variant="emerald">{f.category}</Badge>,
        },
        {
          key: 'project',
          header: 'Cakupan Proyek',
          render: (f) => (
            <span className="text-xs text-charcoal">
              {f.project_id ? projectMap.get(f.project_id) ?? 'Proyek Terkait' : 'Semua Kawasan'}
            </span>
          ),
        },
        {
          key: 'status',
          header: 'Status',
          render: (f) => (
            <Badge variant={f.is_active ? 'gold' : 'neutral'}>
              {f.is_active ? 'Aktif' : 'Nonaktif'}
            </Badge>
          ),
        },
      ]}
      detailFields={[
        { label: 'Nama Fasilitas', render: (f) => f.title },
        { label: 'Kategori', render: (f) => f.category },
        { label: 'Ikon', render: (f) => <code>{f.icon_name}</code> },
        {
          label: 'Proyek Terkait',
          render: (f) => (f.project_id ? projectMap.get(f.project_id) ?? f.project_id : 'Semua Kawasan'),
        },
        { label: 'Status', render: (f) => (f.is_active ? 'Aktif' : 'Nonaktif') },
        { label: 'Urutan Tampil', render: (f) => f.display_order },
        { label: 'Deskripsi', render: (f) => f.description || '-', fullWidth: true },
      ]}
      filters={[
        {
          key: 'is_active',
          label: 'Status',
          options: [
            { label: 'Aktif', value: 'true' },
            { label: 'Nonaktif', value: 'false' },
          ],
          predicate: (f, val) => String(f.is_active) === val,
        },
      ]}
      fields={[
        { name: 'title', label: 'Nama Fasilitas', type: 'text', required: true, placeholder: 'Private Resort Clubhouse' },
        { name: 'category', label: 'Kategori', type: 'text', required: true, placeholder: 'Lifestyle / Keamanan / Ruang Hijau' },
        { name: 'icon_name', label: 'Ikon Visual', type: 'select', required: true, options: ICON_OPTIONS },
        { name: 'project_id', label: 'Cakupan Proyek', type: 'select', options: projectOptions },
        { name: 'display_order', label: 'Urutan Tampil', type: 'number', required: true, min: 0 },
        { name: 'description', label: 'Deskripsi Fasilitas', type: 'textarea', required: true, colSpan: 2 },
        { name: 'is_active', label: 'Tampilkan di Website Publik', type: 'checkbox', colSpan: 2 },
      ]}
      searchPredicate={(f, q) =>
        `${f.title} ${f.category} ${f.description}`.toLowerCase().includes(q)
      }
      defaultValues={() => ({
        title: '',
        category: 'Lifestyle',
        icon_name: 'Sparkles',
        project_id: '',
        display_order: 1,
        description: '',
        is_active: true,
      })}
      toFormValues={(f) => ({
        title: f.title,
        category: f.category,
        icon_name: f.icon_name,
        project_id: f.project_id ?? '',
        display_order: f.display_order,
        description: f.description,
        is_active: f.is_active,
      })}
      toPayload={(vals) => ({
        title: String(vals.title).trim(),
        category: String(vals.category).trim(),
        icon_name: String(vals.icon_name),
        project_id: String(vals.project_id ?? '').trim() || null,
        display_order: Number(vals.display_order),
        description: String(vals.description).trim(),
        is_active: Boolean(vals.is_active),
      })}
      getItemLabel={(f) => f.title}
    />
  );
}
