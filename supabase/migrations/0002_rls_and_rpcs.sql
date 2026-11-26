-- ============================================================================
-- 4 AM PERUMAHAN — Migration 0002: Security Triggers, RLS Policies & RPCs
-- ============================================================================
-- Implements:
--   1. Role helper functions (reading strictly from server-side `profiles`)
--   2. Automatic `profiles` provisioning on `auth.users` signup (always `customer`)
--   3. Anti-privilege-escalation trigger preventing unauthorized role changes
--   4. Protection against hard-deleting confirmed reservations / verified payments
--   5. Row Level Security (RLS) policies on ALL 13 tables
--   6. Atomic PostgreSQL RPCs with `FOR UPDATE` locking to prevent double booking:
--        - `create_unit_reservation`
--        - `submit_manual_payment`
--        - `verify_manual_payment`
--        - `cancel_reservation`
--        - `expire_overdue_reservations`
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. SERVER-SIDE ROLE HELPERS
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS public.user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (SELECT role FROM public.profiles WHERE id = auth.uid() AND deleted_at IS NULL AND is_active = true),
    'customer'::public.user_role
  );
$$;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.current_user_role() = 'super_admin'::public.user_role;
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.current_user_role() IN ('admin'::public.user_role, 'super_admin'::public.user_role);
$$;

CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.current_user_role() IN (
    'sales'::public.user_role,
    'admin'::public.user_role,
    'super_admin'::public.user_role
  );
$$;

-- ----------------------------------------------------------------------------
-- 2. AUTH SIGNUP PROVISIONING & SECURITY TRIGGERS
-- ----------------------------------------------------------------------------

-- Always provision newly signed-up auth.users as `customer` (never trust client metadata for role)
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, phone, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NULLIF(trim(NEW.raw_user_meta_data ->> 'full_name'), ''), split_part(NEW.email, '@', 1)),
    COALESCE(trim(NEW.raw_user_meta_data ->> 'phone'), ''),
    'customer'::public.user_role
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

-- Prevent customers/sales/admins from elevating roles; only super_admin or SQL service role may change `role`
CREATE OR REPLACE FUNCTION public.enforce_profile_role_immutability()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    -- Allow direct SQL / service role migrations (auth.uid() IS NULL) or verified super_admin
    IF auth.uid() IS NOT NULL AND NOT public.is_super_admin() THEN
      RAISE EXCEPTION 'FORBIDDEN: Only super_admin may modify user roles.'
        USING ERRCODE = '42501';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_profile_role ON public.profiles;
CREATE TRIGGER trg_enforce_profile_role
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.enforce_profile_role_immutability();

-- Block arbitrary hard deletion of confirmed/completed reservations or verified payments
CREATE OR REPLACE FUNCTION public.prevent_confirmed_transaction_delete()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF TG_TABLE_NAME = 'reservations' AND OLD.status IN ('confirmed', 'completed') THEN
    RAISE EXCEPTION 'FORBIDDEN: Confirmed or completed reservations cannot be deleted.'
      USING ERRCODE = '42501';
  END IF;

  IF TG_TABLE_NAME = 'payments' AND OLD.status = 'verified' THEN
    RAISE EXCEPTION 'FORBIDDEN: Verified payments cannot be deleted.'
      USING ERRCODE = '42501';
  END IF;

  RETURN OLD;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_reservation_delete ON public.reservations;
CREATE TRIGGER trg_prevent_reservation_delete
  BEFORE DELETE ON public.reservations
  FOR EACH ROW EXECUTE FUNCTION public.prevent_confirmed_transaction_delete();

DROP TRIGGER IF EXISTS trg_prevent_payment_delete ON public.payments;
CREATE TRIGGER trg_prevent_payment_delete
  BEFORE DELETE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.prevent_confirmed_transaction_delete();

-- ----------------------------------------------------------------------------
-- 3. ENABLE ROW LEVEL SECURITY ON ALL TABLES
-- ----------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.house_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.units ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.galleries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.facilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- 4. RLS POLICIES
-- ----------------------------------------------------------------------------

-- === PROFILES ===
CREATE POLICY "profiles_select_own"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid() AND deleted_at IS NULL);

