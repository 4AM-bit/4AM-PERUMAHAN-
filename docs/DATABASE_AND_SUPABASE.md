# Dokumentasi Database, RLS, RPC & Storage — 4 AM PERUMAHAN

Dokumen ini menjelaskan arsitektur database PostgreSQL pada Supabase untuk aplikasi **4 AM PERUMAHAN**, kebijakan Row Level Security (RLS), fungsi RPC anti double-booking, konfigurasi 6 bucket Storage, serta panduan deployment.

---

## 1. Urutan Migrasi SQL

Seluruh berkas SQL berada di folder `supabase/migrations/`:

1. `0001_initial_schema.sql` — Membuat enum, sequence nomor reservasi, fungsi trigger `set_updated_at()`, 13 tabel lengkap dengan UUID primary key, foreign key, CHECK constraint, index, soft delete (`deleted_at`), dan partial unique index anti double-booking.
2. `0002_rls_and_rpcs.sql` — Mengaktifkan RLS pada seluruh 13 tabel, membuat helper role server-side, trigger provisioning `profiles`, trigger anti-eskalasi role, proteksi hapus transaksi terkonfirmasi, serta 5 fungsi RPC atomik.
3. `0003_storage_buckets.sql` — Membuat 6 bucket Supabase Storage beserta batas ukuran (5 MB), whitelist MIME type, dan kebijakan akses public/private.
4. `supabase/seed.sql` — Data awal idempoten (`app_settings`, rekening bank developer, proyek, tipe rumah, dan unit contoh).

---

## 2. Daftar Tabel & Relasi Utama

| Tabel | Primary Key | Soft Delete | Deskripsi |
|---|---|---|---|
| `profiles` | `id` (FK `auth.users`) | Ya | Profil pengguna, peran RBAC (`customer`, `sales`, `admin`, `super_admin`), dan `assigned_sales_id`. |
| `projects` | `id` (UUID) | Ya | Proyek perumahan beserta lokasi, status, total unit, dan peta. |
| `house_types` | `id` (UUID) | Ya | Tipe rumah per proyek, harga dasar, booking fee, spesifikasi, dan denah. |
| `units` | `id` (UUID) | Ya | Unit kavling per nomor unit/blok, harga aktual, hadap, dan status (`available`, `reserved`, `sold`, `inactive`). |
| `payment_accounts` | `id` (UUID) | Ya | Rekening bank resmi developer untuk transfer manual. |
| `reservations` | `id` (UUID) | Ya | Reservasi unit pelanggan dengan nomor otomatis `RSV-YYYYMMDD-XXXX` dan batas waktu `expires_at`. |
| `payments` | `id` (UUID) | Ya | Bukti transfer manual pelanggan, path private storage, status verifikasi, serta alasan penolakan. |
| `banners` | `id` (UUID) | Tidak | Banner promosi homepage. |
| `galleries` | `id` (UUID) | Tidak | Galeri foto kawasan & hunian per kategori. |
| `facilities` | `id` (UUID) | Tidak | Daftar fasilitas kawasan perumahan. |
| `notifications` | `id` (UUID) | Tidak | Notifikasi sistem untuk pelanggan dan status transaksi. |
| `activity_logs` | `id` (UUID) | Tidak | Jejak audit (append-only) seluruh aktivitas transaksi & admin. |
| `app_settings` | `key` (TEXT) | Tidak | Konfigurasi aplikasi seperti `reservation_expiry_hours` (default 24 jam). |

---

## 3. Mekanisme Anti Double-Booking

Keamanan reservasi **tidak bergantung pada validasi frontend**, melainkan ditegakkan di dua lapis PostgreSQL:

1. **Row-Level Locking (`SELECT ... FOR UPDATE`) di dalam RPC `create_unit_reservation`**:
   - Sebelum mengunci unit, RPC memanggil `expire_overdue_reservations()` untuk membuka unit dari reservasi yang sudah melewati `expires_at`.
   - Baris `units` dikunci eksklusif dengan `FOR UPDATE`. Jika dua pelanggan menekan tombol reservasi pada milidetik yang sama, transaksi kedua otomatis menunggu lalu ditolak dengan error `UNIT_NOT_AVAILABLE` begitu transaksi pertama selesai.
