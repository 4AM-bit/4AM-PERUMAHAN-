import type {
  BuildingSpec,
  DeveloperAdvantage,
  FacilityItem,
  FaqItem,
  FloorPlanLevel,
  GalleryItem,
  HouseTypeSummary,
  ProjectSummary,
  TestimonialItem,
} from '@/types';

/**
 * Explicit flag indicating Phase 2 runs on local demo data until Supabase
 * is connected and migrated in Phase 3 & Phase 4.
 */
export const IS_DEMO_MODE = true;

export const DEVELOPER_CONTACT = {
  officeName: 'Kantor Pemasaran Pusat PERUMAHAN',
  address: 'Jl. Boulevard Hijau Raya No. 88, BSD City, Tangerang, Banten 15345',
  whatsappDisplay: '+62 812-3456-7890',
  whatsappNumber: '6281234567890',
  email: 'marketing@perumahan.id',
  supportEmail: 'layanan@perumahan.id',
  operatingHours: 'Senin – Minggu, 09.00 – 17.00 WIB',
  mapEmbedUrl:
    'https://www.google.com/maps?q=BSD+City+Tangerang+Banten&output=embed',
  mapExternalUrl:
    'https://www.google.com/maps/search/?api=1&query=BSD+City+Tangerang+Banten',
} as const;

export const DEMO_LOCATIONS = [
  'Semua Lokasi',
  'BSD City, Tangerang',
  'Sentul Selatan, Bogor',
  'Cibubur, Jakarta Timur',
] as const;

export const DEMO_PRICE_RANGES = [
  { label: 'Semua Rentang Harga', value: 'all' },
  { label: 'Di bawah Rp 1,2 M', value: 'under-1.2b' },
  { label: 'Rp 1,2 M – Rp 2 M', value: '1.2b-2b' },
  { label: 'Di atas Rp 2 M', value: 'over-2b' },
] as const;

