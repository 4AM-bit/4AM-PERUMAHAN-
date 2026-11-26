import type { HouseTypeSummary } from '@/types';

export type CatalogSortOption = 'featured' | 'price_asc' | 'price_desc' | 'land_desc';

export interface CatalogFilterState {
  keyword: string;
  location: string;
  projectId: string;
  priceRange: string;
  minBedrooms: number;
  availability: string;
  sortBy: CatalogSortOption;
}

export function filterAndSortHouseTypes(
  houses: HouseTypeSummary[],
  filters: CatalogFilterState,
): HouseTypeSummary[] {
  const query = filters.keyword.trim().toLowerCase();

  const filtered = houses.filter((house) => {
    if (filters.location && filters.location !== 'Semua Lokasi' && house.location !== filters.location) {
      return false;
    }

    if (filters.projectId && filters.projectId !== 'all' && house.projectId !== filters.projectId) {
      return false;
    }

    if (filters.availability && filters.availability !== 'all' && house.availability !== filters.availability) {
      return false;
    }

    if (filters.minBedrooms > 0 && house.bedrooms < filters.minBedrooms) {
      return false;
    }

    if (filters.priceRange === 'under-1.2b' && house.price >= 1_200_000_000) {
      return false;
    }
    if (
      filters.priceRange === '1.2b-2b' &&
      (house.price < 1_200_000_000 || house.price > 2_000_000_000)
    ) {
      return false;
    }
    if (filters.priceRange === 'over-2b' && house.price <= 2_000_000_000) {
      return false;
    }

    if (query) {
      const searchable = [
        house.name,
        house.projectName,
        house.location,
        house.category,
        house.description,
      ]
        .join(' ')
        .toLowerCase();
      if (!searchable.includes(query)) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  switch (filters.sortBy) {
    case 'price_asc':
      sorted.sort((a, b) => a.price - b.price);
      break;
    case 'price_desc':
      sorted.sort((a, b) => b.price - a.price);
      break;
    case 'land_desc':
      sorted.sort((a, b) => b.landArea - a.landArea);
      break;
    case 'featured':
    default:
      sorted.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
      break;
  }

  return sorted;
}
