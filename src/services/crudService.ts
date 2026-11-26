import { isSupabaseConfigured, supabase } from '@/lib/supabase/client';
import { DEMO_ACCOUNTS } from '@/services/authService';
import {
  DEMO_FACILITIES,
  DEMO_GALLERY,
  DEMO_HOUSE_TYPES,
  DEMO_PROJECTS,
} from '@/services/demoData';
import type {
  DbActivityLog,
  DbBanner,
  DbFacility,
  DbGallery,
  DbHouseType,
  DbPaymentAccount,
  DbProfile,
  DbProject,
  DbUnit,
  UserRole,
} from '@/types';

export type CrudTableName =
  | 'projects'
  | 'house_types'
  | 'units'
  | 'profiles'
  | 'payment_accounts'
  | 'banners'
  | 'galleries'
  | 'facilities'
  | 'activity_logs';

const SOFT_DELETE_TABLES: ReadonlySet<CrudTableName> = new Set([
  'projects',
  'house_types',
  'units',
  'profiles',
  'payment_accounts',
]);

const DEMO_STORAGE_PREFIX = 'perumahan_crud_v1_';

function nowIso(): string {
  return new Date().toISOString();
}

function createUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `demo-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function buildInitialDemoData(table: CrudTableName): Record<string, unknown>[] {
  const ts = '2026-02-01T08:00:00.000Z';

  switch (table) {
    case 'projects':
      return DEMO_PROJECTS.map<DbProject>((p) => ({
        id: p.id,
        slug: p.slug,
        name: p.name,
        tagline: p.tagline,
        location: p.location,
        city: p.city,
        address: p.address,
        description: p.description,
        total_units: p.totalUnits,
        starting_price: p.startingPrice,
        status: p.status,
        land_area_total: p.landAreaTotal,
        handover_estimate: p.handoverEstimate,
        cover_image_url: p.imageUrl,
        highlights: p.highlights,
        map_embed_url: p.mapEmbedUrl,
        map_external_url: p.mapExternalUrl,
        is_featured: true,
        deleted_at: null,
        created_at: ts,
        updated_at: ts,
      })) as unknown as Record<string, unknown>[];

    case 'house_types':
      return DEMO_HOUSE_TYPES.map<DbHouseType>((ht) => ({
        id: ht.id,
        project_id: ht.projectId,
        slug: ht.slug,
        name: ht.name,
        category: ht.category,
        price: ht.price,
        booking_fee: ht.bookingFee,
        land_area: ht.landArea,
        building_area: ht.buildingArea,
        bedrooms: ht.bedrooms,
        bathrooms: ht.bathrooms,
        floors: ht.floors,
        carport: ht.carport,
        description: ht.description,
        features: ht.features,
        specifications: ht.specifications,
        floor_plans: ht.floorPlans,
        cover_image_url: ht.imageUrl,
        floorplan_image_url: null,
        is_featured: Boolean(ht.featured),
        deleted_at: null,
        created_at: ts,
        updated_at: ts,
      })) as unknown as Record<string, unknown>[];

    case 'units': {
      const units: DbUnit[] = [];
      for (const ht of DEMO_HOUSE_TYPES) {
        for (const u of ht.sampleUnits) {
          units.push({
            id: u.id,
            project_id: ht.projectId,
            house_type_id: ht.id,
            unit_number: u.unitNumber,
            block: u.block,
            land_area: u.landArea,
            building_area: u.buildingArea,
            price: u.price,
            facing: u.facing,
            status: u.status,
            notes: null,
            deleted_at: null,
            created_at: ts,
            updated_at: ts,
          });
        }
      }
      return units as unknown as Record<string, unknown>[];
    }

    case 'profiles': {
      const baseProfiles: DbProfile[] = DEMO_ACCOUNTS.map((acc) => ({
        id: acc.id,
        email: acc.email,
        full_name: acc.fullName,
        phone: acc.phone,
        address: acc.address,
        identity_number: acc.role === 'customer' ? '3674011505920001' : null,
        avatar_url: null,
        role: acc.role,
        assigned_sales_id: acc.role === 'customer' ? 'demo-sales-01' : null,
        is_active: true,
        deleted_at: null,
        created_at: ts,
        updated_at: ts,
      }));
      baseProfiles.push(
        {
          id: 'demo-customer-02',
          email: 'nadia.kusuma@email.com',
          full_name: 'Nadia Kusuma',
          phone: '0812-5566-7788',
          address: 'Jl. Kemang Selatan No. 22, Jakarta Selatan',
          identity_number: '3174034208940004',
          avatar_url: null,
          role: 'customer',
          assigned_sales_id: 'demo-sales-01',
          is_active: true,
          deleted_at: null,
          created_at: ts,
          updated_at: ts,
        },
        {
          id: 'demo-customer-03',
          email: 'budi.santoso@email.com',
          full_name: 'Budi Santoso',
          phone: '0811-4455-6677',
          address: 'Jl. Pajajaran Indah No. 9, Bogor',
          identity_number: '3271021203860002',
          avatar_url: null,
          role: 'customer',
          assigned_sales_id: null,
          is_active: true,
          deleted_at: null,
          created_at: ts,
          updated_at: ts,
        },
      );
      return baseProfiles as unknown as Record<string, unknown>[];
    }

    case 'payment_accounts':
      return [
        {
          id: 'acc-bca-01',
          bank_name: 'Bank Central Asia (BCA)',
          account_number: '8810-4520-9911',
          account_holder: 'PT Empat Pagi Properti Nusantara',
          branch: 'KCU BSD City',
          instructions:
            'Cantumkan nomor reservasi Anda pada berita transfer untuk mempercepat verifikasi admin.',
          is_active: true,
          display_order: 1,
          deleted_at: null,
          created_at: ts,
          updated_at: ts,
        },
        {
          id: 'acc-mandiri-02',
          bank_name: 'Bank Mandiri',
          account_number: '127-00-9988441-2',
          account_holder: 'PT Empat Pagi Properti Nusantara',
          branch: 'KC Tangerang Selatan',
          instructions:
            'Unggah struk atau tangkapan layar transfer yang menampilkan nominal dan tanggal transaksi.',
          is_active: true,
          display_order: 2,
          deleted_at: null,
          created_at: ts,
          updated_at: ts,
        },
      ] satisfies DbPaymentAccount[] as unknown as Record<string, unknown>[];

    case 'banners':
      return [
        {
          id: 'banner-01',
          title: 'Temukan Hunian Impian Anda',
          subtitle:
            'Koleksi perumahan modern bernuansa alami dengan legalitas SHM terjamin dan reservasi digital transparan.',
          badge_text: 'Developer Hunian Tropis Modern',
          cta_label: 'Jelajahi Rumah',
          cta_url: '/katalog',
          image_url: '/images/project-emerald-hills.jpg',
          display_order: 1,
          is_active: true,
          starts_at: null,
          ends_at: null,
          created_at: ts,
          updated_at: ts,
        },
        {
          id: 'banner-02',
          title: 'Tahap Perdana Aurelia Park Living',
          subtitle:
            'Cluster Japandi-tropis 7 menit dari Stasiun LRT dengan harga perdana mulai Rp 985 Juta.',
          badge_text: 'Harga Perdana',
          cta_label: 'Lihat Proyek',
          cta_url: '/proyek/aurelia-park-living',
          image_url: '/images/project-aurelia-park.jpg',
          display_order: 2,
          is_active: true,
          starts_at: null,
          ends_at: null,
          created_at: ts,
          updated_at: ts,
        },
      ] satisfies DbBanner[] as unknown as Record<string, unknown>[];

    case 'galleries':
      return DEMO_GALLERY.map<DbGallery>((g, idx) => ({
        id: g.id,
        project_id:
          DEMO_PROJECTS.find((p) => p.name === g.projectName)?.id ?? null,
        title: g.title,
        category: g.category,
        image_url: g.imageUrl,
        is_featured: Boolean(g.featured),
        display_order: idx + 1,
        created_at: ts,
        updated_at: ts,
      })) as unknown as Record<string, unknown>[];

    case 'facilities':
      return DEMO_FACILITIES.map<DbFacility>((f, idx) => ({
        id: f.id,
        project_id: null,
        title: f.title,
        category: f.category,
        description: f.description,
        icon_name: f.iconName,
        image_url: f.imageUrl ?? null,
        display_order: idx + 1,
        is_active: true,
        created_at: ts,
        updated_at: ts,
      })) as unknown as Record<string, unknown>[];

    case 'activity_logs':
      return [
        {
          id: 'log-01',
          actor_id: 'demo-superadmin-01',
          actor_role: 'super_admin',
          action: 'system.initialized',
          entity_type: 'system',
          entity_id: null,
          metadata: { note: 'Inisialisasi katalog awal 4 AM PERUMAHAN' },
          created_at: ts,
        },
      ] satisfies DbActivityLog[] as unknown as Record<string, unknown>[];
  }
}

function readDemoTable<T>(table: CrudTableName): T[] {
  const key = `${DEMO_STORAGE_PREFIX}${table}`;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      const initial = buildInitialDemoData(table);
      localStorage.setItem(key, JSON.stringify(initial));
      return initial as T[];
    }
    return JSON.parse(raw) as T[];
  } catch {
    return buildInitialDemoData(table) as T[];
  }
}

function writeDemoTable<T>(table: CrudTableName, rows: T[]): void {
  const key = `${DEMO_STORAGE_PREFIX}${table}`;
  try {
    localStorage.setItem(key, JSON.stringify(rows));
  } catch {
    // Ignore storage quota issues
  }
}

export async function recordActivityLog(params: {
  actorId?: string | null;
  actorRole?: UserRole | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    await supabase.from('activity_logs').insert({
      actor_id: params.actorId ?? null,
      actor_role: params.actorRole ?? null,
      action: params.action,
      entity_type: params.entityType,
      entity_id: params.entityId ?? null,
      metadata: params.metadata ?? {},
    });
    return;
  }

  const logs = readDemoTable<DbActivityLog>('activity_logs');
  const next: DbActivityLog = {
    id: createUuid(),
    actor_id: params.actorId ?? null,
    actor_role: params.actorRole ?? null,
    action: params.action,
    entity_type: params.entityType,
    entity_id: params.entityId ?? null,
    metadata: params.metadata ?? {},
    created_at: nowIso(),
  };
  writeDemoTable('activity_logs', [next, ...logs].slice(0, 200));
}

export async function listRecords<T extends { id: string; deleted_at?: string | null }>(
  table: CrudTableName,
  options?: { orderBy?: string; ascending?: boolean },
): Promise<T[]> {
  const orderBy = options?.orderBy ?? 'created_at';
  const ascending = options?.ascending ?? false;
  const usesSoftDelete = SOFT_DELETE_TABLES.has(table);

  if (isSupabaseConfigured && supabase) {
    let query = supabase.from(table).select('*');
    if (usesSoftDelete) {
      query = query.is('deleted_at', null);
    }
    query = query.order(orderBy, { ascending });
    const { data, error } = await query;
    if (error) {
      throw new Error(error.message || `Gagal memuat data ${table}.`);
    }
    return (data ?? []) as T[];
  }

  await new Promise((resolve) => setTimeout(resolve, 180));
  const rows = readDemoTable<T>(table);
  return usesSoftDelete ? rows.filter((row) => !row.deleted_at) : rows;
}

export async function createRecord<T extends { id: string }>(
  table: CrudTableName,
  payload: Record<string, unknown>,
  actor?: { id: string; role: UserRole },
): Promise<T> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from(table).insert(payload).select('*').single();
    if (error || !data) {
      throw new Error(error?.message || `Gagal menambahkan data ke ${table}.`);
    }
    await recordActivityLog({
      actorId: actor?.id,
      actorRole: actor?.role,
      action: `${table}.created`,
      entityType: table,
      entityId: (data as T).id,
    });
    return data as T;
  }

  await new Promise((resolve) => setTimeout(resolve, 220));
  const rows = readDemoTable<T>(table);
  const ts = nowIso();
  const created = {
    ...payload,
    id: (payload.id as string) || createUuid(),
    ...(SOFT_DELETE_TABLES.has(table) ? { deleted_at: null } : {}),
    created_at: ts,
    updated_at: ts,
  } as unknown as T;

  writeDemoTable(table, [created, ...rows]);
  await recordActivityLog({
    actorId: actor?.id,
    actorRole: actor?.role,
    action: `${table}.created`,
    entityType: table,
    entityId: created.id,
  });
  return created;
}

export async function updateRecord<T extends { id: string }>(
  table: CrudTableName,
  id: string,
  payload: Record<string, unknown>,
  actor?: { id: string; role: UserRole },
): Promise<T> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from(table)
      .update({ ...payload, updated_at: nowIso() })
      .eq('id', id)
      .select('*')
      .single();
    if (error || !data) {
      throw new Error(error?.message || `Gagal memperbarui data ${table}.`);
    }
    await recordActivityLog({
      actorId: actor?.id,
      actorRole: actor?.role,
      action: `${table}.updated`,
      entityType: table,
      entityId: id,
    });
    return data as T;
  }

  await new Promise((resolve) => setTimeout(resolve, 220));
  const rows = readDemoTable<T>(table);
  const idx = rows.findIndex((r) => r.id === id);
  if (idx === -1) {
    throw new Error('Data yang ingin diperbarui tidak ditemukan.');
  }

  const updated = {
    ...rows[idx],
    ...payload,
    id,
    updated_at: nowIso(),
  } as T;
  rows[idx] = updated;
  writeDemoTable(table, rows);

  await recordActivityLog({
    actorId: actor?.id,
    actorRole: actor?.role,
    action: `${table}.updated`,
    entityType: table,
    entityId: id,
  });
  return updated;
}

export async function deleteRecord(
  table: CrudTableName,
  id: string,
  actor?: { id: string; role: UserRole },
): Promise<void> {
  const usesSoftDelete = SOFT_DELETE_TABLES.has(table);

  if (isSupabaseConfigured && supabase) {
    if (usesSoftDelete) {
      const { error } = await supabase
        .from(table)
        .update({ deleted_at: nowIso() })
        .eq('id', id);
      if (error) throw new Error(error.message || `Gagal menghapus (soft delete) data ${table}.`);
    } else {
      const { error } = await supabase.from(table).delete().eq('id', id);
      if (error) throw new Error(error.message || `Gagal menghapus data ${table}.`);
    }

    await recordActivityLog({
      actorId: actor?.id,
      actorRole: actor?.role,
      action: usesSoftDelete ? `${table}.soft_deleted` : `${table}.deleted`,
      entityType: table,
      entityId: id,
    });
    return;
  }

  await new Promise((resolve) => setTimeout(resolve, 220));
  const rows = readDemoTable<{ id: string; deleted_at?: string | null }>(table);

  if (usesSoftDelete) {
    const next = rows.map((row) => (row.id === id ? { ...row, deleted_at: nowIso() } : row));
    writeDemoTable(table, next);
  } else {
    const next = rows.filter((row) => row.id !== id);
    writeDemoTable(table, next);
  }

  await recordActivityLog({
    actorId: actor?.id,
    actorRole: actor?.role,
    action: usesSoftDelete ? `${table}.soft_deleted` : `${table}.deleted`,
    entityType: table,
    entityId: id,
  });
}
