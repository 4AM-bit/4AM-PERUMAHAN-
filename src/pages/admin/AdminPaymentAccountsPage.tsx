import { Badge } from '@/components/ui/Badge';
import { EntityCrudManager } from '@/components/tables/EntityCrudManager';
import type { DbPaymentAccount } from '@/types';

export function AdminPaymentAccountsPage() {
  return (
    <EntityCrudManager<DbPaymentAccount>
      table="payment_accounts"
      title="Manajemen Rekening Developer"
      subtitle="Kelola rekening bank resmi penerima transfer manual booking fee beserta instruksi pembayaran pelanggan."
      entityLabel="Rekening"
      softDelete
      columns={[
        {
          key: 'bank',
          header: 'Bank & Cabang',
          render: (acc) => (
            <div>
              <p className="font-heading text-sm font-bold text-forest">{acc.bank_name}</p>
              <p className="text-xs text-muted">{acc.branch || 'Kantor Cabang Utama'}</p>
            </div>
          ),
        },
        {
          key: 'number',
          header: 'Nomor Rekening',
          render: (acc) => (
            <code className="rounded-md bg-warm-white px-2.5 py-1 text-xs font-bold text-charcoal">
              {acc.account_number}
            </code>
          ),
        },
        {
          key: 'holder',
          header: 'Atas Nama',
          render: (acc) => <span className="text-sm text-charcoal">{acc.account_holder}</span>,
        },
        {
          key: 'status',
          header: 'Status',
          render: (acc) => (
            <Badge variant={acc.is_active ? 'emerald' : 'neutral'}>
              {acc.is_active ? 'Aktif' : 'Nonaktif'}
            </Badge>
          ),
        },
      ]}
      detailFields={[
        { label: 'Nama Bank', render: (acc) => acc.bank_name },
        { label: 'Nomor Rekening', render: (acc) => acc.account_number },
        { label: 'Nama Pemilik Rekening', render: (acc) => acc.account_holder },
        { label: 'Cabang', render: (acc) => acc.branch || '-' },
        { label: 'Urutan Tampil', render: (acc) => acc.display_order },
        { label: 'Status', render: (acc) => (acc.is_active ? 'Aktif' : 'Nonaktif') },
        { label: 'Instruksi Transfer', render: (acc) => acc.instructions || '-', fullWidth: true },
      ]}
      filters={[
        {
          key: 'is_active',
          label: 'Status',
          options: [
            { label: 'Aktif', value: 'true' },
            { label: 'Nonaktif', value: 'false' },
          ],
          predicate: (acc, val) => String(acc.is_active) === val,
        },
      ]}
      fields={[
        { name: 'bank_name', label: 'Nama Bank', type: 'text', required: true, placeholder: 'Bank Central Asia (BCA)' },
        { name: 'account_number', label: 'Nomor Rekening', type: 'text', required: true, placeholder: '8810-4520-9911' },
        { name: 'account_holder', label: 'Atas Nama', type: 'text', required: true, placeholder: 'PT Empat Pagi Properti Nusantara' },
        { name: 'branch', label: 'Kantor Cabang', type: 'text', placeholder: 'KCU BSD City' },
        { name: 'display_order', label: 'Urutan Tampil', type: 'number', required: true, min: 0 },
        { name: 'instructions', label: 'Instruksi Transfer', type: 'textarea', colSpan: 2 },
        { name: 'is_active', label: 'Tampilkan sebagai Rekening Aktif', type: 'checkbox', colSpan: 2 },
      ]}
      searchPredicate={(acc, q) =>
        `${acc.bank_name} ${acc.account_number} ${acc.account_holder} ${acc.branch}`.toLowerCase().includes(q)
      }
      defaultValues={() => ({
        bank_name: '',
        account_number: '',
        account_holder: 'PT Empat Pagi Properti Nusantara',
        branch: '',
        display_order: 1,
        instructions: 'Cantumkan nomor reservasi Anda pada berita transfer.',
        is_active: true,
      })}
      toFormValues={(acc) => ({
        bank_name: acc.bank_name,
        account_number: acc.account_number,
        account_holder: acc.account_holder,
        branch: acc.branch,
        display_order: acc.display_order,
        instructions: acc.instructions,
        is_active: acc.is_active,
      })}
      toPayload={(vals) => ({
        bank_name: String(vals.bank_name).trim(),
        account_number: String(vals.account_number).trim(),
        account_holder: String(vals.account_holder).trim(),
        branch: String(vals.branch ?? '').trim(),
        display_order: Number(vals.display_order),
        instructions: String(vals.instructions ?? '').trim(),
        is_active: Boolean(vals.is_active),
      })}
      getItemLabel={(acc) => `${acc.bank_name} (${acc.account_number})`}
    />
  );
}
