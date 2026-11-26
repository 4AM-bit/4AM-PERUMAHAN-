import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { EntityCrudManager } from '@/components/tables/EntityCrudManager';
import { listRecords } from '@/services/crudService';
import type { DbGallery, DbProject } from '@/types';

const GALLERY_CAT_OPTIONS = [
  { label: 'Eksterior', value: 'Eksterior' },
  { label: 'Interior', value: 'Interior' },
  { label: 'Kawasan', value: 'Kawasan' },
  { label: 'Fasilitas', value: 'Fasilitas' },
];

export function AdminGalleriesPage() {
  const [projects, setProjects] = useState<DbProject[]>([]);

  useEffect(() => {
    void listRecords<DbProject>('projects').then(setProjects).catch(() => setProjects([]));
  }, []);

  const projectMap = new Map(projects.map((p) => [p.id, p.name]));
  const projectOptions = [
    { label: 'Umum / Semua Proyek', value: '' },
    ...projects.map((p) => ({ label: p.name, value: p.id })),
  ];

  return (
    <EntityCrudManager<DbGallery>
      table="galleries"
      title="Manajemen Galeri Foto"
      subtitle="Kelola koleksi foto arsitektur eksterior, interior, kawasan, dan fasilitas untuk halaman publik."
      entityLabel="Foto Galeri"
      columns={[
        {
          key: 'photo',
          header: 'Foto & Judul',
          render: (g) => (
            <div className="flex items-center gap-3">
              <img
                src={g.image_url}
                alt={g.title}
                className="h-11 w-16 shrink-0 rounded-lg border border-forest/10 object-cover"
              />
              <div>
                <p className="font-heading text-sm font-bold text-forest">{g.title}</p>
                <p className="text-xs text-muted">
                  {g.project_id ? projectMap.get(g.project_id) ?? 'Proyek Terkait' : 'Umum'}
                </p>
              </div>
            </div>
          ),
        },
        {
          key: 'category',
          header: 'Kategori',
          render: (g) => <Badge variant="emerald">{g.category}</Badge>,
        },
        {
          key: 'featured',
          header: 'Sorotan',
          render: (g) => (
            <Badge variant={g.is_featured ? 'gold' : 'neutral'}>
              {g.is_featured ? 'Featured' : 'Reguler'}
            </Badge>
          ),
        },
      ]}
      detailFields={[
        { label: 'Judul Foto', render: (g) => g.title },
        { label: 'Kategori', render: (g) => g.category },
        {
          label: 'Proyek Terkait',
          render: (g) => (g.project_id ? projectMap.get(g.project_id) ?? g.project_id : 'Umum'),
        },
        { label: 'Urutan Tampil', render: (g) => g.display_order },
        {
          label: 'Pratinjau Gambar',
          fullWidth: true,
          render: (g) => (
            <img
              src={g.image_url}
              alt={g.title}
              className="mt-1 h-48 w-full max-w-md rounded-xl border border-forest/12 object-cover"
            />
          ),
        },
      ]}
      filters={[
        {
          key: 'category',
          label: 'Kategori',
          options: GALLERY_CAT_OPTIONS,
          predicate: (g, val) => g.category === val,
        },
      ]}
      fields={[
        { name: 'title', label: 'Judul Foto', type: 'text', required: true, colSpan: 2 },
        { name: 'category', label: 'Kategori', type: 'select', required: true, options: GALLERY_CAT_OPTIONS },
        { name: 'project_id', label: 'Proyek Terkait', type: 'select', options: projectOptions },
        { name: 'display_order', label: 'Urutan Tampil', type: 'number', required: true, min: 0 },
        {
          name: 'image_url',
          label: 'File / URL Foto Galeri',
          type: 'image',
          required: true,
          uploadBucket: 'gallery-images',
          colSpan: 2,
        },
        { name: 'is_featured', label: 'Jadikan Foto Sorotan Utama (Grid Lebar)', type: 'checkbox', colSpan: 2 },
      ]}
      searchPredicate={(g, q) =>
        `${g.title} ${g.category} ${g.project_id ? projectMap.get(g.project_id) ?? '' : ''}`
          .toLowerCase()
          .includes(q)
      }
      defaultValues={() => ({
        title: '',
        category: 'Eksterior',
        project_id: projects[0]?.id ?? '',
        display_order: 1,
        image_url: '/images/project-green-valley.jpg',
        is_featured: false,
      })}
      toFormValues={(g) => ({
        title: g.title,
        category: g.category,
        project_id: g.project_id ?? '',
        display_order: g.display_order,
        image_url: g.image_url,
        is_featured: g.is_featured,
      })}
      toPayload={(vals) => ({
        title: String(vals.title).trim(),
        category: vals.category,
        project_id: String(vals.project_id ?? '').trim() || null,
        display_order: Number(vals.display_order),
        image_url: String(vals.image_url).trim(),
        is_featured: Boolean(vals.is_featured),
      })}
      getItemLabel={(g) => g.title}
    />
  );
}