export const DEMO_PROJECTS: ProjectSummary[] = [
  {
    id: 'proj-green-valley',
    slug: 'green-valley-residence',
    name: 'Green Valley Residence',
    tagline:
      'Kawasan hunian tropis modern dengan boulevard rindang dan akses tol 5 menit.',
    location: 'BSD City, Tangerang',
    city: 'Tangerang',
    address: 'Jl. Green Valley Boulevard Kav. 12, BSD City, Tangerang Selatan, Banten',
    description:
      'Dirancang untuk keluarga modern yang mendambakan ketenangan alam tanpa meninggalkan konektivitas urban. Dilengkapi ruang terbuka hijau seluas 40% dari total kawasan, infrastruktur bawah tanah, dan akses langsung menuju sekolah internasional serta pusat perbelanjaan.',
    totalUnits: 120,
    availableUnits: 28,
    startingPrice: 1_450_000_000,
    status: 'selling',
    imageUrl: '/images/project-green-valley.jpg',
    galleryImages: [
      '/images/project-green-valley.jpg',
      '/images/project-aurelia-park.jpg',
      '/images/project-emerald-hills.jpg',
    ],
    highlights: [
      '40% Ruang Terbuka Hijau',
      'Underground Utilities',
      'One Gate System 24 Jam',
    ],
    facilities: [
      'Private Clubhouse & Kolam Renang',
      'Central Botanical Park 1,5 Ha',
      'Jalur Jogging & Sepeda Teduh',
      'Keamanan 24 Jam & Akses Kartu',
      'Fiber Optik & Listrik Bawah Tanah',
      'Taman Bermain Anak Terpadu',
    ],
    landAreaTotal: '8,4 Hektar',
    handoverEstimate: 'Kuartal IV 2027',
    mapEmbedUrl:
      'https://www.google.com/maps?q=BSD+City+Tangerang+Selatan&output=embed',
    mapExternalUrl:
      'https://www.google.com/maps/search/?api=1&query=BSD+City+Tangerang+Selatan',
  },
  {
    id: 'proj-emerald-hills',
    slug: 'the-emerald-hills-estate',
    name: 'The Emerald Hills Estate',
    tagline:
      'Vila modern berkontur perbukitan dengan panorama lembah hijau yang menenangkan.',
    location: 'Sentul Selatan, Bogor',
    city: 'Bogor',
    address: 'Jl. Emerald Highland No. 1, Sentul Selatan, Kabupaten Bogor, Jawa Barat',
    description:
      'Hunian eksklusif di dataran tinggi dengan udara sejuk alami sepanjang hari, arsitektur modern kontemporer beraksen kayu jati dan batu alam, serta private resort clubhouse dengan panorama langsung ke perbukitan hijau.',
    totalUnits: 64,
    availableUnits: 9,
    startingPrice: 2_350_000_000,
    status: 'limited',
    imageUrl: '/images/project-emerald-hills.jpg',
    galleryImages: [
      '/images/project-emerald-hills.jpg',
      '/images/project-green-valley.jpg',
      '/images/project-aurelia-park.jpg',
    ],
    highlights: [
      'Panorama Perbukitan Alami',
      'Private Resort Clubhouse',
      'Smart Home Ready',
    ],
    facilities: [
      'Infinity Pool & Sunset Deck',
      'Wellness & Yoga Pavilion',
      'Private Hiking Trail Kawasan',
      'Keamanan Berlapis CCTV AI 24 Jam',
      'Lounge Eksklusif Penghuni',
      'Kesiapan Panel Surya & EV Charger',
    ],
    landAreaTotal: '6,2 Hektar',
    handoverEstimate: 'Kuartal II 2027',
    mapEmbedUrl:
      'https://www.google.com/maps?q=Sentul+City+Bogor+Jawa+Barat&output=embed',
    mapExternalUrl:
      'https://www.google.com/maps/search/?api=1&query=Sentul+City+Bogor+Jawa+Barat',
  },
  {
    id: 'proj-aurelia-park',
    slug: 'aurelia-park-living',
    name: 'Aurelia Park Living',
    tagline:
      'Cluster Japandi-tropis dengan taman refleksi dan jalur pedestrian ramah keluarga.',
    location: 'Cibubur, Jakarta Timur',
    city: 'Jakarta Timur',
    address: 'Jl. Alternatif Cibubur Km. 4,5, Harjamukti, Jakarta Timur',
    description:
      'Menggabungkan efisiensi tata ruang bergaya Japandi dengan pencahayaan dan sirkulasi udara tropis optimal. Berjarak 7 menit dari Stasiun LRT Harjamukti sehingga ideal untuk pasangan muda dan keluarga berkembang yang aktif.',
    totalUnits: 96,
    availableUnits: 42,
    startingPrice: 985_000_000,
    status: 'launching',
    imageUrl: '/images/project-aurelia-park.jpg',
    galleryImages: [
      '/images/project-aurelia-park.jpg',
      '/images/project-green-valley.jpg',
      '/images/project-emerald-hills.jpg',
    ],
    highlights: [
      'Taman Refleksi & Jogging Track',
      '7 Menit ke Stasiun LRT',
      'SHM & PBG Lengkap',
    ],
    facilities: [
      'Reflection Pond & Timber Deck',
      'Co-Working & Community Pavilion',
      'Pedestrian Loop Bebas Kendaraan',
      'Outdoor Fitness & Area Bermain Anak',
      'One Gate System & Smart Barrier',
      'Masjid & Ruang Serbaguna Cluster',
    ],
    landAreaTotal: '5,1 Hektar',
    handoverEstimate: 'Kuartal I 2028',
    mapEmbedUrl:
      'https://www.google.com/maps?q=Cibubur+Jakarta+Timur&output=embed',
    mapExternalUrl:
      'https://www.google.com/maps/search/?api=1&query=Cibubur+Jakarta+Timur',
  },
];

const STANDARD_SPECS: BuildingSpec[] = [
  { label: 'Pondasi', value: 'Tiang Pancang Mini Pile & Footplat Beton Bertulang' },
  { label: 'Struktur', value: 'Beton Bertulang Standar SNI Tahan Gempa' },
  { label: 'Dinding', value: 'Bata Ringan Plester Aci, Cat Eksterior Weather Shield' },
  { label: 'Lantai Utama', value: 'Homogeneous Tile 80x80 cm Matte Natural' },
  { label: 'Rangka & Penutup Atap', value: 'Baja Ringan Galvanis & Genteng Bitumen/Flat Modern' },
  { label: 'Plafon', value: 'Gypsum Board Rangka Hollow + Drop Ceiling Ruang Tamu' },
  { label: 'Kusen & Pintu', value: 'Aluminium Powder Coating Dark Bronze & Pintu Solid Wood' },
  { label: 'Sanitair', value: 'TOTO / Setara (Closet Duduk, Shower Mixer, Wastafel)' },
  { label: 'Listrik', value: '2.200 VA – 4.400 VA Underground Cable' },
  { label: 'Air Bersih', value: 'PDAM Kawasan + Instalasi Pompa Pendorong & Toren' },
];

