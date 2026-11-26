-- ============================================================================
-- 4 AM PERUMAHAN — Migration 0001: Core Schema, Enums, Constraints & Indexes
-- ============================================================================
-- Target: Supabase PostgreSQL 15+
-- Security & Data Integrity:
--   - UUID primary keys on all tables
--   - Explicit foreign keys & CHECK constraints
--   - Soft delete (`deleted_at`) on business-critical & transactional entities
--   - Automatic `updated_at` triggers
--   - Partial unique index on active unit reservations to prevent double booking
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. ENUM TYPES
-- ----------------------------------------------------------------------------
DO $$ BEGIN
  CREATE TYPE public.user_role AS ENUM ('customer', 'sales', 'admin', 'super_admin');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.project_status AS ENUM ('launching', 'selling', 'limited', 'sold_out');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.unit_status AS ENUM ('available', 'reserved', 'sold', 'inactive');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.reservation_status AS ENUM (
    'pending',
    'awaiting_verification',
    'confirmed',
    'rejected',
    'expired',
    'cancelled',
    'completed'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.payment_status AS ENUM (
    'unpaid',
    'pending_verification',
    'verified',
    'rejected'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.notification_type AS ENUM (
    'reservation_created',
    'reservation_expiring',
    'payment_submitted',
    'payment_verified',
    'payment_rejected',
    'reservation_cancelled',
    'unit_status_changed'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ----------------------------------------------------------------------------
-- 2. SHARED HELPER TRIGGER FOR `updated_at`
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = timezone('utc', now());
  RETURN NEW;
END;
$$;

-- Sequence for atomic reservation numbers (RSV-YYYYMMDD-0001)
CREATE SEQUENCE IF NOT EXISTS public.reservation_number_seq START 1;

-- ----------------------------------------------------------------------------
-- 3. TABLES
-- ----------------------------------------------------------------------------

-- 3.1 PROFILES (1:1 with auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  full_name text NOT NULL,
  phone text NOT NULL DEFAULT '',
  address text NOT NULL DEFAULT '',
  identity_number text,
  avatar_url text,
  role public.user_role NOT NULL DEFAULT 'customer',
  assigned_sales_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  is_active boolean NOT NULL DEFAULT true,
  deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_profiles_assigned_sales ON public.profiles(assigned_sales_id) WHERE deleted_at IS NULL;

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3.2 PROJECTS
CREATE TABLE IF NOT EXISTS public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  tagline text NOT NULL DEFAULT '',
  location text NOT NULL,
  city text NOT NULL,
  address text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  total_units integer NOT NULL DEFAULT 0 CHECK (total_units >= 0),
  starting_price bigint NOT NULL DEFAULT 0 CHECK (starting_price >= 0),
  status public.project_status NOT NULL DEFAULT 'selling',
  land_area_total text NOT NULL DEFAULT '',
  handover_estimate text NOT NULL DEFAULT '',
  cover_image_url text NOT NULL DEFAULT '',
  highlights jsonb NOT NULL DEFAULT '[]'::jsonb,
  map_embed_url text NOT NULL DEFAULT '',
  map_external_url text NOT NULL DEFAULT '',
  is_featured boolean NOT NULL DEFAULT false,
  deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_projects_status ON public.projects(status) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_projects_city ON public.projects(city) WHERE deleted_at IS NULL;

CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3.3 HOUSE TYPES
CREATE TABLE IF NOT EXISTS public.house_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE RESTRICT,
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  category text NOT NULL DEFAULT 'Signature Living',
  price bigint NOT NULL CHECK (price > 0),
  booking_fee bigint NOT NULL DEFAULT 10000000 CHECK (booking_fee > 0),
  land_area integer NOT NULL CHECK (land_area > 0),
  building_area integer NOT NULL CHECK (building_area > 0),
  bedrooms integer NOT NULL DEFAULT 2 CHECK (bedrooms >= 1),
  bathrooms integer NOT NULL DEFAULT 1 CHECK (bathrooms >= 1),
  floors integer NOT NULL DEFAULT 1 CHECK (floors >= 1),
  carport integer NOT NULL DEFAULT 1 CHECK (carport >= 0),
  description text NOT NULL DEFAULT '',
  features jsonb NOT NULL DEFAULT '[]'::jsonb,
  specifications jsonb NOT NULL DEFAULT '[]'::jsonb,
  floor_plans jsonb NOT NULL DEFAULT '[]'::jsonb,
  cover_image_url text NOT NULL DEFAULT '',
  floorplan_image_url text,
  is_featured boolean NOT NULL DEFAULT false,
  deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_house_types_project_id ON public.house_types(project_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_house_types_price ON public.house_types(price) WHERE deleted_at IS NULL;

CREATE TRIGGER trg_house_types_updated_at
  BEFORE UPDATE ON public.house_types
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3.4 UNITS
CREATE TABLE IF NOT EXISTS public.units (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE RESTRICT,
  house_type_id uuid NOT NULL REFERENCES public.house_types(id) ON DELETE RESTRICT,
  unit_number text NOT NULL,
  block text NOT NULL DEFAULT '',
  land_area integer NOT NULL CHECK (land_area > 0),
  building_area integer NOT NULL CHECK (building_area > 0),
  price bigint NOT NULL CHECK (price > 0),
  facing text NOT NULL DEFAULT 'Utara',
  status public.unit_status NOT NULL DEFAULT 'available',
  notes text,
  deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE UNIQUE INDEX IF NOT EXISTS ux_units_project_number_active
  ON public.units(project_id, unit_number)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_units_house_type_status
  ON public.units(house_type_id, status)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_units_project_status
  ON public.units(project_id, status)
  WHERE deleted_at IS NULL;

CREATE TRIGGER trg_units_updated_at
  BEFORE UPDATE ON public.units
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3.5 PAYMENT ACCOUNTS (Developer official bank accounts for manual transfers)
CREATE TABLE IF NOT EXISTS public.payment_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bank_name text NOT NULL,
  account_number text NOT NULL,
  account_holder text NOT NULL,
  branch text NOT NULL DEFAULT '',
  instructions text NOT NULL DEFAULT '',
  is_active boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 0,
  deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_payment_accounts_active
  ON public.payment_accounts(is_active, display_order)
  WHERE deleted_at IS NULL;

CREATE TRIGGER trg_payment_accounts_updated_at
  BEFORE UPDATE ON public.payment_accounts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3.6 RESERVATIONS
CREATE TABLE IF NOT EXISTS public.reservations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reservation_number text NOT NULL UNIQUE,
  customer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  assigned_sales_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE RESTRICT,
  house_type_id uuid NOT NULL REFERENCES public.house_types(id) ON DELETE RESTRICT,
  unit_id uuid NOT NULL REFERENCES public.units(id) ON DELETE RESTRICT,
  customer_full_name text NOT NULL,
  customer_email text NOT NULL,
  customer_phone text NOT NULL,
  customer_identity_number text NOT NULL,
  customer_address text NOT NULL DEFAULT '',
  unit_price bigint NOT NULL CHECK (unit_price > 0),
  booking_fee_amount bigint NOT NULL CHECK (booking_fee_amount > 0),
  status public.reservation_status NOT NULL DEFAULT 'pending',
  expires_at timestamptz NOT NULL,
  confirmed_at timestamptz,
  cancelled_at timestamptz,
  cancellation_reason text,
  notes text,
  deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- HARD ANTI-DOUBLE-BOOKING INVARIANT AT DATABASE INDEX LEVEL:
-- Only one active reservation can hold a given unit at any point in time.
CREATE UNIQUE INDEX IF NOT EXISTS ux_reservations_single_active_unit
  ON public.reservations(unit_id)
  WHERE status IN ('pending', 'awaiting_verification', 'confirmed', 'completed')
    AND deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_reservations_customer_id
  ON public.reservations(customer_id, created_at DESC)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_reservations_status_expires
  ON public.reservations(status, expires_at)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_reservations_assigned_sales
  ON public.reservations(assigned_sales_id)
  WHERE deleted_at IS NULL;

CREATE TRIGGER trg_reservations_updated_at
  BEFORE UPDATE ON public.reservations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3.7 PAYMENTS (Manual Bank Transfer + Admin Verification)
CREATE TABLE IF NOT EXISTS public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reservation_id uuid NOT NULL REFERENCES public.reservations(id) ON DELETE RESTRICT,
  customer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  payment_account_id uuid REFERENCES public.payment_accounts(id) ON DELETE SET NULL,
  amount bigint NOT NULL CHECK (amount > 0),
  payment_date timestamptz,
  sender_bank text,
  sender_name text,
  sender_account_number text,
  proof_storage_path text,
  status public.payment_status NOT NULL DEFAULT 'unpaid',
  verified_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  verified_at timestamptz,
  rejection_reason text,
  notes text,
  deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT chk_payments_rejection_reason
    CHECK (status <> 'rejected' OR (rejection_reason IS NOT NULL AND length(trim(rejection_reason)) > 0))
);

CREATE INDEX IF NOT EXISTS idx_payments_reservation_id
  ON public.payments(reservation_id)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_payments_customer_id
  ON public.payments(customer_id, created_at DESC)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_payments_status
  ON public.payments(status, created_at DESC)
  WHERE deleted_at IS NULL;

CREATE TRIGGER trg_payments_updated_at
  BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3.8 BANNERS
CREATE TABLE IF NOT EXISTS public.banners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  subtitle text NOT NULL DEFAULT '',
  badge_text text NOT NULL DEFAULT '',
  cta_label text NOT NULL DEFAULT 'Jelajahi Rumah',
  cta_url text NOT NULL DEFAULT '/katalog',
  image_url text NOT NULL,
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_banners_active_order ON public.banners(is_active, display_order);

CREATE TRIGGER trg_banners_updated_at
  BEFORE UPDATE ON public.banners
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3.9 GALLERIES
CREATE TABLE IF NOT EXISTS public.galleries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES public.projects(id) ON DELETE SET NULL,
  title text NOT NULL,
  category text NOT NULL CHECK (category IN ('Eksterior', 'Interior', 'Kawasan', 'Fasilitas')),
  image_url text NOT NULL,
  is_featured boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_galleries_project_category ON public.galleries(project_id, category);

CREATE TRIGGER trg_galleries_updated_at
  BEFORE UPDATE ON public.galleries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3.10 FACILITIES
CREATE TABLE IF NOT EXISTS public.facilities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES public.projects(id) ON DELETE SET NULL,
  title text NOT NULL,
  category text NOT NULL DEFAULT 'Lifestyle',
  description text NOT NULL DEFAULT '',
  icon_name text NOT NULL DEFAULT 'Sparkles',
  image_url text,
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_facilities_project_active ON public.facilities(project_id, is_active);

CREATE TRIGGER trg_facilities_updated_at
  BEFORE UPDATE ON public.facilities
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3.11 NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type public.notification_type NOT NULL,
  title text NOT NULL,
  message text NOT NULL,
  reference_type text,
  reference_id uuid,
  is_read boolean NOT NULL DEFAULT false,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_unread
  ON public.notifications(user_id, is_read, created_at DESC);

-- 3.12 ACTIVITY LOGS (Immutable Admin Audit Trail)
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  actor_role public.user_role,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id uuid,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON public.activity_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_logs_entity ON public.activity_logs(entity_type, entity_id);

-- 3.13 APP SETTINGS (Configurable reservation expiry & developer metadata)
CREATE TABLE IF NOT EXISTS public.app_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  description text NOT NULL DEFAULT '',
  updated_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TRIGGER trg_app_settings_updated_at
  BEFORE UPDATE ON public.app_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
