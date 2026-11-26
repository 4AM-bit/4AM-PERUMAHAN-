import type { ProjectStatus, UnitAvailability, UserRole } from './property';

export type ReservationStatus =
  | 'pending'
  | 'awaiting_verification'
  | 'confirmed'
  | 'rejected'
  | 'expired'
  | 'cancelled'
  | 'completed';

export type PaymentStatus =
  | 'unpaid'
  | 'pending_verification'
  | 'verified'
  | 'rejected';

export type NotificationType =
  | 'reservation_created'
  | 'reservation_expiring'
  | 'payment_submitted'
  | 'payment_verified'
  | 'payment_rejected'
  | 'reservation_cancelled'
  | 'unit_status_changed';

export type StorageBucketName =
  | 'project-images'
  | 'house-images'
  | 'house-floorplans'
  | 'gallery-images'
  | 'banners'
  | 'payment-proofs';

export interface DbProfile {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  address: string;
  identity_number: string | null;
  avatar_url: string | null;
  role: UserRole;
  assigned_sales_id: string | null;
  is_active: boolean;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface DbProject {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  location: string;
  city: string;
  address: string;
  description: string;
  total_units: number;
  starting_price: number;
  status: ProjectStatus;
  land_area_total: string;
  handover_estimate: string;
  cover_image_url: string;
  highlights: string[];
  map_embed_url: string;
  map_external_url: string;
  is_featured: boolean;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface DbHouseType {
  id: string;
  project_id: string;
  slug: string;
  name: string;
  category: string;
  price: number;
  booking_fee: number;
  land_area: number;
  building_area: number;
  bedrooms: number;
  bathrooms: number;
  floors: number;
  carport: number;
  description: string;
  features: string[];
  specifications: { label: string; value: string }[];
  floor_plans: unknown[];
  cover_image_url: string;
  floorplan_image_url: string | null;
  is_featured: boolean;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface DbUnit {
  id: string;
  project_id: string;
  house_type_id: string;
  unit_number: string;
  block: string;
  land_area: number;
  building_area: number;
  price: number;
  facing: string;
  status: UnitAvailability;
  notes: string | null;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface DbPaymentAccount {
  id: string;
  bank_name: string;
  account_number: string;
  account_holder: string;
  branch: string;
  instructions: string;
  is_active: boolean;
  display_order: number;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface DbReservation {
  id: string;
  reservation_number: string;
  customer_id: string;
  assigned_sales_id: string | null;
  project_id: string;
  house_type_id: string;
  unit_id: string;
  customer_full_name: string;
  customer_email: string;
  customer_phone: string;
  customer_identity_number: string;
  customer_address: string;
  unit_price: number;
  booking_fee_amount: number;
  status: ReservationStatus;
  expires_at: string;
  confirmed_at: string | null;
  cancelled_at: string | null;
  cancellation_reason: string | null;
  notes: string | null;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface DbPayment {
  id: string;
  reservation_id: string;
  customer_id: string;
  payment_account_id: string | null;
  amount: number;
  payment_date: string | null;
  sender_bank: string | null;
  sender_name: string | null;
  sender_account_number: string | null;
  proof_storage_path: string | null;
  status: PaymentStatus;
  verified_by: string | null;
  verified_at: string | null;
  rejection_reason: string | null;
  notes: string | null;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface DbBanner {
  id: string;
  title: string;
  subtitle: string;
  badge_text: string;
  cta_label: string;
  cta_url: string;
  image_url: string;
  display_order: number;
  is_active: boolean;
  starts_at: string | null;
  ends_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface DbGallery {
  id: string;
  project_id: string | null;
  title: string;
  category: 'Eksterior' | 'Interior' | 'Kawasan' | 'Fasilitas';
  image_url: string;
  is_featured: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface DbFacility {
  id: string;
  project_id: string | null;
  title: string;
  category: string;
  description: string;
  icon_name: string;
  image_url: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface DbNotification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  reference_type: string | null;
  reference_id: string | null;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
}

export interface DbActivityLog {
  id: string;
  actor_id: string | null;
  actor_role: UserRole | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface DbAppSetting {
  key: string;
  value: Record<string, unknown>;
  description: string;
  updated_by: string | null;
  updated_at: string;
}