2. **Partial Unique Index di Level Database**:
   - Index `ux_reservations_single_active_unit` pada `reservations(unit_id)` untuk status aktif (`pending`, `awaiting_verification`, `confirmed`, `completed`) menjamin secara matematis mustahil terdapat dua reservasi aktif pada satu unit yang sama.

---

## 4. Matriks Row Level Security (RLS)

| Entitas | Pengunjung (`anon`) | `customer` | `sales` | `admin` | `super_admin` |
|---|---|---|---|---|---|
| `projects`, `house_types`, `galleries`, `facilities`, `banners` | Baca publik | Baca publik | Baca publik | Penuh | Penuh |
| `units` | Baca (`status <> 'inactive'`) | Baca (`status <> 'inactive'`) | Baca semua | Penuh | Penuh |
| `payment_accounts` | Tidak | Baca aktif | Baca aktif | Penuh | Penuh |
| `profiles` | Tidak | Baca/ubah diri sendiri (role terkunci) | Baca pelanggan ditugaskan | Baca semua & ubah pelanggan | Penuh termasuk ubah role staf |
| `reservations` | Tidak | Milik sendiri saja | Sesuai `assigned_sales_id` | Baca & kelola | Penuh |
| `payments` | Tidak | Milik sendiri saja | Reservasi ditugaskan | Baca & verifikasi | Penuh |
| `notifications` | Tidak | Milik sendiri | Milik sendiri | Baca & buat | Penuh |
| `activity_logs` | Tidak | Tidak | Insert log sendiri | Baca & insert | Baca & insert |
| `app_settings` | Baca | Baca | Baca | Baca | Penuh |

### Proteksi Keamanan Tambahan
- **Trigger `on_auth_user_created`**: Setiap pendaftaran baru otomatis diberi role `customer`.
- **Trigger `trg_enforce_profile_role`**: Menolak perubahan kolom `profiles.role` kecuali dilakukan oleh `super_admin` atau migrasi SQL service role.
- **Trigger `trg_prevent_reservation_delete` & `trg_prevent_payment_delete`**: Memblokir hard delete terhadap reservasi `confirmed`/`completed` maupun pembayaran `verified`.

---

## 5. Konfigurasi Supabase Storage

| Bucket | Visibilitas | Batas Ukuran | Format Diizinkan | Kebijakan Akses |
|---|---|---|---|---|
| `project-images` | Public | 5 MB | JPG, PNG, WEBP | Baca publik, tulis `admin`/`super_admin` |
| `house-images` | Public | 5 MB | JPG, PNG, WEBP | Baca publik, tulis `admin`/`super_admin` |
| `house-floorplans` | Public | 5 MB | JPG, PNG, WEBP, PDF | Baca publik, tulis `admin`/`super_admin` |
| `gallery-images` | Public | 5 MB | JPG, PNG, WEBP | Baca publik, tulis `admin`/`super_admin` |
| `banners` | Public | 5 MB | JPG, PNG, WEBP | Baca publik, tulis `admin`/`super_admin` |
| `payment-proofs` | **Private** | 5 MB | JPG, PNG, WEBP, PDF | Pelanggan hanya unggah/baca di folder `<auth.uid()>/...`; Admin membaca via **Signed URL** (`createPaymentProofSignedUrl`) |

---

## 6. Panduan Setup Supabase & Promosi Super Admin

1. Buat proyek baru di [Supabase Dashboard](https://supabase.com/dashboard).
2. Buka **SQL Editor** dan jalankan berkas migrasi secara berurutan:
   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/migrations/0002_rls_and_rpcs.sql`
   - `supabase/migrations/0003_storage_buckets.sql`
   - `supabase/seed.sql` *(opsional untuk data awal)*
3. Daftarkan akun administrator pertama melalui halaman `/register` atau **Authentication → Users**.
4. Promosikan akun pertama tersebut menjadi `super_admin` melalui **SQL Editor** Supabase:

```sql
UPDATE public.profiles
SET role = 'super_admin'
WHERE email = 'superadmin@perumahan.id';
```

5. Salin `Project URL` dan `anon public key` dari **Project Settings → API** ke file `.env` (lokal) atau **Environment Variables** di Vercel:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-publishable-or-anon-key
```

> **Peringatan Keamanan:** Jangan pernah menaruh `service_role` key di variabel `VITE_*` atau kode frontend.