const COMPACT_FLOOR_PLANS: FloorPlanLevel[] = [
  {
    level: 1,
    title: 'Lantai 1 — Area Sosial & Taman',
    area: '36 m²',
    lotWidth: '6 m',
    lotLength: '12 m',
    rooms: [
      { name: 'Carport', size: '3,0 × 5,0 m', x: 10, y: 10, width: 120, height: 95, tone: 'outdoor' },
      { name: 'Taman Depan', size: '3,0 × 3,5 m', x: 138, y: 10, width: 122, height: 95, tone: 'outdoor' },
      { name: 'Ruang Tamu & Keluarga', size: '3,5 × 5,2 m', x: 10, y: 113, width: 150, height: 112, tone: 'living' },
      { name: 'Dapur & Ruang Makan', size: '2,5 × 3,8 m', x: 168, y: 113, width: 92, height: 72, tone: 'service' },
      { name: 'K. Mandi', size: '1,5 × 2,0 m', x: 168, y: 193, width: 92, height: 32, tone: 'wet' },
      { name: 'Taman Belakang & Service', size: '6,0 × 2,2 m', x: 10, y: 233, width: 250, height: 57, tone: 'outdoor' },
    ],
  },
  {
    level: 2,
    title: 'Lantai 2 — Area Privat Keluarga',
    area: '32 m²',
    lotWidth: '6 m',
    lotLength: '12 m',
    rooms: [
      { name: 'Balkon Depan', size: '3,2 × 1,5 m', x: 10, y: 10, width: 140, height: 42, tone: 'outdoor' },
      { name: 'Kamar Tidur Utama', size: '3,5 × 4,0 m', x: 10, y: 60, width: 155, height: 105, tone: 'bedroom' },
      { name: 'K. Mandi Atas', size: '2,2 × 2,4 m', x: 173, y: 60, width: 87, height: 65, tone: 'wet' },
      { name: 'Area Tangga', size: '2,2 × 2,5 m', x: 173, y: 133, width: 87, height: 62, tone: 'service' },
      { name: 'Kamar Anak 1', size: '3,0 × 3,0 m', x: 10, y: 173, width: 120, height: 117, tone: 'bedroom' },
      { name: 'Kamar Anak 2', size: '3,0 × 3,0 m', x: 138, y: 203, width: 122, height: 87, tone: 'bedroom' },
    ],
  },
];

const SIGNATURE_FLOOR_PLANS: FloorPlanLevel[] = [
  {
    level: 1,
    title: 'Lantai 1 — Open Living & Guest Room',
    area: '58 m²',
    lotWidth: '7 m',
    lotLength: '15 m',
    rooms: [
      { name: 'Carport 2 Mobil', size: '4,8 × 5,2 m', x: 10, y: 10, width: 155, height: 88, tone: 'outdoor' },
      { name: 'Taman & Teras', size: '2,2 × 5,2 m', x: 173, y: 10, width: 87, height: 88, tone: 'outdoor' },
      { name: 'Living & Dining Open Plan', size: '4,2 × 6,4 m', x: 10, y: 106, width: 150, height: 126, tone: 'living' },
      { name: 'Kamar Tamu / Kerja', size: '2,8 × 3,2 m', x: 168, y: 106, width: 92, height: 68, tone: 'bedroom' },
      { name: 'Dapur & KM Tamu', size: '2,8 × 2,8 m', x: 168, y: 182, width: 92, height: 50, tone: 'wet' },
      { name: 'Inner Courtyard Garden', size: '7,0 × 3,0 m', x: 10, y: 240, width: 250, height: 50, tone: 'outdoor' },
    ],
  },
  {
    level: 2,
    title: 'Lantai 2 — Master Suite & Kids Wing',
    area: '54 m²',
    lotWidth: '7 m',
    lotLength: '15 m',
    rooms: [
      { name: 'Master Balcony', size: '4,0 × 1,6 m', x: 10, y: 10, width: 155, height: 40, tone: 'outdoor' },
      { name: 'Master Bedroom', size: '4,2 × 4,5 m', x: 10, y: 58, width: 160, height: 102, tone: 'bedroom' },
      { name: 'En-suite & WIC', size: '2,6 × 4,5 m', x: 178, y: 58, width: 82, height: 102, tone: 'wet' },
      { name: 'Kamar Tidur 2', size: '3,3 × 3,6 m', x: 10, y: 168, width: 122, height: 122, tone: 'bedroom' },
      { name: 'Kamar Tidur 3', size: '3,3 × 3,2 m', x: 140, y: 168, width: 120, height: 82, tone: 'bedroom' },
      { name: 'KM Sharing', size: '2,4 × 1,8 m', x: 140, y: 258, width: 120, height: 32, tone: 'wet' },
    ],
  },
];