CREATE POLICY "profiles_select_sales_assigned"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (
    public.current_user_role() = 'sales'::public.user_role
    AND assigned_sales_id = auth.uid()
    AND deleted_at IS NULL
  );

CREATE POLICY "profiles_select_admin"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid() AND deleted_at IS NULL)
  WITH CHECK (id = auth.uid());

CREATE POLICY "profiles_update_admin_customers"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (public.is_admin() AND (role = 'customer'::public.user_role OR public.is_super_admin()))
  WITH CHECK (public.is_admin() AND (role = 'customer'::public.user_role OR public.is_super_admin()));

-- === PROJECTS ===
CREATE POLICY "projects_select_public"
  ON public.projects FOR SELECT
  TO anon, authenticated
  USING (deleted_at IS NULL OR public.is_admin());

CREATE POLICY "projects_manage_admin"
  ON public.projects FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- === HOUSE TYPES ===
CREATE POLICY "house_types_select_public"
  ON public.house_types FOR SELECT
  TO anon, authenticated
  USING (deleted_at IS NULL OR public.is_admin());

CREATE POLICY "house_types_manage_admin"
  ON public.house_types FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- === UNITS ===
CREATE POLICY "units_select_public"
  ON public.units FOR SELECT
  TO anon, authenticated
  USING ((deleted_at IS NULL AND status <> 'inactive'::public.unit_status) OR public.is_staff());

CREATE POLICY "units_manage_admin"
  ON public.units FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- === PAYMENT ACCOUNTS ===
CREATE POLICY "payment_accounts_select_authenticated"
  ON public.payment_accounts FOR SELECT
  TO authenticated
  USING ((is_active = true AND deleted_at IS NULL) OR public.is_admin());

CREATE POLICY "payment_accounts_manage_admin"
  ON public.payment_accounts FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- === RESERVATIONS ===
CREATE POLICY "reservations_select_customer_own"
  ON public.reservations FOR SELECT
  TO authenticated
  USING (customer_id = auth.uid() AND deleted_at IS NULL);

CREATE POLICY "reservations_select_sales_assigned"
  ON public.reservations FOR SELECT
  TO authenticated
  USING (
    public.current_user_role() = 'sales'::public.user_role
    AND assigned_sales_id = auth.uid()
    AND deleted_at IS NULL
  );

CREATE POLICY "reservations_select_admin"
  ON public.reservations FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- Reservations are created via atomic RPC `create_unit_reservation`; admins can update metadata/assignments
CREATE POLICY "reservations_update_admin"
  ON public.reservations FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- === PAYMENTS ===
CREATE POLICY "payments_select_customer_own"
  ON public.payments FOR SELECT
  TO authenticated
  USING (customer_id = auth.uid() AND deleted_at IS NULL);

CREATE POLICY "payments_select_sales_assigned"
  ON public.payments FOR SELECT
  TO authenticated
  USING (
    public.current_user_role() = 'sales'::public.user_role
    AND EXISTS (
      SELECT 1 FROM public.reservations r
      WHERE r.id = payments.reservation_id
        AND r.assigned_sales_id = auth.uid()
        AND r.deleted_at IS NULL
    )
  );

CREATE POLICY "payments_select_admin"
  ON public.payments FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "payments_update_admin"
  ON public.payments FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- === BANNERS ===
CREATE POLICY "banners_select_public"
  ON public.banners FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR public.is_admin());

CREATE POLICY "banners_manage_admin"
  ON public.banners FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- === GALLERIES ===
CREATE POLICY "galleries_select_public"
  ON public.galleries FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "galleries_manage_admin"
  ON public.galleries FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- === FACILITIES ===
CREATE POLICY "facilities_select_public"
  ON public.facilities FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR public.is_admin());

CREATE POLICY "facilities_manage_admin"
  ON public.facilities FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- === NOTIFICATIONS ===
CREATE POLICY "notifications_select_own"
  ON public.notifications FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "notifications_update_own"
  ON public.notifications FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "notifications_insert_admin"
  ON public.notifications FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

-- === ACTIVITY LOGS ===
CREATE POLICY "activity_logs_select_admin"
  ON public.activity_logs FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "activity_logs_insert_staff"
  ON public.activity_logs FOR INSERT
  TO authenticated
  WITH CHECK (public.is_staff() AND actor_id = auth.uid());

