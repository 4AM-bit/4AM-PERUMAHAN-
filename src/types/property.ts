export type UserRole = 'customer' | 'sales' | 'admin' | 'super_admin';

export type ProjectStatus = 'launching' | 'selling' | 'limited' | 'sold_out';

export type UnitAvailability = 'available' | 'reserved' | 'sold' | 'inactive';

export interface ProjectSummary {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  location: string;
  city: string;
  address: string;
  description: string;
  totalUnits: number;
  availableUnits: number;
  startingPrice: number;
  status: ProjectStatus;
  imageUrl: string;
  galleryImages: string[];
  highlights: string[];
  facilities: string[];
  landAreaTotal: string;
  handoverEstimate: string;
  mapEmbedUrl: string;
  mapExternalUrl: string;
}

export interface BuildingSpec {
  label: string;
  value: string;
}

export interface FloorPlanRoom {
  name: string;
  size: string;
  x: number;
  y: number;
  width: number;
  height: number;
  tone?: 'living' | 'bedroom' | 'wet' | 'outdoor' | 'service';
}

export interface FloorPlanLevel {
  level: number;
  title: string;
  area: string;
  lotWidth: string;
  lotLength: string;
  rooms: FloorPlanRoom[];
}

export interface DemoUnitPreview {
  id: string;
  unitNumber: string;
  block: string;
  landArea: number;
  buildingArea: number;
  price: number;
  facing: string;
  status: UnitAvailability;
}

export interface HouseTypeSummary {
  id: string;
  slug: string;
  projectId: string;
  projectSlug: string;
  projectName: string;
  location: string;
  city: string;
  name: string;
  category: string;
  price: number;
  bookingFee: number;
  landArea: number;
  buildingArea: number;
  bedrooms: number;
  bathrooms: number;
  floors: number;
  carport: number;
  availability: UnitAvailability;
  availableCount: number;
  imageUrl: string;
  galleryImages: string[];
  description: string;
  features: string[];
  specifications: BuildingSpec[];
  floorPlans: FloorPlanLevel[];
  sampleUnits: DemoUnitPreview[];
  featured?: boolean;
}

export interface FacilityItem {
  id: string;
  title: string;
  category: string;
  description: string;
  iconName:
    | 'ShieldCheck'
    | 'Trees'
    | 'Waves'
    | 'Dumbbell'
    | 'Building2'
    | 'Sparkles';
  imageUrl?: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'Eksterior' | 'Interior' | 'Kawasan' | 'Fasilitas';
  projectName: string;
  imageUrl: string;
  featured?: boolean;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  projectName: string;
  houseType: string;
  quote: string;
  rating: number;
  initials: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface DeveloperAdvantage {
  id: string;
  metric: string;
  title: string;
  description: string;
  iconName: 'Award' | 'FileCheck2' | 'Clock' | 'Leaf';
}
