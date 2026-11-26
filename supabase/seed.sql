-- ============================================================================
-- 4 AM PERUMAHAN — Initial Seed Data (Idempotent)
-- ============================================================================
-- Jalankan setelah 0001, 0002, dan 0003 migrasi selesai dieksekusi di Supabase.
-- ============================================================================

-- 1. App Settings (Konfigurasi masa berlaku reservasi default 24 jam)
INSERT INTO public.app_settings (key, value, description)
VALUES
  (
    'reservation_expiry_hours',
    '{"hours": 24}'::jsonb,
    'Batas waktu (jam) bagi pelanggan untuk mengunggah bukti transfer booking fee sebelum unit otomatis dibuka kembali.'
  ),
  (
    'developer_contact',
    '{"office_name": "Kantor Pemasaran Pusat 4 AM PERUMAHAN", "whatsapp": "6281234567890", "email": "marketing@perumahan.id", "address": "Jl. Boulevard Hijau Raya No. 88, BSD City, Tangerang, Banten 15345"}'::jsonb,
    'Informasi kontak resmi developer yang ditampilkan di website publik.'
  )
ON CONFLICT (key) DO NOTHING;

-- 2. Official Developer Bank Accounts (Transfer Manual)
INSERT INTO public.payment_accounts (bank_name, account_number, account_holder, branch, instructions, display_order)
VALUES
  (
    'Bank Central Asia (BCA)',
    '8810-4520-9911',
    'PT Empat Pagi Properti Nusantara',
    'KCU BSD City',
    'Cantumkan nomor reservasi Anda pada berita transfer untuk mempercepat proses verifikasi admin.',
    1
  ),
  (
    'Bank Mandiri',
    '127-00-9988441-2',
    'PT Empat Pagi Properti Nusantara',
    'KC Tangerang Selatan',
    'Simpan struk atau tangkapan layar bukti transfer dan unggah pada halaman Detail Reservasi.',
    2
  )
ON CONFLICT DO NOTHING;

-- 3. Projects
INSERT INTO public.projects (
  slug, name, tagline, location, city, address, description,
  total_units, starting_price, status, land_area_total, handover_estimate,
  cover_image_url, highlights, map_embed_url, map_external_url, is_featured
)
VALUES
  (
    'green-valley-residence',
    'Green Valley Residence',
    'Kawasan hunian tropis modern dengan boulevard rindang dan akses tol 5 menit.',
    'BSD City, Tangerang',
    'Tangerang',
    'Jl. Green Valley Boulevard Kav. 12, BSD City, Tangerang Selatan, Banten',
    'Dirancang untuk keluarga modern yang mendambakan ketenangan alam tanpa meninggalkan konektivitas urban.',
    120,
    1450000000,
    'selling',
    '8,4 Hektar',
    'Kuartal IV 2027',
    '/images/project-green-valley.jpg',
    '["40% Ruang Terbuka Hijau", "Underground Utilities", "One Gate System 24 Jam"]'::jsonb,
    'https://www.google.com/maps?q=BSD+City+Tangerang+Selatan&output=embed',
    'https://www.google.com/maps/search/?api=1&query=BSD+City+Tangerang+Selatan',
    true
  ),
  (
    'the-emerald-hills-estate',
    'The Emerald Hills Estate',
    'Vila modern berkontur perbukitan dengan panorama lembah hijau yang menenangkan.',
    'Sentul Selatan, Bogor',
    'Bogor',
    'Jl. Emerald Highland No. 1, Sentul Selatan, Kabupaten Bogor, Jawa Barat',
    'Hunian eksklusif di dataran tinggi dengan udara sejuk alami, arsitektur kayu jati dan batu alam, serta private resort clubhouse.',
    64,
    2350000000,
    'limited',
    '6,2 Hektar',
    'Kuartal II 2027',
    '/images/project-emerald-hills.jpg',
    '["Panorama Perbukitan Alami", "Private Resort Clubhouse", "Smart Home Ready"]'::jsonb,
    'https://www.google.com/maps?q=Sentul+City+Bogor+Jawa+Barat&output=embed',
    'https://www.google.com/maps/search/?api=1&query=Sentul+City+Bogor+Jawa+Barat',
    true
  ),
  (
    'aurelia-park-living',
    'Aurelia Park Living',
    'Cluster Japandi-tropis dengan taman refleksi dan jalur pedestrian ramah keluarga.',
    'Cibubur, Jakarta Timur',
    'Jakarta Timur',
    'Jl. Alternatif Cibubur Km. 4,5, Harjamukti, Jakarta Timur',
    'Menggabungkan efisiensi tata ruang bergaya Japandi dengan pencahayaan dan sirkulasi udara tropis optimal.',
    96,
    985000000,
    'launching',
    '5,1 Hektar',
    'Kuartal I 2028',
    '/images/project-aurelia-park.jpg',
    '["Taman Refleksi & Jogging Track", "7 Menit ke Stasiun LRT", "SHM & PBG Lengkap"]'::jsonb,
    'https://www.google.com/maps?q=Cibubur+Jakarta+Timur&output=embed',
    'https://www.google.com/maps/search/?api=1&query=Cibubur+Jakarta+Timur',
    true
  )
