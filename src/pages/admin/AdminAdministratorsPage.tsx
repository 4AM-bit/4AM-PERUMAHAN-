import { useCallback } from 'react';
import { Badge } from '@/components/ui/Badge';
import { EntityCrudManager } from '@/components/tables/EntityCrudManager';
import { useAuth } from '@/hooks/useAuth';
import { ROLE_LABELS, type DbProfile } from '@/types';

const STAFF_ROLE_OPTIONS = [
  { label: 'Sales', value: 'sales' },
  { label: 'Administrator', value: 'admin' },
  { label: 'Super Administrator', value: 'super_admin' },
];

export function AdminAdministratorsPage() {
  const { user } = useAuth();

  const filterStaffOnly = useCallback(
    (rows: DbProfile[]) =>
      rows.filter(
        (row) => row.role === 'sales' || row.role === 'admin' || row.role === 'super_admin',
      ),
    [],
  );

  return (
    <EntityCrudManager<DbProfile>
      table="profiles"
      title="Manajemen Administrator & Staf"
      subtitle="Khusus Super Administrator: kelola akun tim sales, administrator, peran RBAC, dan status aktif staf."
      entityLabel="Administrator"
      softDelete
      filterRecords={filterStaffOnly}
      // Prevent super_admin from deleting their own currently signed-in account
      canDelete={(item) => item.id !== user?.id}
      columns={[
        {
          key: 'name',
          header: 'Nama & Email',
          render: (p) => (
            <div>
              <div className="flex items-center gap-2">
                <p className="font-heading text-sm font-bold text-forest">{p.full_name}</p>
                {p.id === user?.id && <Badge variant="neutral">Anda</Badge>}
              </div>
              <p className="text-xs text-muted">{p.email}</p>
            </div>
          ),
        },
        {
          key: 'role',
          header: 'Hak Akses (RBAC)',
          render: (p) => (
            <Badge
              variant={
                p.role === 'super_admin' ? 'forest' : p.role === 'admin' ? 'gold' : 'emerald'
              }
            >
              {ROLE_LABELS[p.role]}
            </Badge>
          ),
        },
        {
          key: 'phone',
          header: 'Telepon',
          render: (p) => <span className="text-xs text-charcoal">{p.phone || '-'}</span>,
        },
        {
          key: 'status',
          header: 'Status',
          render: (p) => (
            <Badge variant={p.is_active ? 'emerald' : 'danger'}>
              {p.is_active ? 'Aktif' : 'Nonaktif'}
            </Badge>
          ),
        },
      ]}
      detailFields={[
        { label: 'Nama Lengkap', render: (p) => p.full_name },
        { label: 'Email Internal', render: (p) => p.email },
        { label: 'Peran RBAC', render: (p) => ROLE_LABELS[p.role] },
        { label: 'Status Akun', render: (p) => (p.is_active ? 'Aktif' : 'Nonaktif') },
        { label: 'Nomor Telepon', render: (p) => p.phone || '-' },
        { label: 'Alamat / Cabang', render: (p) => p.address || '-' },
      ]}
      filters={[
        {
          key: 'role',
          label: 'Peran',
          options: STAFF_ROLE_OPTIONS,
          predicate: (p, val) => p.role === val,
        },
      ]}
      fields={[
        { name: 'full_name', label: 'Nama Lengkap', type: 'text', required: true },
        {
          name: 'email',
          label: 'Email Internal',
          type: 'email',
          required: true,
          disabledOnEdit: true,
          helperText: 'Pada mode Supabase production, undangan akun baru dibuat melalui Supabase Auth Admin.',
        },
        {
          name: 'role',
          label: 'Peran RBAC',
          type: 'select',
          required: true,
          options: STAFF_ROLE_OPTIONS,
          validate: (val, all) => {
            if (user && all.email === user.email && val !== 'super_admin') {
              return 'Anda tidak dapat menurunkan peran akun Super Administrator Anda sendiri.';
            }
            return null;
          },
        },
        { name: 'phone', label: 'Nomor Telepon', type: 'text', required: true },
        { name: 'address', label: 'Kantor / Cabang Penugasan', type: 'text', colSpan: 2 },
        { name: 'is_active', label: 'Akun Staf Aktif', type: 'checkbox', colSpan: 2 },
      ]}
      searchPredicate={(p, q) =>
        `${p.full_name} ${p.email} ${ROLE_LABELS[p.role]} ${p.phone}`.toLowerCase().includes(q)
      }
      defaultValues={() => ({
        full_name: '',
        email: '',
        role: 'sales',
        phone: '',
        address: 'Kantor Pemasaran BSD City',
        is_active: true,
      })}
      toFormValues={(p) => ({
        full_name: p.full_name,
        email: p.email,
        role: p.role,
        phone: p.phone,
        address: p.address,
        is_active: p.is_active,
      })}
      toPayload={(vals, mode) => ({
        ...(mode === 'create' ? { email: String(vals.email).trim().toLowerCase() } : {}),
        full_name: String(vals.full_name).trim(),
        role: vals.role,
        phone: String(vals.phone).trim(),
        address: String(vals.address ?? '').trim(),
        is_active: Boolean(vals.is_active),
      })}
      getItemLabel={(p) => `${p.full_name} (${ROLE_LABELS[p.role]})`}
    />
  );
}
