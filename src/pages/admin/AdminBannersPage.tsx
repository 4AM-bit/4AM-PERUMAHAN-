import { Badge } from '@/components/ui/Badge';
import { EntityCrudManager } from '@/components/tables/EntityCrudManager';
import type { DbBanner } from '@/types';

export function AdminBannersPage() {
  return (
    <EntityCrudManager<DbBanner>
      table="banners"
      title="Manajemen Banner Homepage"
      subtitle="Kelola banner utama dan promosi yang tampil di halaman publik 4 AM PERUMAHAN."
      entityLabel="Banner"
      columns={[
        {
          key: 'title',
          header: 'Banner',
          render: (b) => (
            <div className="flex items-center gap-3">
              <img
                src={b.image_url || '/images/project-emerald-hills.jpg'}
                alt={b.title}
                className="h-10 w-16 shrink-0 rounded-lg border border-forest/10 object-cover"
              />
              <div>
                <p className="font-heading text-sm font-bold text-forest">{b.title}</p>
                <p className="line-clamp-1 max-w-xs text-xs text-muted">{b.subtitle}</p>
              </div>
            </div>
          ),
        },
        {
          key: 'cta',
          header: 'CTA & Tujuan',
          render: (b) => (
            <div className="text-xs">
              <p className="font-semibold text-charcoal">{b.cta_label}</p>
              <code className="text-muted">{b.cta_url}</code>
            </div>
          ),
        },
        {
          key: 'order',
          header: 'Urutan',
          render: (b) => <span className="font-semibold text-charcoal">#{b.display_order}</span>,
        },
        {
          key: 'status',
          header: 'Status',
          render: (b) => (
            <Badge variant={b.is_active ? 'emerald' : 'neutral'}>
              {b.is_active ? 'Aktif' : 'Nonaktif'}
            </Badge>
          ),
        },
      ]}
      detailFields={[
        { label: 'Judul Banner', render: (b) => b.title },
        { label: 'Badge Eyebrow', render: (b) => b.badge_text || '-' },
        { label: 'Label Tombol CTA', render: (b) => b.cta_label },
        { label: 'URL Tujuan CTA', render: (b) => <code>{b.cta_url}</code> },
        { label: 'Urutan Tampil', render: (b) => b.display_order },
        { label: 'Status', render: (b) => (b.is_active ? 'Aktif' : 'Nonaktif') },
        { label: 'Subjudul', render: (b) => b.subtitle || '-', fullWidth: true },
        {
          label: 'Gambar Banner',
          fullWidth: true,
          render: (b) => (
            <img
              src={b.image_url}
              alt={b.title}
              className="mt-1 h-40 w-full max-w-md rounded-xl border border-forest/12 object-cover"
            />
          ),
        },
      ]}
      filters={[
        {
          key: 'is_active',
          label: 'Status',
          options: [
            { label: 'Aktif', value: 'true' },
            { label: 'Nonaktif', value: 'false' },
          ],
          predicate: (b, val) => String(b.is_active) === val,
        },
      ]}
      fields={[
        { name: 'title', label: 'Judul Banner', type: 'text', required: true, colSpan: 2 },
        { name: 'badge_text', label: 'Teks Badge', type: 'text', placeholder: 'Promo Perdana' },
        { name: 'display_order', label: 'Urutan Tampil', type: 'number', required: true, min: 0 },
        { name: 'cta_label', label: 'Label Tombol CTA', type: 'text', required: true, placeholder: 'Jelajahi Rumah' },
        { name: 'cta_url', label: 'URL Tujuan CTA', type: 'text', required: true, placeholder: '/katalog' },
        { name: 'subtitle', label: 'Subjudul / Deskripsi Singkat', type: 'textarea', required: true, colSpan: 2 },
        {
          name: 'image_url',
          label: 'Gambar Banner',
          type: 'image',
          required: true,
          uploadBucket: 'banners',
          colSpan: 2,
        },
        { name: 'is_active', label: 'Aktifkan Banner di Homepage', type: 'checkbox', colSpan: 2 },
      ]}
      searchPredicate={(b, q) =>
        `${b.title} ${b.subtitle} ${b.badge_text} ${b.cta_label}`.toLowerCase().includes(q)
      }
      defaultValues={() => ({
        title: '',
        badge_text: 'Penawaran Spesial',
        display_order: 1,
        cta_label: 'Jelajahi Rumah',
        cta_url: '/katalog',
        subtitle: '',
        image_url: '/images/project-emerald-hills.jpg',
        is_active: true,
      })}
      toFormValues={(b) => ({
        title: b.title,
        badge_text: b.badge_text,
        display_order: b.display_order,
        cta_label: b.cta_label,
        cta_url: b.cta_url,
        subtitle: b.subtitle,
        image_url: b.image_url,
        is_active: b.is_active,
      })}
      toPayload={(vals) => ({
        title: String(vals.title).trim(),
        badge_text: String(vals.badge_text ?? '').trim(),
        display_order: Number(vals.display_order),
        cta_label: String(vals.cta_label).trim(),
        cta_url: String(vals.cta_url).trim(),
        subtitle: String(vals.subtitle).trim(),
        image_url: String(vals.image_url).trim(),
        is_active: Boolean(vals.is_active),
      })}
      getItemLabel={(b) => b.title}
    />
  );
}