const VILLA_FLOOR_PLANS: FloorPlanLevel[] = [
  {
    level: 1,
    title: 'Lantai 1 — Grand Living & Pool Deck',
    area: '130 m²',
    lotWidth: '11 m',
    lotLength: '20 m',
    rooms: [
      { name: 'Carport & Drop-off', size: '5,5 × 5,5 m', x: 10, y: 10, width: 130, height: 78, tone: 'outdoor' },
      { name: 'Zen Entrance Garden', size: '5,5 × 5,5 m', x: 148, y: 10, width: 112, height: 78, tone: 'outdoor' },
      { name: 'Double-Height Living', size: '6,0 × 6,5 m', x: 10, y: 96, width: 155, height: 115, tone: 'living' },
      { name: 'Guest Suite & Bath', size: '4,5 × 4,0 m', x: 173, y: 96, width: 87, height: 70, tone: 'bedroom' },
      { name: 'Dry & Wet Kitchen', size: '4,5 × 3,0 m', x: 173, y: 174, width: 87, height: 37, tone: 'service' },
      { name: 'Private Pool & Timber Deck', size: '11,0 × 4,2 m', x: 10, y: 219, width: 250, height: 71, tone: 'outdoor' },
    ],
  },
  {
    level: 2,
    title: 'Lantai 2 — Panoramic Master & Family Lounge',
    area: '115 m²',
    lotWidth: '11 m',
    lotLength: '20 m',
    rooms: [
      { name: 'Valley View Terrace', size: '7,0 × 2,0 m', x: 10, y: 10, width: 250, height: 42, tone: 'outdoor' },
      { name: 'Panoramic Master Suite', size: '5,5 × 5,0 m', x: 10, y: 60, width: 155, height: 105, tone: 'bedroom' },
      { name: 'Master Bath & Wardrobe', size: '4,5 × 4,2 m', x: 173, y: 60, width: 87, height: 105, tone: 'wet' },
      { name: 'Kamar Tidur 2 + Bath', size: '4,2 × 4,0 m', x: 10, y: 173, width: 120, height: 117, tone: 'bedroom' },
      { name: 'Kamar Tidur 3 + Lounge', size: '4,8 × 4,0 m', x: 138, y: 173, width: 122, height: 117, tone: 'bedroom' },
    ],
  },
];

