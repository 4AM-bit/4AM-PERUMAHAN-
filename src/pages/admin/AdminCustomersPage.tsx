import { useCallback, useEffect, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { EntityCrudManager } from '@/components/tables/EntityCrudManager';
import { useAuth } from '@/hooks/useAuth';
import { listRecords } from '@/services/crudService';
import type { DbProfile } from '@/types';

export function AdminCustomersPage() {
  const { user } = useAuth();
  const [salesList, setSalesList] = useState<DbProfile[]>([]);

  useEffect(() => {
    void listRecords<DbProfile>('profiles')
      .then((rows) => setSalesList(rows.filter((r) => r.role === 'sales')))
      .catch(() => setSalesList([]));
  }, []);

  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';
  const salesMap = new Map(salesList.map((s) => [s.id, s.full_name]));

  const filterCustomers = useCallback(
    (rows: DbProfile[]) =>
      rows.filter((row) => {
        if (row.role !== 'customer') return false;
        if (user?.role === 'sales') {
          return row.assigned_sales_id === user.id;
        }
        return true;
      }),
    [user],
  );

  const salesOptions = [
    { label: 'Belum Ditugaskan', value: '' },
    ...salesList.map((s) => ({ label: s.full_name, value: s.id })),
  ];

  return (
    <EntityCrudManager<DbProfile>
      table="profiles"
      title="Manajemen Pelanggan"
      subtitle={
        user?.role === 'sales'
          ? 'Daftar pelanggan yang ditugaskan kepada Anda.'
          : 'Kelola data profil pelanggan, penugasan tim sales, dan status keaktifan akun.'
      }
      entityLabel="Pelanggan"
      softDelete
      filterRecords={filterCustomers}
      canCreate={isAdmin}
      canEdit={() => isAdmin}
      canDelete={() => isAdmin}
      columns={[
        {
          key: 'name',
          header: 'Pelanggan',
          render: (c) => (
            <div>
              <p className="font-heading text-sm font-bold text-forest">{c.full_name}</p>
              <p className="text-xs text-muted">{c.email}</p>
            </div>
          ),
        },
        {
          key: 'phone',
          header: 'Kontak',
          render: (c) => <span className="text-xs text-charcoal">{c.phone || '-'}</span>,
        },
        {
          key: 'sales',
          header: 'Sales Penanggung Jawab',
          render: (c) => (
            <span className="text-xs font-medium text-charcoal">
              {c.assigned_sales_id ? salesMap.get(c.assigned_sales_id) ?? 'Sales Terdaftar' : 'Belum Ditugaskan'}
            </span>
          ),
        },
        {
          key: 'status',
          header: 'Status',
          render: (c) => (
            <Badge variant={c.is_active ? 'emerald' : 'neutral'}>
              {c.is_active ? 'Aktif' : 'Nonaktif'}
            </Badge>
          ),
        },
      ]}
      detailFields={[
        { label: 'Nama Lengkap', render: (c) => c.full_name },
        { label: 'Email', render: (c) => c.email },
        { label: 'Nomor WhatsApp', render: (c) => c.phone || '-' },
        { label: 'NIK / Identitas', render: (c) => c.identity_number || '-' },
        {
          label: 'Sales Penanggung Jawab',
          render: (c) =>
            c.assigned_sales_id ? salesMap.get(c.assigned_sales_id) ?? c.assigned_sales_id : 'Belum Ditugaskan',
        },
        { label: 'Status Akun', render: (c) => (c.is_active ? 'Aktif' : 'Nonaktif') },
        { label: 'Alamat Domisili', render: (c) => c.address || '-', fullWidth: true },
      ]}
      filters={[
        {
          key: 'is_active',
          label: 'Status',
          options: [
            { label: 'Aktif', value: 'true' },
            { label: 'Nonaktif', value: 'false' },
          ],
          predicate: (c, val) => String(c.is_active) === val,
        },
      ]}
      fields={[
        { name: 'full_name', label: 'Nama Lengkap', type: 'text', required: true },
        { name: 'email', label: 'Alamat Email', type: 'email', required: true, disabledOnEdit: true },
        { name: 'phone', label: 'Nomor WhatsApp', type: 'text', required: true, placeholder: '0812-xxxx-xxxx' },
        { name: 'identity_number', label: 'NIK / Identitas', type: 'text', placeholder: '16 digit NIK' },
        {
          name: 'assigned_sales_id',
          label: 'Penugasan Sales',
          type: 'select',
          options: salesOptions,
        },
        { name: 'address', label: 'Alamat Domisili', type: 'textarea', colSpan: 2 },
        { name: 'is_active', label: 'Akun Pelanggan Aktif', type: 'checkbox', colSpan: 2 },
      ]}
      searchPredicate={(c, q) =>
        `${c.full_name} ${c.email} ${c.phone} ${c.address}`.toLowerCase().includes(q)
      }
      defaultValues={() => ({
        full_name: '',
        email: '',
        phone: '',
        identity_number: '',
        assigned_sales_id: salesList[0]?.id ?? '',
        address: '',
        is_active: true,
      })}
      toFormValues={(c) => ({
        full_name: c.full_name,
        email: c.email,
        phone: c.phone,
        identity_number: c.identity_number ?? '',
        assigned_sales_id: c.assigned_sales_id ?? '',
        address: c.address,
        is_active: c.is_active,
      })}
      toPayload={(vals, mode) => ({
        ...(mode === 'create' ? { email: String(vals.email).trim().toLowerCase(), role: 'customer' } : {}),
        full_name: String(vals.full_name).trim(),
        phone: String(vals.phone).trim(),
        identity_number: String(vals.identity_number ?? '').trim() || null,
        assigned_sales_id: String(vals.assigned_sales_id ?? '').trim() || null,
        address: String(vals.address ?? '').trim(),
        is_active: Boolean(vals.is_active),
      })}
      getItemLabel={(c) => c.full_name}
    />
  );
}