-- === APP SETTINGS ===
CREATE POLICY "app_settings_select_public"
  ON public.app_settings FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "app_settings_manage_super_admin"
  ON public.app_settings FOR ALL
  TO authenticated
  USING (public.is_super_admin())
  WITH CHECK (public.is_super_admin());

-- ----------------------------------------------------------------------------
-- 5. ATOMIC POSTGRESQL RPC FUNCTIONS (ANTI DOUBLE-BOOKING & PAYMENT FLOW)
-- ----------------------------------------------------------------------------

-- 5.1 Expire overdue pending reservations and unlock their units
CREATE OR REPLACE FUNCTION public.expire_overdue_reservations()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count integer := 0;
  v_rec record;
BEGIN
  FOR v_rec IN
    SELECT id, unit_id, customer_id, reservation_number
    FROM public.reservations
    WHERE status = 'pending'::public.reservation_status
      AND expires_at < timezone('utc', now())
      AND deleted_at IS NULL
    FOR UPDATE SKIP LOCKED
  LOOP
    UPDATE public.reservations
    SET status = 'expired'::public.reservation_status,
        cancellation_reason = 'Masa berlaku pembayaran reservasi telah berakhir.'
    WHERE id = v_rec.id;

    UPDATE public.units
    SET status = 'available'::public.unit_status
    WHERE id = v_rec.unit_id
      AND status = 'reserved'::public.unit_status;

    INSERT INTO public.notifications (user_id, type, title, message, reference_type, reference_id)
    VALUES (
      v_rec.customer_id,
      'reservation_cancelled'::public.notification_type,
      'Reservasi Kedaluwarsa',
      'Reservasi ' || v_rec.reservation_number || ' telah melewati batas waktu pembayaran dan unit dibuka kembali.',
      'reservation',
      v_rec.id
    );

    v_count := v_count + 1;
  END LOOP;

  RETURN v_count;
END;
$$;