export const DEMO_HOUSE_TYPES: HouseTypeSummary[] = [
  {
    id: 'type-arundina-72',
    slug: 'tipe-arundina-72',
    projectId: 'proj-aurelia-park',
    projectSlug: 'aurelia-park-living',
    projectName: 'Aurelia Park Living',
    location: 'Cibubur, Jakarta Timur',
    city: 'Jakarta Timur',
    name: 'Tipe Arundina 72',
    category: 'Compact Family',
    price: 985_000_000,
    bookingFee: 10_000_000,
    landArea: 72,
    buildingArea: 68,
    bedrooms: 3,
    bathrooms: 2,
    floors: 2,
    carport: 1,
    availability: 'available',
    availableCount: 16,
    imageUrl: '/images/project-aurelia-park.jpg',
    galleryImages: [
      '/images/project-aurelia-park.jpg',
      '/images/project-green-valley.jpg',
      '/images/project-emerald-hills.jpg',
    ],
    description:
      'Hunian 2 lantai berdesain Japandi-tropis dengan efisiensi ruang optimal, bukaan jendela tinggi untuk sirkulasi udara alami, serta taman belakang yang dapat dikembangkan.',
    features: [
      'Smart Door Lock di Pintu Utama',
      'Bukaan Kaca Tinggi Menghadap Taman',
      'Cross Ventilation di Setiap Kamar Tidur',
      'Taman Belakang Fleksibel untuk Ekspansi',
    ],
    specifications: STANDARD_SPECS,
    floorPlans: COMPACT_FLOOR_PLANS,
    sampleUnits: [
      { id: 'u-ar-01', unitNumber: 'A-01', block: 'Blok A', landArea: 72, buildingArea: 68, price: 985_000_000, facing: 'Utara', status: 'available' },
      { id: 'u-ar-02', unitNumber: 'A-02', block: 'Blok A', landArea: 72, buildingArea: 68, price: 985_000_000, facing: 'Utara', status: 'reserved' },
      { id: 'u-ar-05', unitNumber: 'A-05', block: 'Blok A', landArea: 78, buildingArea: 68, price: 1_035_000_000, facing: 'Timur (Hook)', status: 'available' },
      { id: 'u-ar-08', unitNumber: 'A-08', block: 'Blok A', landArea: 72, buildingArea: 68, price: 985_000_000, facing: 'Selatan', status: 'sold' },
    ],
    featured: true,
  },
  {
    id: 'type-kirana-90',
    slug: 'tipe-kirana-90',
    projectId: 'proj-aurelia-park',
    projectSlug: 'aurelia-park-living',
    projectName: 'Aurelia Park Living',
    location: 'Cibubur, Jakarta Timur',
    city: 'Jakarta Timur',
    name: 'Tipe Kirana 90',
    category: 'Modern Family',
    price: 1_190_000_000,
    bookingFee: 10_000_000,
    landArea: 90,
    buildingArea: 86,
    bedrooms: 3,
    bathrooms: 3,
    floors: 2,
    carport: 2,
    availability: 'available',
    availableCount: 14,
    imageUrl: '/images/project-aurelia-park.jpg',
    galleryImages: [
      '/images/project-aurelia-park.jpg',
      '/images/project-green-valley.jpg',
      '/images/project-emerald-hills.jpg',
    ],
    description:
      'Dirancang bagi keluarga muda yang membutuhkan carport 2 mobil, ruang keluarga open-plan yang menghadap langsung ke inner garden, serta kamar utama dengan kamar mandi dalam.',
    features: [
      'Carport 2 Mobil Lebar 5 Meter',
      'Ruang Keluarga Open-Plan Bebas Sekat',
      'Kamar Utama dengan Balkon Pribadi',
      'Instalasi Water Heater Siap Pakai',
    ],
    specifications: STANDARD_SPECS,
    floorPlans: COMPACT_FLOOR_PLANS,
    sampleUnits: [
      { id: 'u-kr-01', unitNumber: 'B-01', block: 'Blok B', landArea: 90, buildingArea: 86, price: 1_190_000_000, facing: 'Timur', status: 'available' },
      { id: 'u-kr-02', unitNumber: 'B-02', block: 'Blok B', landArea: 90, buildingArea: 86, price: 1_190_000_000, facing: 'Timur', status: 'available' },
      { id: 'u-kr-04', unitNumber: 'B-04', block: 'Blok B', landArea: 90, buildingArea: 86, price: 1_190_000_000, facing: 'Barat', status: 'reserved' },
    ],
  },
  {
    id: 'type-cempaka-105',
    slug: 'tipe-cempaka-105',
    projectId: 'proj-green-valley',
    projectSlug: 'green-valley-residence',
    projectName: 'Green Valley Residence',
    location: 'BSD City, Tangerang',
    city: 'Tangerang',
    name: 'Tipe Cempaka 105',
    category: 'Signature Living',
    price: 1_450_000_000,
    bookingFee: 15_000_000,
    landArea: 105,
    buildingArea: 112,
    bedrooms: 3,
    bathrooms: 3,
    floors: 2,
    carport: 2,
    availability: 'available',
    availableCount: 11,
    imageUrl: '/images/project-green-valley.jpg',
    galleryImages: [
      '/images/project-green-valley.jpg',
      '/images/project-aurelia-park.jpg',
      '/images/project-emerald-hills.jpg',
    ],
    description:
      'Tipe terfavorit di Green Valley Residence dengan fasad kayu jati tropis, tata ruang lega yang menyatu dengan inner courtyard garden, serta ruang kerja/kamar tamu di lantai 1.',
    features: [
      'Fasad Kisi Kayu Tropis Anti Cuaca',
      'Inner Courtyard Garden untuk Pencahayaan Alami',
      'Kamar Tamu / Ruang Kerja di Lantai 1',
      'Walk-in Closet di Master Bedroom',
    ],
    specifications: STANDARD_SPECS,
    floorPlans: SIGNATURE_FLOOR_PLANS,
    sampleUnits: [
      { id: 'u-cm-03', unitNumber: 'C-03', block: 'Blok C', landArea: 105, buildingArea: 112, price: 1_450_000_000, facing: 'Utara', status: 'available' },
      { id: 'u-cm-05', unitNumber: 'C-05', block: 'Blok C', landArea: 105, buildingArea: 112, price: 1_450_000_000, facing: 'Utara', status: 'available' },
      { id: 'u-cm-07', unitNumber: 'C-07', block: 'Blok C', landArea: 115, buildingArea: 112, price: 1_540_000_000, facing: 'Timur (Hook)', status: 'reserved' },
      { id: 'u-cm-10', unitNumber: 'C-10', block: 'Blok C', landArea: 105, buildingArea: 112, price: 1_450_000_000, facing: 'Selatan', status: 'sold' },
    ],
    featured: true,
  },
  {
    id: 'type-mahoni-144',
    slug: 'tipe-mahoni-144',
    projectId: 'proj-green-valley',
    projectSlug: 'green-valley-residence',
    projectName: 'Green Valley Residence',
    location: 'BSD City, Tangerang',
    city: 'Tangerang',
    name: 'Tipe Mahoni 144',
    category: 'Executive Residence',
    price: 1_980_000_000,
    bookingFee: 20_000_000,
    landArea: 144,
    buildingArea: 162,
    bedrooms: 4,
    bathrooms: 3,
    floors: 2,
    carport: 2,
    availability: 'available',
    availableCount: 5,
    imageUrl: '/images/project-green-valley.jpg',
    galleryImages: [
      '/images/project-green-valley.jpg',
      '/images/project-emerald-hills.jpg',
      '/images/project-aurelia-park.jpg',
    ],
    description:
      'Hunian eksekutif berlokasi di boulevard utama kawasan dengan 4 kamar tidur lega, dapur bersih & dapur kotor terpisah, serta akses langsung ke jalur pedestrian taman pusat.',
    features: [
      'Posisi Strategis Boulevard Utama',
      'Dapur Bersih & Dapur Kotor Terpisah',
      'Area Service & Kamar ART Terintegrasi',
      'Smart Home Lighting & CCTV Depan',
    ],
    specifications: STANDARD_SPECS,
    floorPlans: SIGNATURE_FLOOR_PLANS,
    sampleUnits: [
      { id: 'u-mh-01', unitNumber: 'D-01', block: 'Blok D', landArea: 144, buildingArea: 162, price: 1_980_000_000, facing: 'Timur', status: 'available' },
      { id: 'u-mh-02', unitNumber: 'D-02', block: 'Blok D', landArea: 144, buildingArea: 162, price: 1_980_000_000, facing: 'Timur', status: 'reserved' },
      { id: 'u-mh-06', unitNumber: 'D-06', block: 'Blok D', landArea: 160, buildingArea: 162, price: 2_120_000_000, facing: 'Utara (Hook)', status: 'available' },
    ],
    featured: true,
  },
  {
    id: 'type-savana-160',
    slug: 'tipe-savana-160',
    projectId: 'proj-emerald-hills',
    projectSlug: 'the-emerald-hills-estate',
    projectName: 'The Emerald Hills Estate',
    location: 'Sentul Selatan, Bogor',
    city: 'Bogor',
    name: 'Tipe Savana 160',
    category: 'Hillside Living',
    price: 2_350_000_000,
    bookingFee: 25_000_000,
    landArea: 160,
    buildingArea: 185,
    bedrooms: 4,
    bathrooms: 4,
    floors: 2,
    carport: 2,
    availability: 'available',
    availableCount: 6,
    imageUrl: '/images/project-emerald-hills.jpg',
    galleryImages: [
      '/images/project-emerald-hills.jpg',
      '/images/project-green-valley.jpg',
      '/images/project-aurelia-park.jpg',
    ],
    description:
      'Hunian perbukitan dengan teras pandang menghadap lembah hijau Sentul. Memadukan dinding batu alam lokal, langit-langit tinggi 3,6 meter, dan pencahayaan alami maksimal.',
    features: [
      'Ceiling 3,6 Meter di Ruang Keluarga',
      'Balkon Pandang Lembah di Lantai 2',
      'Material Batu Alam & Kayu Jati Asli',
      'Kesiapan EV Wallbox Charger di Carport',
    ],
    specifications: STANDARD_SPECS,
    floorPlans: VILLA_FLOOR_PLANS,
    sampleUnits: [
      { id: 'u-sv-02', unitNumber: 'H-02', block: 'Hillside', landArea: 160, buildingArea: 185, price: 2_350_000_000, facing: 'Utara (Valley View)', status: 'available' },
      { id: 'u-sv-04', unitNumber: 'H-04', block: 'Hillside', landArea: 160, buildingArea: 185, price: 2_350_000_000, facing: 'Utara (Valley View)', status: 'available' },
      { id: 'u-sv-05', unitNumber: 'H-05', block: 'Hillside', landArea: 160, buildingArea: 185, price: 2_350_000_000, facing: 'Timur', status: 'sold' },
    ],
  },
  {
    id: 'type-emerald-220',
    slug: 'tipe-emerald-220',
    projectId: 'proj-emerald-hills',
    projectSlug: 'the-emerald-hills-estate',
    projectName: 'The Emerald Hills Estate',
    location: 'Sentul Selatan, Bogor',
    city: 'Bogor',
    name: 'Tipe Emerald Villa 220',
    category: 'Luxury Estate',
    price: 2_850_000_000,
    bookingFee: 25_000_000,
    landArea: 220,
    buildingArea: 245,
    bedrooms: 4,
    bathrooms: 4,
    floors: 2,
    carport: 2,
    availability: 'reserved',
    availableCount: 3,
    imageUrl: '/images/project-emerald-hills.jpg',
    galleryImages: [
      '/images/project-emerald-hills.jpg',
      '/images/project-aurelia-park.jpg',
      '/images/project-green-valley.jpg',
    ],
    description:
      'Mahakarya vila modern 2 lantai di kontur tertinggi The Emerald Hills Estate dengan opsi private plunge pool, double-height living room, dan privasi penuh.',
    features: [
      'Private Pool & Dek Kayu Ulin',
      'Double-Height Living Room 6,5 Meter',
      'Master Suite dengan Panoramic Terrace',
      'Solar Panel Ready & Smart Home Full Suite',
    ],
    specifications: STANDARD_SPECS,
    floorPlans: VILLA_FLOOR_PLANS,
    sampleUnits: [
      { id: 'u-em-01', unitNumber: 'V-01', block: 'Hilltop', landArea: 220, buildingArea: 245, price: 2_850_000_000, facing: 'Utara (Panoramic)', status: 'sold' },
      { id: 'u-em-02', unitNumber: 'V-02', block: 'Hilltop', landArea: 220, buildingArea: 245, price: 2_850_000_000, facing: 'Utara (Panoramic)', status: 'reserved' },
      { id: 'u-em-03', unitNumber: 'V-03', block: 'Hilltop', landArea: 235, buildingArea: 245, price: 2_980_000_000, facing: 'Timur (Panoramic)', status: 'available' },
    ],
    featured: true,
  },
];

