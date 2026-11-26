import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { EntityCrudManager } from '@/components/tables/EntityCrudManager';
import { useAuth } from '@/hooks/useAuth';
import { listRecords } from '@/services/crudService';
import type { DbHouseType, DbProject, DbUnit } from '@/types';
import { formatArea, formatRupiah } from '@/utils/format';
import { AVAILABILITY_META } from '@/utils/propertyMeta';

export function AdminUnitsPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<DbProject[]>([]);
  const [houseTypes, setHouseTypes] = useState<DbHouseType[]>([]);

  useEffect(() => {
    void Promise.all([
      listRecords<DbProject>('projects'),
      listRecords<DbHouseType>('house_types'),
    ])
      .then(([p, ht]) => {
        setProjects(p);
        setHouseTypes(ht);
      })
      .catch(() => undefined);
  }, []);

  const canManage = user?.role === 'admin' || user?.role === 'super_admin';
  const projectMap = new Map(projects.map((p) => [p.id, p.name]));
  const houseTypeMap = new Map(houseTypes.map((ht) => [ht.id, ht.name]));

  const projectOptions = projects.map((p) => ({ label: p.name, value: p.id }));
  const houseTypeOptions = houseTypes.map((ht) => ({ label: ht.name, value: ht.id }));

  return (
    <EntityCrudManager<DbUnit>
      table="units"
      title="Manajemen Unit Rumah"
      subtitle="Kelola nomor kavling, blok, harga aktual per unit, arah hadap, dan status ketersediaan (available, reserved, sold, inactive)."
      entityLabel="Unit"
      softDelete
      canCreate={canManage}
      canEdit={() => canManage}
      canDelete={(u) => canManage && u.status !== 'sold'}
      columns={[
        {
          key: 'unit',
          header: 'Nomor Unit',
          render: (u) => (
            <div>
              <p className="font-heading text-sm font-bold text-forest">
                Unit {u.unit_number} • {u.block}
              </p>
              <p className="text-xs text-muted">{projectMap.get(u.project_id) ?? u.project_id}</p>
            </div>
          ),
        },
        {
          key: 'type',
          header: 'Tipe Rumah',
          render: (u) => (
            <div>
              <p className="text-sm font-medium text-charcoal">
                {houseTypeMap.get(u.house_type_id) ?? u.house_type_id}
              </p>
              <p className="text-xs text-muted">
                LT {formatArea(u.land_area)} / LB {formatArea(u.building_area)} • Hadap {u.facing}
              </p>
            </div>
          ),
        },
        {
          key: 'price',
          header: 'Harga Unit',
          render: (u) => <span className="font-semibold text-forest">{formatRupiah(u.price)}</span>,
        },
        {
          key: 'status',
          header: 'Status',
          render: (u) => {
            const meta = AVAILABILITY_META[u.status];
            return <Badge variant={meta.variant}>{meta.label}</Badge>;
          },
        },
      ]}
      detailFields={[
        { label: 'Nomor Unit', render: (u) => `${u.unit_number} (${u.block})` },
        { label: 'Proyek', render: (u) => projectMap.get(u.project_id) ?? u.project_id },
        { label: 'Tipe Rumah', render: (u) => houseTypeMap.get(u.house_type_id) ?? u.house_type_id },
        { label: 'Harga Unit', render: (u) => formatRupiah(u.price) },
        { label: 'Luas Tanah / Bangunan', render: (u) => `LT ${formatArea(u.land_area)} / LB ${formatArea(u.building_area)}` },
        { label: 'Arah Hadap', render: (u) => u.facing },
        { label: 'Status Ketersediaan', render: (u) => AVAILABILITY_META[u.status].label },
        { label: 'Catatan', render: (u) => u.notes || '-', fullWidth: true },
      ]}
      filters={[
        {
          key: 'status',
          label: 'Status Unit',
          options: [
            { label: 'Tersedia (Available)', value: 'available' },
            { label: 'Reserved', value: 'reserved' },
            { label: 'Terjual (Sold)', value: 'sold' },
            { label: 'Nonaktif (Inactive)', value: 'inactive' },
          ],
          predicate: (u, val) => u.status === val,
        },
        ...(projectOptions.length > 0
          ? [
              {
                key: 'project_id',
                label: 'Proyek',
                options: projectOptions,
                predicate: (u: DbUnit, val: string) => u.project_id === val,
              },
            ]
          : []),
      ]}
      fields={[
        {
          name: 'project_id',
          label: 'Proyek',
          type: 'select',
          required: true,
          options: projectOptions.length > 0 ? projectOptions : [{ label: 'Memuat...', value: '' }],
        },
        {
          name: 'house_type_id',
          label: 'Tipe Rumah',
          type: 'select',
          required: true,
          options: houseTypeOptions.length > 0 ? houseTypeOptions : [{ label: 'Memuat...', value: '' }],
        },
        { name: 'unit_number', label: 'Nomor Unit', type: 'text', required: true, placeholder: 'Contoh: C-08' },
        { name: 'block', label: 'Blok / Cluster', type: 'text', required: true, placeholder: 'Blok C' },
        { name: 'land_area', label: 'Luas Tanah (m²)', type: 'number', required: true, min: 30 },
        { name: 'building_area', label: 'Luas Bangunan (m²)', type: 'number', required: true, min: 25 },
        { name: 'price', label: 'Harga Unit (Rp)', type: 'number', required: true, min: 100000000 },
        { name: 'facing', label: 'Arah Hadap', type: 'text', required: true, placeholder: 'Utara / Timur (Hook)' },
        {
          name: 'status',
          label: 'Status Unit',
          type: 'select',
          required: true,
          options: [
            { label: 'Tersedia (available)', value: 'available' },
            { label: 'Reserved (reserved)', value: 'reserved' },
            { label: 'Terjual (sold)', value: 'sold' },
            { label: 'Nonaktif (inactive)', value: 'inactive' },
          ],
        },
        { name: 'notes', label: 'Catatan Internal', type: 'textarea', colSpan: 2 },
      ]}
      searchPredicate={(u, q) =>
        `${u.unit_number} ${u.block} ${u.facing} ${projectMap.get(u.project_id) ?? ''} ${houseTypeMap.get(u.house_type_id) ?? ''}`
          .toLowerCase()
          .includes(q)
      }
      defaultValues={() => ({
        project_id: projects[0]?.id ?? '',
        house_type_id: houseTypes[0]?.id ?? '',
        unit_number: '',
        block: 'Blok A',
        land_area: 105,
        building_area: 112,
        price: 1450000000,
        facing: 'Utara',
        status: 'available',
        notes: '',
      })}
      toFormValues={(u) => ({
        project_id: u.project_id,
        house_type_id: u.house_type_id,
        unit_number: u.unit_number,
        block: u.block,
        land_area: u.land_area,
        building_area: u.building_area,
        price: u.price,
        facing: u.facing,
        status: u.status,
        notes: u.notes ?? '',
      })}
      toPayload={(vals) => ({
        project_id: String(vals.project_id),
        house_type_id: String(vals.house_type_id),
        unit_number: String(vals.unit_number).trim().toUpperCase(),
        block: String(vals.block).trim(),
        land_area: Number(vals.land_area),
        building_area: Number(vals.building_area),
        price: Number(vals.price),
        facing: String(vals.facing).trim(),
        status: vals.status,
        notes: String(vals.notes ?? '').trim() || null,
      })}
      getItemLabel={(u) => `Unit ${u.unit_number} (${u.block})`}
    />
  );
}
