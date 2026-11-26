# Supabase Migrations — 4 AM PERUMAHAN

Jalankan file migrasi SQL di folder ini secara berurutan melalui Supabase CLI (`supabase db push`) atau **Supabase SQL Editor**:

1. `0001_initial_schema.sql` — 13 tabel (termasuk 12 tabel inti + `app_settings`), enum, foreign key, constraints, index, dan soft delete.
2. `0002_rls_and_rpcs.sql` — Row Level Security (RLS), trigger keamanan role & proteksi transaksi terkonfirmasi, serta fungsi RPC atomik anti double-booking (`FOR UPDATE`).
3. `0003_storage_buckets.sql` — 6 bucket Supabase Storage (`project-images`, `house-images`, `house-floorplans`, `gallery-images`, `banners`, dan private bucket `payment-proofs`) beserta policy aksesnya.
4. `../seed.sql` — Data awal idempoten (proyek, tipe rumah, unit, rekening transfer developer, dan konfigurasi masa berlaku reservasi).

Lihat dokumentasi lengkap pada `docs/DATABASE_AND_SUPABASE.md`.