export const DEMO_ADVANTAGES: DeveloperAdvantage[] = [
  {
    id: 'adv-1',
    metric: '15+ Tahun',
    title: 'Rekam Jejak Developer Terpercaya',
    description:
      'Berpengalaman mengembangkan kawasan hunian terpadu dengan serah terima tepat waktu dan nilai investasi yang terus bertumbuh.',
    iconName: 'Award',
  },
  {
    id: 'adv-2',
    metric: '100% Legal',
    title: 'Legalitas SHM & PBG Terjamin',
    description:
      'Setiap unit dipasarkan dengan dokumen sertifikat pecah per kavling yang transparan dan siap diverifikasi sebelum akad.',
    iconName: 'FileCheck2',
  },
  {
    id: 'adv-3',
    metric: 'Real-Time',
    title: 'Reservasi Unit Transparan & Aman',
    description:
      'Sistem penguncian unit otomatis mencegah pemesanan ganda. Pantau status reservasi hingga verifikasi pembayaran langsung dari dashboard.',
    iconName: 'Clock',
  },
  {
    id: 'adv-4',
    metric: '40% Hijau',
    title: 'Arsitektur Berkelanjutan & Alami',
    description:
      'Desain ventilasi silang, pencahayaan alami optimal, dan tata lanskap hijau untuk kenyamanan jangka panjang seluruh keluarga.',
    iconName: 'Leaf',
  },
];

