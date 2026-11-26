import { Badge } from '@/components/ui/Badge';
import { EntityCrudManager } from '@/components/tables/EntityCrudManager';
import type { DbProject } from '@/types';
import { formatRupiah } from '@/utils/format';
import { PROJECT_STATUS_META } from '@/utils/propertyMeta';

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function AdminProjectsPage() {
  return (
    <EntityCrudManager<DbProject>
      table="projects"
      title="Manajemen Proyek Perumahan"
      subtitle="Kelola seluruh proyek perumahan, lokasi, status pemasaran, harga mulai, dan aset visual kawasan."
      entityLabel="Proyek"
      softDelete
      columns={[
        {
          key: 'name',
          header: 'Proyek',
          render: (p) => (
            <div className="flex items-center gap-3">
              <img
                src={p.cover_image_url || '/images/project-green-valley.jpg'}
                alt={p.name}
                className="h-10 w-14 shrink-0 rounded-lg border border-forest/10 object-cover"
              />
              <div>
                <p className="font-heading text-sm font-bold text-forest">{p.name}</p>
                <p className="text-xs text-muted">{p.location}</p>
              </div>
            </div>
          ),
        },
        {
          key: 'total_units',
          header: 'Total Unit',
          render: (p) => <span className="font-semibold text-charcoal">{p.total_units} Unit</span>,
        },
        {
          key: 'starting_price',
          header: 'Harga Mulai',
          render: (p) => <span className="font-semibold text-forest">{formatRupiah(p.starting_price)}</span>,
        },
        {
          key: 'status',
          header: 'Status',
          render: (p) => {
            const meta = PROJECT_STATUS_META[p.status];
            return <Badge variant={meta.variant}>{meta.label}</Badge>;
          },
        },
      ]}
      detailFields={[
        { label: 'Nama Proyek', render: (p) => p.name },
        { label: 'Slug URL', render: (p) => <code>{p.slug}</code> },
        { label: 'Lokasi', render: (p) => p.location },
        { label: 'Kota', render: (p) => p.city },
        { label: 'Total Unit', render: (p) => `${p.total_units} Unit` },
        { label: 'Harga Mulai', render: (p) => formatRupiah(p.starting_price) },
        { label: 'Luas Kawasan', render: (p) => p.land_area_total || '-' },
        { label: 'Estimasi Serah Terima', render: (p) => p.handover_estimate || '-' },
        { label: 'Alamat Lengkap', render: (p) => p.address || '-', fullWidth: true },
        { label: 'Deskripsi', render: (p) => p.description || '-', fullWidth: true },
      ]}
      filters={[
        {
          key: 'status',
          label: 'Status',
          options: [
            { label: 'Dipasarkan', value: 'selling' },
            { label: 'Tahap Perdana', value: 'launching' },
            { label: 'Unit Terbatas', value: 'limited' },
            { label: 'Terjual Habis', value: 'sold_out' },
          ],
          predicate: (p, val) => p.status === val,
        },
      ]}
      fields={[
        { name: 'name', label: 'Nama Proyek', type: 'text', required: true, placeholder: 'Contoh: Green Valley Residence' },
        { name: 'city', label: 'Kota / Kabupaten', type: 'text', required: true, placeholder: 'Contoh: Tangerang' },
        { name: 'location', label: 'Label Lokasi', type: 'text', required: true, placeholder: 'BSD City, Tangerang' },
        {
          name: 'status',
          label: 'Status Proyek',
          type: 'select',
          required: true,
          options: [
            { label: 'Dipasarkan', value: 'selling' },
            { label: 'Tahap Perdana', value: 'launching' },
            { label: 'Unit Terbatas', value: 'limited' },
            { label: 'Terjual Habis', value: 'sold_out' },
          ],
        },
        { name: 'total_units', label: 'Jumlah Unit', type: 'number', required: true, min: 1 },
        { name: 'starting_price', label: 'Harga Mulai (Rp)', type: 'number', required: true, min: 100000000 },
        { name: 'land_area_total', label: 'Luas Kawasan', type: 'text', placeholder: '8,4 Hektar' },
        { name: 'handover_estimate', label: 'Estimasi Serah Terima', type: 'text', placeholder: 'Kuartal IV 2027' },
        { name: 'tagline', label: 'Tagline Singkat', type: 'text', required: true, colSpan: 2 },
        { name: 'address', label: 'Alamat Lengkap', type: 'text', colSpan: 2 },
        { name: 'description', label: 'Deskripsi Proyek', type: 'textarea', required: true, colSpan: 2 },
        {
          name: 'cover_image_url',
          label: 'Foto Sampul Proyek',
          type: 'image',
          required: true,
          uploadBucket: 'project-images',
          colSpan: 2,
        },
        { name: 'is_featured', label: 'Tampilkan sebagai Proyek Unggulan di Homepage', type: 'checkbox', colSpan: 2 },
      ]}
      searchPredicate={(p, q) =>
        `${p.name} ${p.location} ${p.city} ${p.tagline}`.toLowerCase().includes(q)
      }
      defaultValues={() => ({
        name: '',
        city: '',
        location: '',
        status: 'selling',
        total_units: 50,
        starting_price: 1200000000,
        land_area_total: '',
        handover_estimate: '',
        tagline: '',
        address: '',
        description: '',
        cover_image_url: '/images/project-green-valley.jpg',
        is_featured: true,
      })}
      toFormValues={(p) => ({
        name: p.name,
        city: p.city,
        location: p.location,
        status: p.status,
        total_units: p.total_units,
        starting_price: p.starting_price,
        land_area_total: p.land_area_total,
        handover_estimate: p.handover_estimate,
        tagline: p.tagline,
        address: p.address,
        description: p.description,
        cover_image_url: p.cover_image_url,
        is_featured: p.is_featured,
      })}
      toPayload={(vals, mode) => ({
        ...(mode === 'create' ? { slug: slugify(String(vals.name)) } : {}),
        name: String(vals.name).trim(),
        city: String(vals.city).trim(),
        location: String(vals.location).trim(),
        status: vals.status,
        total_units: Number(vals.total_units),
        starting_price: Number(vals.starting_price),
        land_area_total: String(vals.land_area_total ?? '').trim(),
        handover_estimate: String(vals.handover_estimate ?? '').trim(),
        tagline: String(vals.tagline).trim(),
        address: String(vals.address ?? '').trim(),
        description: String(vals.description).trim(),
        cover_image_url: String(vals.cover_image_url).trim(),
        is_featured: Boolean(vals.is_featured),
      })}
      getItemLabel={(p) => p.name}
    />
  );
}