-- 5.2 Atomic Unit Reservation with Row-Level Locking (`FOR UPDATE`)
CREATE OR REPLACE FUNCTION public.create_unit_reservation(
  p_unit_id uuid,
  p_customer_full_name text,
  p_customer_email text,
  p_customer_phone text,
  p_customer_identity_number text,
  p_customer_address text DEFAULT '',
  p_notes text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_unit record;
  v_house_type record;
  v_assigned_sales uuid;
  v_expiry_hours integer := 24;
  v_reservation_id uuid;
  v_payment_id uuid;
  v_reservation_number text;
  v_expires_at timestamptz;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'UNAUTHORIZED: Anda harus masuk terlebih dahulu untuk melakukan reservasi.'
      USING ERRCODE = '42501';
  END IF;

  IF length(trim(COALESCE(p_customer_full_name, ''))) < 3 THEN
    RAISE EXCEPTION 'VALIDATION_ERROR: Nama lengkap minimal 3 karakter.';
  END IF;

  IF length(trim(COALESCE(p_customer_identity_number, ''))) < 8 THEN
    RAISE EXCEPTION 'VALIDATION_ERROR: Nomor identitas (KTP/NIK) tidak valid.';
  END IF;

  -- Clean up any expired pending reservations first
  PERFORM public.expire_overdue_reservations();

  -- Acquire exclusive row-level lock on the target unit to prevent double booking
  SELECT u.id, u.project_id, u.house_type_id, u.unit_number, u.price, u.status
  INTO v_unit
  FROM public.units u
  WHERE u.id = p_unit_id
    AND u.deleted_at IS NULL
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'UNIT_NOT_FOUND: Unit rumah tidak ditemukan.';
  END IF;

  IF v_unit.status <> 'available'::public.unit_status THEN
    RAISE EXCEPTION 'UNIT_NOT_AVAILABLE: Maaf, unit % sudah dipesan atau tidak tersedia.', v_unit.unit_number;
  END IF;

  SELECT ht.id, ht.booking_fee, ht.name
  INTO v_house_type
  FROM public.house_types ht
  WHERE ht.id = v_unit.house_type_id
    AND ht.deleted_at IS NULL;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'HOUSE_TYPE_NOT_FOUND: Tipe rumah tidak ditemukan.';
  END IF;

  -- Fetch configurable reservation expiry duration
  SELECT COALESCE((value ->> 'hours')::integer, 24)
  INTO v_expiry_hours
  FROM public.app_settings
  WHERE key = 'reservation_expiry_hours';

  -- Inherit assigned sales from customer profile if present
  SELECT assigned_sales_id
  INTO v_assigned_sales
  FROM public.profiles
  WHERE id = v_user_id;

  v_expires_at := timezone('utc', now()) + make_interval(hours => GREATEST(v_expiry_hours, 1));
  v_reservation_number :=
    'RSV-' || to_char(timezone('utc', now()), 'YYYYMMDD') || '-' ||
    lpad(nextval('public.reservation_number_seq')::text, 4, '0');

  -- Lock unit status to reserved
  UPDATE public.units
  SET status = 'reserved'::public.unit_status
  WHERE id = v_unit.id;

  -- Insert reservation record
  INSERT INTO public.reservations (
    reservation_number,
    customer_id,
    assigned_sales_id,
    project_id,
    house_type_id,
    unit_id,
    customer_full_name,
    customer_email,
    customer_phone,
    customer_identity_number,
    customer_address,
    unit_price,
    booking_fee_amount,
    status,
    expires_at,
    notes
  )
  VALUES (
    v_reservation_number,
    v_user_id,
    v_assigned_sales,
    v_unit.project_id,
    v_unit.house_type_id,
    v_unit.id,
    trim(p_customer_full_name),
    lower(trim(p_customer_email)),
    trim(p_customer_phone),
    trim(p_customer_identity_number),
    COALESCE(trim(p_customer_address), ''),
    v_unit.price,
    v_house_type.booking_fee,
    'pending'::public.reservation_status,
    v_expires_at,
    p_notes
  )
  RETURNING id INTO v_reservation_id;

  -- Create initial unpaid manual payment record
  INSERT INTO public.payments (
    reservation_id,
    customer_id,
    amount,
    status
  )
  VALUES (
    v_reservation_id,
    v_user_id,
    v_house_type.booking_fee,
    'unpaid'::public.payment_status
  )
  RETURNING id INTO v_payment_id;

  -- Send customer notification
  INSERT INTO public.notifications (user_id, type, title, message, reference_type, reference_id)
  VALUES (
    v_user_id,
    'reservation_created'::public.notification_type,
    'Reservasi Berhasil Dibuat',
    'Unit ' || v_unit.unit_number || ' (' || v_house_type.name || ') berhasil dikunci dengan nomor ' || v_reservation_number || '. Selesaikan transfer booking fee sebelum batas waktu.',
    'reservation',
    v_reservation_id
  );

  -- Record audit log
  INSERT INTO public.activity_logs (actor_id, actor_role, action, entity_type, entity_id, metadata)
  VALUES (
    v_user_id,
    public.current_user_role(),
    'reservation.created',
    'reservation',
    v_reservation_id,
    jsonb_build_object(
      'reservation_number', v_reservation_number,
      'unit_id', v_unit.id,
      'unit_number', v_unit.unit_number
    )
  );

  RETURN jsonb_build_object(
    'reservation_id', v_reservation_id,
    'reservation_number', v_reservation_number,
    'payment_id', v_payment_id,
    'booking_fee_amount', v_house_type.booking_fee,
    'expires_at', v_expires_at
  );
END;
$$;

-- 5.3 Customer submits manual transfer proof
CREATE OR REPLACE FUNCTION public.submit_manual_payment(
  p_reservation_id uuid,
  p_payment_account_id uuid,
  p_payment_date timestamptz,
  p_sender_bank text,
  p_sender_name text,
  p_sender_account_number text,
  p_proof_storage_path text,
  p_notes text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_res record;
  v_payment_id uuid;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'UNAUTHORIZED: Anda harus masuk terlebih dahulu.' USING ERRCODE = '42501';
  END IF;

  SELECT *
  INTO v_res
  FROM public.reservations
  WHERE id = p_reservation_id
    AND customer_id = v_user_id
    AND deleted_at IS NULL
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'NOT_FOUND: Reservasi tidak ditemukan.';
  END IF;

  IF v_res.status NOT IN ('pending'::public.reservation_status, 'rejected'::public.reservation_status) THEN
    RAISE EXCEPTION 'INVALID_STATE: Reservasi ini tidak sedang menunggu bukti pembayaran.';
  END IF;

  IF v_res.status = 'pending'::public.reservation_status AND v_res.expires_at < timezone('utc', now()) THEN
    PERFORM public.expire_overdue_reservations();
    RAISE EXCEPTION 'RESERVATION_EXPIRED: Masa berlaku reservasi sudah berakhir.';
  END IF;

  UPDATE public.payments
  SET payment_account_id = p_payment_account_id,
      payment_date = p_payment_date,
      sender_bank = trim(p_sender_bank),
      sender_name = trim(p_sender_name),
      sender_account_number = trim(p_sender_account_number),
      proof_storage_path = p_proof_storage_path,
      status = 'pending_verification'::public.payment_status,
      rejection_reason = NULL,
      notes = p_notes
  WHERE reservation_id = v_res.id
    AND deleted_at IS NULL
  RETURNING id INTO v_payment_id;

  UPDATE public.reservations
  SET status = 'awaiting_verification'::public.reservation_status
  WHERE id = v_res.id;

  INSERT INTO public.notifications (user_id, type, title, message, reference_type, reference_id)
  VALUES (
    v_user_id,
    'payment_submitted'::public.notification_type,
    'Bukti Pembayaran Diterima',
    'Bukti transfer untuk reservasi ' || v_res.reservation_number || ' telah diterima dan sedang menunggu verifikasi administrator.',
    'payment',
    v_payment_id
  );

  RETURN jsonb_build_object(
    'payment_id', v_payment_id,
    'reservation_status', 'awaiting_verification'
  );
END;
$$;

-- 5.4 Admin verifies or rejects manual payment
CREATE OR REPLACE FUNCTION public.verify_manual_payment(
  p_payment_id uuid,
  p_decision text,
  p_rejection_reason text DEFAULT NULL,
  p_notes text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_actor_id uuid := auth.uid();
  v_payment record;
  v_res record;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'FORBIDDEN: Hanya administrator yang dapat memverifikasi pembayaran.'
      USING ERRCODE = '42501';
  END IF;

  IF p_decision NOT IN ('verified', 'rejected') THEN
    RAISE EXCEPTION 'VALIDATION_ERROR: Keputusan harus berupa verified atau rejected.';
  END IF;

  IF p_decision = 'rejected' AND length(trim(COALESCE(p_rejection_reason, ''))) < 5 THEN
    RAISE EXCEPTION 'VALIDATION_ERROR: Alasan penolakan wajib diisi minimal 5 karakter.';
  END IF;

  SELECT *
  INTO v_payment
  FROM public.payments
  WHERE id = p_payment_id
    AND deleted_at IS NULL
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'NOT_FOUND: Data pembayaran tidak ditemukan.';
  END IF;

  SELECT *
  INTO v_res
  FROM public.reservations
  WHERE id = v_payment.reservation_id
    AND deleted_at IS NULL
  FOR UPDATE;

  IF p_decision = 'verified' THEN
    UPDATE public.payments
    SET status = 'verified'::public.payment_status,
        verified_by = v_actor_id,
        verified_at = timezone('utc', now()),
        rejection_reason = NULL,
        notes = COALESCE(p_notes, notes)
    WHERE id = v_payment.id;

    UPDATE public.reservations
    SET status = 'confirmed'::public.reservation_status,
        confirmed_at = timezone('utc', now())
    WHERE id = v_res.id;

    INSERT INTO public.notifications (user_id, type, title, message, reference_type, reference_id)
    VALUES (
      v_res.customer_id,
      'payment_verified'::public.notification_type,
      'Pembayaran Diverifikasi',
      'Pembayaran untuk reservasi ' || v_res.reservation_number || ' telah disetujui. Reservasi unit Anda resmi dikonfirmasi.',
      'reservation',
      v_res.id
    );
  ELSE
    UPDATE public.payments
    SET status = 'rejected'::public.payment_status,
        verified_by = v_actor_id,
        verified_at = timezone('utc', now()),
        rejection_reason = trim(p_rejection_reason),
        notes = COALESCE(p_notes, notes)
    WHERE id = v_payment.id;

    UPDATE public.reservations
    SET status = 'rejected'::public.reservation_status,
        cancellation_reason = trim(p_rejection_reason)
    WHERE id = v_res.id;

    -- Release unit back to available upon rejection
    UPDATE public.units
    SET status = 'available'::public.unit_status
    WHERE id = v_res.unit_id;

    INSERT INTO public.notifications (user_id, type, title, message, reference_type, reference_id)
    VALUES (
      v_res.customer_id,
      'payment_rejected'::public.notification_type,
      'Pembayaran Ditolak',
      'Bukti pembayaran untuk reservasi ' || v_res.reservation_number || ' ditolak. Alasan: ' || trim(p_rejection_reason),
      'payment',
      v_payment.id
    );
  END IF;

  INSERT INTO public.activity_logs (actor_id, actor_role, action, entity_type, entity_id, metadata)
  VALUES (
    v_actor_id,
    public.current_user_role(),
    'payment.' || p_decision,
    'payment',
    v_payment.id,
    jsonb_build_object(
      'reservation_id', v_res.id,
      'reservation_number', v_res.reservation_number,
      'rejection_reason', p_rejection_reason
    )
  );

  RETURN jsonb_build_object(
    'payment_id', v_payment.id,
    'payment_status', p_decision,
    'reservation_status', CASE WHEN p_decision = 'verified' THEN 'confirmed' ELSE 'rejected' END
  );
END;
$$;

-- 5.5 Cancel reservation safely & release unit
CREATE OR REPLACE FUNCTION public.cancel_reservation(
  p_reservation_id uuid,
  p_reason text DEFAULT 'Dibatalkan oleh pengguna.'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_actor_id uuid := auth.uid();
  v_res record;
BEGIN
  IF v_actor_id IS NULL THEN
    RAISE EXCEPTION 'UNAUTHORIZED: Anda harus masuk terlebih dahulu.' USING ERRCODE = '42501';
  END IF;

  SELECT *
  INTO v_res
  FROM public.reservations
  WHERE id = p_reservation_id
    AND deleted_at IS NULL
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'NOT_FOUND: Reservasi tidak ditemukan.';
  END IF;

  IF v_res.customer_id <> v_actor_id AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'FORBIDDEN: Anda tidak berhak membatalkan reservasi ini.' USING ERRCODE = '42501';
  END IF;

  IF v_res.status IN ('confirmed'::public.reservation_status, 'completed'::public.reservation_status) AND NOT public.is_super_admin() THEN
    RAISE EXCEPTION 'FORBIDDEN: Reservasi yang sudah dikonfirmasi tidak dapat dibatalkan sembarangan.';
  END IF;

  UPDATE public.reservations
  SET status = 'cancelled'::public.reservation_status,
      cancelled_at = timezone('utc', now()),
      cancellation_reason = COALESCE(NULLIF(trim(p_reason), ''), 'Dibatalkan.')
  WHERE id = v_res.id;

  UPDATE public.units
  SET status = 'available'::public.unit_status
  WHERE id = v_res.unit_id
    AND status = 'reserved'::public.unit_status;

  INSERT INTO public.notifications (user_id, type, title, message, reference_type, reference_id)
  VALUES (
    v_res.customer_id,
    'reservation_cancelled'::public.notification_type,
    'Reservasi Dibatalkan',
    'Reservasi ' || v_res.reservation_number || ' telah dibatalkan. Alasan: ' || COALESCE(NULLIF(trim(p_reason), ''), 'Dibatalkan.'),
    'reservation',
    v_res.id
  );

  INSERT INTO public.activity_logs (actor_id, actor_role, action, entity_type, entity_id, metadata)
  VALUES (
    v_actor_id,
    public.current_user_role(),
    'reservation.cancelled',
    'reservation',
    v_res.id,
    jsonb_build_object('reservation_number', v_res.reservation_number, 'reason', p_reason)
  );

  RETURN jsonb_build_object('reservation_id', v_res.id, 'status', 'cancelled');
END;
$$;