export const DEMO_FACILITIES: FacilityItem[] = [
  {
    id: 'fac-1',
    title: 'Private Resort Clubhouse',
    category: 'Lifestyle',
    description:
      'Kolam renang semi-olympic, lounge keluarga, serta ruang pertemuan eksklusif khusus penghuni kawasan.',
    iconName: 'Waves',
    imageUrl: '/images/project-emerald-hills.jpg',
  },
  {
    id: 'fac-2',
    title: 'Keamanan 24 Jam & One Gate',
    category: 'Keamanan',
    description:
      'Akses kartu penghuni, CCTV 24 jam di setiap sudut boulevard, serta patroli keamanan profesional.',
    iconName: 'ShieldCheck',
  },
  {
    id: 'fac-3',
    title: 'Central Botanical Park',
    category: 'Ruang Hijau',
    description:
      'Taman tematik dengan pepohonan peneduh dewasa, amphitheater keluarga, dan jalur jogging 1,8 km.',
    iconName: 'Trees',
  },
  {
    id: 'fac-4',
    title: 'Wellness & Fitness Pavilion',
    category: 'Kesehatan',
    description:
      'Studio kebugaran dengan peralatan modern, dek yoga menghadap taman, dan area bermain anak yang aman.',
    iconName: 'Dumbbell',
  },
  {
    id: 'fac-5',
    title: 'Infrastruktur Bawah Tanah',
    category: 'Infrastruktur',
    description:
      'Jaringan listrik, fiber optik berkecepatan tinggi, dan sistem drainase tertutup demi estetika kawasan yang rapi.',
    iconName: 'Building2',
  },
  {
    id: 'fac-6',
    title: 'Smart Home Ready',
    category: 'Teknologi',
    description:
      'Smart door lock, kesiapan instalasi panel surya, dan kontrol pencahayaan terintegrasi di setiap unit.',
    iconName: 'Sparkles',
  },
];

export const DEMO_GALLERY: GalleryItem[] = [
  {
    id: 'gal-1',
    title: 'Boulevard Hijau & Hunian Tropis Minimalis',
    category: 'Eksterior',
    projectName: 'Green Valley Residence',
    imageUrl: '/images/project-green-valley.jpg',
    featured: true,
  },
  {
    id: 'gal-2',
    title: 'Vila Perbukitan & Kolam Renang Privat',
    category: 'Fasilitas',
    projectName: 'The Emerald Hills Estate',
    imageUrl: '/images/project-emerald-hills.jpg',
  },
  {
    id: 'gal-3',
    title: 'Taman Refleksi & Jalur Pedestrian',
    category: 'Kawasan',
    projectName: 'Aurelia Park Living',
    imageUrl: '/images/project-aurelia-park.jpg',
  },
  {
    id: 'gal-4',
    title: 'Fasad Kayu Jati & Kisi Tropis Modern',
    category: 'Eksterior',
    projectName: 'Green Valley Residence',
    imageUrl: '/images/project-green-valley.jpg',
  },
  {
    id: 'gal-5',
    title: 'Balkon Kaca Menghadap Lembah Hijau',
    category: 'Interior',
    projectName: 'The Emerald Hills Estate',
    imageUrl: '/images/project-emerald-hills.jpg',
  },
  {
    id: 'gal-6',
    title: 'Dek Kayu & Lanskap Cluster Keluarga',
    category: 'Kawasan',
    projectName: 'Aurelia Park Living',
    imageUrl: '/images/project-aurelia-park.jpg',
  },
];

