import { useState } from 'react';
import { Info, X } from 'lucide-react';
import { isSupabaseConfigured } from '@/lib/supabase/client';

export function DemoModeBanner() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed || isSupabaseConfigured) {
    return null;
  }

  return (
    <div className="bg-forest-dark text-warm-white border-b border-white/10">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 text-xs sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 text-white/85">
          <Info className="h-3.5 w-3.5 shrink-0 text-gold" aria-hidden="true" />
          <p>
            <span className="font-semibold text-gold">Mode Demo (Phase 5 CRUD Aktif):</span>{' '}
            Seluruh modul CRUD admin berjalan pada penyimpanan demo persisten lokal. Isi{' '}
            <code className="text-gold/90">VITE_SUPABASE_URL</code> &{' '}
            <code className="text-gold/90">VITE_SUPABASE_ANON_KEY</code> di <code>.env</code> untuk beralih otomatis ke Supabase PostgreSQL.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Tutup pemberitahuan mode demo"
          className="rounded-md p-1 text-white/60 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
