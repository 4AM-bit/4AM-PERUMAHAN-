-- ============================================================================
-- 4 AM PERUMAHAN — Migration 0003: Supabase Storage Buckets & Access Policies
-- ============================================================================
-- Buckets:
--   1. project-images    (public read, admin write, max 5MB, image/*)
--   2. house-images      (public read, admin write, max 5MB, image/*)
--   3. house-floorplans  (public read, admin write, max 5MB, image/* + pdf)
--   4. gallery-images    (public read, admin write, max 5MB, image/*)
--   5. banners           (public read, admin write, max 5MB, image/*)
--   6. payment-proofs    (PRIVATE, max 5MB, image/* + pdf; accessed via signed URLs)
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'project-images',
    'project-images',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'house-images',
    'house-images',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'house-floorplans',
    'house-floorplans',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
  ),
  (
    'gallery-images',
    'gallery-images',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'banners',
    'banners',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'payment-proofs',
    'payment-proofs',
    false,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
  )
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- ----------------------------------------------------------------------------
-- PUBLIC MARKETING BUCKETS: Public Read + Admin-Only Write/Delete
-- ----------------------------------------------------------------------------
CREATE POLICY "public_buckets_select"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (
    bucket_id IN ('project-images', 'house-images', 'house-floorplans', 'gallery-images', 'banners')
  );

CREATE POLICY "public_buckets_admin_insert"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id IN ('project-images', 'house-images', 'house-floorplans', 'gallery-images', 'banners')
    AND public.is_admin()
  );

CREATE POLICY "public_buckets_admin_update"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id IN ('project-images', 'house-images', 'house-floorplans', 'gallery-images', 'banners')
    AND public.is_admin()
  );

CREATE POLICY "public_buckets_admin_delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id IN ('project-images', 'house-images', 'house-floorplans', 'gallery-images', 'banners')
    AND public.is_admin()
  );

-- ----------------------------------------------------------------------------
-- PRIVATE BUCKET: `payment-proofs`
-- Path convention: <customer_user_id>/<reservation_id>/<filename>
--   - Customers can upload & read ONLY within their own `<auth.uid()>/` prefix.
--   - Admins & Super Admins can read/manage all payment proofs via Signed URLs.
-- ----------------------------------------------------------------------------
CREATE POLICY "payment_proofs_customer_upload_own"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'payment-proofs'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "payment_proofs_customer_select_own"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'payment-proofs'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.is_admin()
    )
  );

CREATE POLICY "payment_proofs_admin_delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'payment-proofs'
    AND public.is_admin()
  );