export const DEMO_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'test-1',
    name: 'dr. Hendra Wijaya & Ibu Ratna',
    role: 'Pemilik Unit Blok B-12',
    projectName: 'Green Valley Residence',
    houseType: 'Tipe Cempaka 105',
    quote:
      'Proses reservasi unit hingga verifikasi pembayaran sangat jelas dan terstruktur. Kami bisa memantau progres setiap tahap secara langsung, dan kualitas bangunan saat serah terima melampaui ekspektasi.',
    rating: 5,
    initials: 'HW',
  },
  {
    id: 'test-2',
    name: 'Nadia Kusuma',
    role: 'Pemilik Unit Blok A-05',
    projectName: 'Aurelia Park Living',
    houseType: 'Tipe Arundina 72',
    quote:
      'Lingkungan cluster sangat tenang, taman hijaunya terawat, dan pencahayaan alami di dalam rumah membuat ruang keluarga terasa jauh lebih lega. Tim sales juga sangat informatif tanpa memaksa.',
    rating: 5,
    initials: 'NK',
  },
  {
    id: 'test-3',
    name: 'Budi Santoso, MBA',
    role: 'Pemilik Unit Hilltop-03',
    projectName: 'The Emerald Hills Estate',
    houseType: 'Tipe Emerald Villa 220',
    quote:
      'Sebagai pembeli properti kedua, transparansi legalitas dan sistem booking yang mengunci unit secara otomatis memberikan rasa aman penuh. Ini standar baru developer properti modern di Indonesia.',
    rating: 5,
    initials: 'BS',
  },
];

export const DEMO_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'Bagaimana alur reservasi unit rumah melalui platform PERUMAHAN?',
    answer:
      'Anda cukup memilih proyek dan tipe rumah yang diminati, memilih nomor unit yang berstatus tersedia, mengisi data identitas, lalu menyelesaikan pembayaran booking fee melalui transfer bank resmi developer dan mengunggah bukti transfer pada dashboard pelanggan Anda.',
  },
  {
    id: 'faq-2',
    question: 'Apakah unit yang sudah saya pilih aman dari pemesanan ganda?',
    answer:
      'Ya. Saat formulir reservasi berhasil dikirimkan, sistem secara otomatis mengunci unit tersebut sementara selama masa berlaku pembayaran sehingga pelanggan lain tidak dapat memesan unit yang sama secara bersamaan.',
  },
  {
    id: 'faq-3',
    question: 'Berapa lama proses verifikasi bukti transfer oleh tim administrasi?',
    answer:
      'Tim administrasi kami memverifikasi bukti transfer manual setiap hari kerja dalam waktu maksimal 1x24 jam. Anda akan menerima notifikasi otomatis di dashboard segera setelah pembayaran disetujui atau jika diperlukan kelengkapan tambahan.',
  },
  {
    id: 'faq-4',
    question: 'Apakah seluruh proyek sudah memiliki sertifikat SHM dan PBG?',
    answer:
      'Seluruh proyek yang dipasarkan oleh PERUMAHAN telah mengantongi legalitas induk, persetujuan bangunan gedung (PBG), serta proses pemecahan SHM per kavling yang dapat diverifikasi saat kunjungan kantor pemasaran.',
  },
  {
    id: 'faq-5',
    question: 'Bisakah saya menjadwalkan kunjungan lokasi (site visit) sebelum reservasi?',
    answer:
      'Tentu saja. Anda dapat menghubungi konsultan properti kami melalui halaman Kontak atau tombol WhatsApp untuk menjadwalkan tur privat ke rumah contoh setiap hari pukul 09.00–17.00 WIB.',
  },
];

// Query helpers (clean separation of data lookup from UI pages)
export function getProjectBySlug(slug: string): ProjectSummary | undefined {
  return DEMO_PROJECTS.find((project) => project.slug === slug);
}

export function getHouseTypeBySlug(slug: string): HouseTypeSummary | undefined {
  return DEMO_HOUSE_TYPES.find((house) => house.slug === slug);
}

export function getHouseTypesByProjectId(projectId: string): HouseTypeSummary[] {
  return DEMO_HOUSE_TYPES.filter((house) => house.projectId === projectId);
}
