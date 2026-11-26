import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { EntityCrudManager } from '@/components/tables/EntityCrudManager';
import { listRecords } from '@/services/crudService';
import type { DbHouseType, DbProject } from '@/types';
import { formatArea, formatRupiah } from '@/utils/format';

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function AdminHouseTypesPage() {
  const [projects, setProjects] = useState<DbProject[]>([]);

  useEffect(() => {
    void listRecords<DbProject>('projects').then(setProjects).catch(() => setProjects([]));
  }, []);

  const projectMap = new Map(projects.map((p) => [p.id, p.name]));
  const projectOptions = projects.map((p) => ({ label: p.name, value: p.id }));

  return (
    <EntityCrudManager<DbHouseType>
      table="house_types"
      title="Manajemen Tipe Rumah"
      subtitle="Kelola tipe rumah, harga dasar, booking fee, luas tanah/bangunan, jumlah kamar, dan foto katalog."
      entityLabel="Tipe Rumah"
      softDelete
      columns={[
        {
          key: 'name',
          header: 'Tipe Rumah',
          render: (ht) => (
            <div className="flex items-center gap-3">
              <img
                src={ht.cover_image_url || '/images/project-aurelia-park.jpg'}
                alt={ht.name}
                className="h-10 w-14 shrink-0 rounded-lg border border-forest/10 object-cover"
              />
              <div>
                <p className="font-heading text-sm font-bold text-forest">{ht.name}</p>
                <p className="text-xs text-muted">{projectMap.get(ht.project_id) ?? ht.project_id}</p>
              </div>
            </div>
          ),
        },
        {
          key: 'specs',
          header: 'Spesifikasi',
          render: (ht) => (
            <span className="text-xs text-charcoal">
              LT {formatArea(ht.land_area)} • LB {formatArea(ht.building_area)} • {ht.bedrooms} KT / {ht.bathrooms} KM
            </span>
          ),
        },
        {
          key: 'price',
          header: 'Harga & Booking Fee',
          render: (ht) => (
            <div>
              <p className="font-semibold text-forest">{formatRupiah(ht.price)}</p>
              <p className="text-[11px] text-muted">BF: {formatRupiah(ht.booking_fee)}</p>
            </div>
          ),
        },
        {
          key: 'featured',
          header: 'Kategori',
          render: (ht) => <Badge variant={ht.is_featured ? 'gold' : 'neutral'}>{ht.category}</Badge>,
        },
      ]}
      detailFields={[
        { label: 'Nama Tipe', render: (ht) => ht.name },
        { label: 'Proyek', render: (ht) => projectMap.get(ht.project_id) ?? ht.project_id },
        { label: 'Kategori', render: (ht) => ht.category },
        { label: 'Harga Dasar', render: (ht) => formatRupiah(ht.price) },
        { label: 'Booking Fee', render: (ht) => formatRupiah(ht.booking_fee) },
        { label: 'Luas Tanah / Bangunan', render: (ht) => `LT ${formatArea(ht.land_area)} / LB ${formatArea(ht.building_area)}` },
        { label: 'Kamar & Lantai', render: (ht) => `${ht.bedrooms} KT • ${ht.bathrooms} KM • ${ht.floors} Lantai • ${ht.carport} Carport` },
        { label: 'Deskripsi', render: (ht) => ht.description || '-', fullWidth: true },
      ]}
      filters={
        projectOptions.length > 0
          ? [
              {
                key: 'project_id',
                label: 'Proyek',
                options: projectOptions,
                predicate: (ht, val) => ht.project_id === val,
              },
            ]
          : []
      }
      fields={[
        {
          name: 'project_id',
          label: 'Proyek Perumahan',
          type: 'select',
          required: true,
          options: projectOptions.length > 0 ? projectOptions : [{ label: 'Memuat proyek...', value: '' }],
        },
        { name: 'name', label: 'Nama Tipe Rumah', type: 'text', required: true, placeholder: 'Tipe Cempaka 105' },
        { name: 'category', label: 'Kategori', type: 'text', required: true, placeholder: 'Signature Living' },
        { name: 'price', label: 'Harga Dasar (Rp)', type: 'number', required: true, min: 100000000 },
        { name: 'booking_fee', label: 'Booking Fee (Rp)', type: 'number', required: true, min: 1000000 },
        { name: 'land_area', label: 'Luas Tanah (m²)', type: 'number', required: true, min: 30 },
        { name: 'building_area', label: 'Luas Bangunan (m²)', type: 'number', required: true, min: 25 },
        { name: 'bedrooms', label: 'Kamar Tidur', type: 'number', required: true, min: 1, max: 10 },
        { name: 'bathrooms', label: 'Kamar Mandi', type: 'number', required: true, min: 1, max: 10 },
        { name: 'floors', label: 'Jumlah Lantai', type: 'number', required: true, min: 1, max: 4 },
        { name: 'carport', label: 'Kapasitas Carport', type: 'number', required: true, min: 0, max: 6 },
        { name: 'description', label: 'Deskripsi Hunian', type: 'textarea', required: true, colSpan: 2 },
        {
          name: 'cover_image_url',
          label: 'Foto Tipe Rumah',
          type: 'image',
          required: true,
          uploadBucket: 'house-images',
          colSpan: 2,
        },
        { name: 'is_featured', label: 'Tampilkan di Pilihan Unggulan Homepage', type: 'checkbox', colSpan: 2 },
      ]}
      searchPredicate={(ht, q) =>
        `${ht.name} ${ht.category} ${projectMap.get(ht.project_id) ?? ''}`.toLowerCase().includes(q)
      }
      defaultValues={() => ({
        project_id: projects[0]?.id ?? '',
        name: '',
        category: 'Signature Living',
        price: 1350000000,
        booking_fee: 10000000,
        land_area: 90,
        building_area: 96,
        bedrooms: 3,
        bathrooms: 2,
        floors: 2,
        carport: 2,
        description: '',
        cover_image_url: '/images/project-green-valley.jpg',
        is_featured: false,
      })}
      toFormValues={(ht) => ({
        project_id: ht.project_id,
        name: ht.name,
        category: ht.category,
        price: ht.price,
        booking_fee: ht.booking_fee,
        land_area: ht.land_area,
        building_area: ht.building_area,
        bedrooms: ht.bedrooms,
        bathrooms: ht.bathrooms,
        floors: ht.floors,
        carport: ht.carport,
        description: ht.description,
        cover_image_url: ht.cover_image_url,
        is_featured: ht.is_featured,
      })}
      toPayload={(vals, mode) => ({
        ...(mode === 'create' ? { slug: slugify(String(vals.name)) } : {}),
        project_id: String(vals.project_id),
        name: String(vals.name).trim(),
        category: String(vals.category).trim(),
        price: Number(vals.price),
        booking_fee: Number(vals.booking_fee),
        land_area: Number(vals.land_area),
        building_area: Number(vals.building_area),
        bedrooms: Number(vals.bedrooms),
        bathrooms: Number(vals.bathrooms),
        floors: Number(vals.floors),
        carport: Number(vals.carport),
        description: String(vals.description).trim(),
        cover_image_url: String(vals.cover_image_url).trim(),
        is_featured: Boolean(vals.is_featured),
      })}
      getItemLabel={(ht) => ht.name}
    />
  );
}
