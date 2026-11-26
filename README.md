# PERUMAHAN — Platform Digital Developer Properti

Aplikasi web pemasaran properti, manajemen reservasi unit rumah, pembayaran manual terverifikasi, serta dashboard pelanggan dan administrator.

## Status Pengerjaan Saat Ini

- **Phase 1 (Selesai)**: Setup Vite + React + TypeScript + Tailwind CSS, struktur folder modular, konfigurasi routing dasar, persiapan Vercel (`vercel.json`), dan desain serta implementasi Homepage.
- **Phase 2 (Selesai)**: Seluruh halaman publik — Daftar Proyek (`/proyek`), Detail Proyek (`/proyek/:slug`), Katalog Rumah lengkap dengan filter, pencarian, sorting, dan pagination (`/katalog`), Detail Rumah dengan galeri Lightbox, denah arsitektur interaktif, spesifikasi bangunan, dan Google Maps (`/rumah/:slug`), serta Halaman Kontak tervalidasi React Hook Form + Zod (`/kontak`).
- **Phase 3 (Selesai)**: Sistem autentikasi lengkap siap **Supabase Auth** + fallback **Mode Demo** terlabel jelas (`Login Pelanggan`, `Registrasi Pelanggan`, `Login Administrator/Sales`, `Lupa Password`, `Reset Password`, `Logout`, `Profile Management`, `AuthContext`, dan **Route Guards berbasis RBAC** untuk role `customer`, `sales`, `admin`, `super_admin`).
- **Phase 4 (Selesai)**: Skema database PostgreSQL Supabase lengkap (`supabase/migrations/0001..0003` + `seed.sql`), Row Level Security (RLS) pada seluruh 13 tabel, trigger anti-eskalasi role & proteksi transaksi terkonfirmasi, fungsi RPC atomik anti double-booking (`FOR UPDATE`), 6 bucket Storage + Signed URL helper (`src/lib/supabase/storage.ts`), serta dokumentasi lengkap (`docs/DATABASE_AND_SUPABASE.md`).
- **Phase 5 (Selesai)**: 9 modul CRUD penuh di Dashboard Administrator (`Projects`, `House Types`, `Units`, `Customers`, `Payment Accounts`, `Banners`, `Galleries`, `Facilities`, `Administrators`) lengkap dengan Create, Read, Update, Soft Delete, Detail Modal, Search, Multi-Filter, Pagination, Validasi Form, Upload Gambar ke Storage, Confirmation Dialog, dan Toast Notification.
- **Phase 6 – Phase 10**: Menunggu persetujuan untuk melanjutkan secara bertahap.

> **Catatan Data Demo**: Pada Phase 1–2, aplikasi menampilkan data demo lokal (`src/services/demoData.ts`). Integrasi database, autentikasi, dan Row Level Security (RLS) Supabase akan dihubungkan pada Phase 3 dan Phase 4.

## Teknologi

- React 19 + TypeScript + Vite
- Tailwind CSS v4 (Design Tokens: Forest Green `#173F35`, Emerald Green `#285C49`, Soft Gold `#D8B978`, Warm White `#F5F4EF`, Charcoal `#242B28`)
- React Router DOM
- Lucide React
- Supabase JS Client (siap untuk Phase 3–4)
- React Hook Form + Zod + Recharts (siap untuk fase berikutnya)

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

## Build Produksi

```bash
npm run build
```

## Environment Variables (`.env`)

Salin `.env.example` menjadi `.env` dan isi nilai proyek Supabase Anda saat memasuki Phase 3:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

**Penting:** Jangan pernah menaruh `SUPABASE_SERVICE_ROLE_KEY` pada environment variable frontend.