ON CONFLICT (slug) DO NOTHING;

-- 4. House Types & Sample Units
DO $$
DECLARE
  v_gv_id uuid;
  v_eh_id uuid;
  v_ap_id uuid;
  v_ht_arundina uuid;
  v_ht_cempaka uuid;
  v_ht_emerald uuid;
BEGIN
  SELECT id INTO v_gv_id FROM public.projects WHERE slug = 'green-valley-residence';
  SELECT id INTO v_eh_id FROM public.projects WHERE slug = 'the-emerald-hills-estate';
  SELECT id INTO v_ap_id FROM public.projects WHERE slug = 'aurelia-park-living';

  INSERT INTO public.house_types (
    project_id, slug, name, category, price, booking_fee,
    land_area, building_area, bedrooms, bathrooms, floors, carport,
    description, cover_image_url, is_featured
  )
  VALUES (
    v_ap_id, 'tipe-arundina-72', 'Tipe Arundina 72', 'Compact Family',
    985000000, 10000000, 72, 68, 3, 2, 2, 1,
    'Hunian 2 lantai Japandi-tropis efisien dengan taman belakang fleksibel.',
    '/images/project-aurelia-park.jpg', true
  )
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name
  RETURNING id INTO v_ht_arundina;

  INSERT INTO public.house_types (
    project_id, slug, name, category, price, booking_fee,
    land_area, building_area, bedrooms, bathrooms, floors, carport,
    description, cover_image_url, is_featured
  )
  VALUES (
    v_gv_id, 'tipe-cempaka-105', 'Tipe Cempaka 105', 'Signature Living',
    1450000000, 15000000, 105, 112, 3, 3, 2, 2,
    'Fasad kayu jati tropis dengan inner courtyard garden dan ruang kerja lantai 1.',
    '/images/project-green-valley.jpg', true
  )
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name
  RETURNING id INTO v_ht_cempaka;

  INSERT INTO public.house_types (
    project_id, slug, name, category, price, booking_fee,
    land_area, building_area, bedrooms, bathrooms, floors, carport,
    description, cover_image_url, is_featured
  )
  VALUES (
    v_eh_id, 'tipe-emerald-220', 'Tipe Emerald Villa 220', 'Luxury Estate',
    2850000000, 25000000, 220, 245, 4, 4, 2, 2,
    'Vila perbukitan 2 lantai dengan panorama lembah dan opsi private plunge pool.',
    '/images/project-emerald-hills.jpg', true
  )
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name
  RETURNING id INTO v_ht_emerald;

  -- Seed Units
  INSERT INTO public.units (project_id, house_type_id, unit_number, block, land_area, building_area, price, facing, status)
  VALUES
    (v_ap_id, v_ht_arundina, 'A-01', 'Blok A', 72, 68, 985000000, 'Utara', 'available'),
    (v_ap_id, v_ht_arundina, 'A-02', 'Blok A', 72, 68, 985000000, 'Utara', 'available'),
    (v_ap_id, v_ht_arundina, 'A-05', 'Blok A', 78, 68, 1035000000, 'Timur (Hook)', 'available'),
    (v_gv_id, v_ht_cempaka, 'C-03', 'Blok C', 105, 112, 1450000000, 'Utara', 'available'),
    (v_gv_id, v_ht_cempaka, 'C-05', 'Blok C', 105, 112, 1450000000, 'Utara', 'available'),
    (v_eh_id, v_ht_emerald, 'V-03', 'Hilltop', 235, 245, 2980000000, 'Timur (Panoramic)', 'available')
  ON CONFLICT DO NOTHING;
END $$;
