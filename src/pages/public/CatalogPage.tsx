import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowUpDown,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Home,
  MapPin,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { Button } from '@/components/ui/Button';
import { HouseTypeCard } from '@/features/house-types/HouseTypeCard';
import {
  filterAndSortHouseTypes,
  type CatalogSortOption,
} from '@/features/house-types/catalogUtils';
import {
  DEMO_HOUSE_TYPES,
  DEMO_LOCATIONS,
  DEMO_PRICE_RANGES,
  DEMO_PROJECTS,
} from '@/services/demoData';
import { cn } from '@/utils/cn';

const ITEMS_PER_PAGE = 4;

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [keyword, setKeyword] = useState(searchParams.get('q') ?? '');
  const [location, setLocation] = useState(searchParams.get('location') ?? DEMO_LOCATIONS[0]);
  const [projectId, setProjectId] = useState(searchParams.get('project') ?? 'all');
  const [priceRange, setPriceRange] = useState(searchParams.get('price') ?? 'all');
  const [minBedrooms, setMinBedrooms] = useState<number>(0);
  const [availability, setAvailability] = useState<string>('all');
  const [sortBy, setSortBy] = useState<CatalogSortOption>('featured');
  const [currentPage, setCurrentPage] = useState<number>(1);

  const filteredHouses = useMemo(() => {
    return filterAndSortHouseTypes(DEMO_HOUSE_TYPES, {
      keyword,
      location,
      projectId,
      priceRange,
      minBedrooms,
      availability,
      sortBy,
    });
  }, [keyword, location, projectId, priceRange, minBedrooms, availability, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredHouses.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedHouses = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredHouses.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredHouses, safePage]);

  const hasActiveFilters =
    keyword.trim() !== '' ||
    location !== DEMO_LOCATIONS[0] ||
    projectId !== 'all' ||
    priceRange !== 'all' ||
    minBedrooms > 0 ||
    availability !== 'all';

  const resetAllFilters = () => {
    setKeyword('');
    setLocation(DEMO_LOCATIONS[0]);
    setProjectId('all');
    setPriceRange('all');
    setMinBedrooms(0);
    setAvailability('all');
    setSortBy('featured');
    setCurrentPage(1);
    setSearchParams({});
  };

  const handleFilterChange = (updater: () => void) => {
    updater();
    setCurrentPage(1);
  };

  return (
    <div className="bg-warm-white">
      {/* Header Banner */}
      <section className="bg-forest text-warm-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <Breadcrumb
            light
            items={[{ label: 'Beranda', to: '/' }, { label: 'Katalog Rumah' }]}
          />
          <div className="mt-6 max-w-2xl space-y-3">
            <h1 className="font-heading text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Katalog Tipe Rumah
            </h1>
            <p className="text-sm leading-relaxed text-white/80 sm:text-base">
              Temukan dan bandingkan tipe hunian terbaik sesuai kebutuhan ruang, lokasi strategis, dan anggaran keluarga Anda.
            </p>
          </div>
        </div>
      </section>

      {/* Filters + Results */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Filter Panel */}
        <div className="rounded-2xl border border-forest/10 bg-surface p-5 shadow-card sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-sm font-bold text-forest">
              <SlidersHorizontal className="h-4 w-4 text-emerald" aria-hidden="true" />
              <span>Filter & Pencarian Hunian</span>
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald hover:text-forest cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Reset Semua Filter
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
            {/* Search Input */}
            <div className="relative lg:col-span-4">
              <label htmlFor="catalog-search" className="mb-1.5 block text-xs font-semibold text-muted">
                Kata Kunci
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <input
                  id="catalog-search"
                  type="text"
                  value={keyword}
                  onChange={(e) => handleFilterChange(() => setKeyword(e.target.value))}
                  placeholder="Nama tipe, cluster, atau kategori..."
                  className="h-11 w-full rounded-xl border border-forest/15 bg-warm-white/60 pr-3.5 pl-10 text-sm text-charcoal placeholder:text-muted/70 focus:border-forest focus:bg-surface focus:outline-none focus:ring-2 focus:ring-forest/15"
                />
              </div>
            </div>

            {/* Location Filter */}
            <div className="lg:col-span-3">
              <label htmlFor="catalog-location" className="mb-1.5 block text-xs font-semibold text-muted">
                Lokasi
              </label>
              <div className="relative">
                <MapPin
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <select
                  id="catalog-location"
                  value={location}
                  onChange={(e) => handleFilterChange(() => setLocation(e.target.value))}
                  className="h-11 w-full appearance-none rounded-xl border border-forest/15 bg-warm-white/60 pr-9 pl-10 text-sm text-charcoal focus:border-forest focus:bg-surface focus:outline-none focus:ring-2 focus:ring-forest/15"
                >
                  {DEMO_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
              </div>
            </div>

            {/* Price Filter */}
            <div className="lg:col-span-3">
              <label htmlFor="catalog-price" className="mb-1.5 block text-xs font-semibold text-muted">
                Rentang Harga
              </label>
              <div className="relative">
                <select
                  id="catalog-price"
                  value={priceRange}
                  onChange={(e) => handleFilterChange(() => setPriceRange(e.target.value))}
                  className="h-11 w-full appearance-none rounded-xl border border-forest/15 bg-warm-white/60 px-3.5 pr-9 text-sm text-charcoal focus:border-forest focus:bg-surface focus:outline-none focus:ring-2 focus:ring-forest/15"
                >
                  {DEMO_PRICE_RANGES.map((range) => (
                    <option key={range.value} value={range.value}>
                      {range.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
              </div>
            </div>

            {/* Project Filter */}
            <div className="lg:col-span-2">
              <label htmlFor="catalog-project" className="mb-1.5 block text-xs font-semibold text-muted">
                Proyek
              </label>
              <div className="relative">
                <select
                  id="catalog-project"
                  value={projectId}
                  onChange={(e) => handleFilterChange(() => setProjectId(e.target.value))}
                  className="h-11 w-full appearance-none rounded-xl border border-forest/15 bg-warm-white/60 px-3.5 pr-9 text-sm text-charcoal focus:border-forest focus:bg-surface focus:outline-none focus:ring-2 focus:ring-forest/15"
                >
                  <option value="all">Semua Proyek</option>
                  {DEMO_PROJECTS.map((proj) => (
                    <option key={proj.id} value={proj.id}>
                      {proj.name}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>

          {/* Secondary Quick Filters & Sort */}
          <div className="mt-5 flex flex-col gap-4 border-t border-forest/8 pt-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-muted mr-1">Kamar Tidur:</span>
              {[
                { label: 'Semua', value: 0 },
                { label: '3+ KT', value: 3 },
                { label: '4+ KT', value: 4 },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleFilterChange(() => setMinBedrooms(opt.value))}
                  className={cn(
                    'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer',
                    minBedrooms === opt.value
                      ? 'bg-forest text-white'
                      : 'bg-warm-white text-charcoal/80 hover:bg-warm-stone',
                  )}
                >
                  {opt.label}
                </button>
              ))}

              <span className="mx-1 hidden h-4 w-px bg-forest/12 sm:inline-block" aria-hidden="true" />

              <span className="text-xs font-medium text-muted mr-1">Status:</span>
              {[
                { label: 'Semua', value: 'all' },
                { label: 'Tersedia', value: 'available' },
                { label: 'Terbatas', value: 'reserved' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleFilterChange(() => setAvailability(opt.value))}
                  className={cn(
                    'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer',
                    availability === opt.value
                      ? 'bg-emerald text-white'
                      : 'bg-warm-white text-charcoal/80 hover:bg-warm-stone',
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2.5">
              <ArrowUpDown className="h-4 w-4 text-muted" aria-hidden="true" />
              <label htmlFor="catalog-sort" className="sr-only">
                Urutkan hasil
              </label>
              <select
                id="catalog-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as CatalogSortOption)}
                className="h-9 rounded-lg border border-forest/15 bg-warm-white/60 px-3 text-xs font-semibold text-forest focus:border-forest focus:outline-none"
              >
                <option value="featured">Urutkan: Rekomendasi</option>
                <option value="price_asc">Harga: Terendah ke Tertinggi</option>
                <option value="price_desc">Harga: Tertinggi ke Terendah</option>
                <option value="land_desc">Luas Tanah: Terbesar</option>
              </select>
            </div>
          </div>
        </div>

        {/* Result Summary */}
        <div className="mt-7 flex items-center justify-between text-xs text-muted">
          <p>
            Menampilkan{' '}
            <strong className="text-forest">
              {paginatedHouses.length} dari {filteredHouses.length}
            </strong>{' '}
            tipe rumah
          </p>
          <p>
            Halaman <strong className="text-forest">{safePage}</strong> dari {totalPages}
          </p>
        </div>

        {/* Results Grid */}
        {paginatedHouses.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-forest/20 bg-surface p-14 text-center">
            <Home className="mx-auto h-10 w-10 text-muted/60" aria-hidden="true" />
            <h2 className="mt-4 font-heading text-lg font-bold text-forest">
              Tidak ada tipe rumah yang sesuai
            </h2>
            <p className="mt-1.5 text-sm text-muted">
              Coba longgarkan filter harga, lokasi, atau kata kunci untuk melihat lebih banyak pilihan hunian.
            </p>
            <Button variant="outline" size="sm" onClick={resetAllFilters} className="mt-5">
              Reset Filter Katalog
            </Button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {paginatedHouses.map((house) => (
              <HouseTypeCard key={house.id} house={house} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <nav
            aria-label="Navigasi halaman katalog"
            className="mt-10 flex items-center justify-center gap-2"
          >
            <Button
              variant="outline"
              size="sm"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Sebelumnya
            </Button>

            {Array.from({ length: totalPages }).map((_, idx) => {
              const pageNum = idx + 1;
              return (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setCurrentPage(pageNum)}
                  aria-current={safePage === pageNum ? 'page' : undefined}
                  className={cn(
                    'flex h-9 w-9 items-center justify-center rounded-lg text-sm font-semibold transition-colors cursor-pointer',
                    safePage === pageNum
                      ? 'bg-forest text-white shadow-xs'
                      : 'border border-forest/15 bg-surface text-charcoal hover:bg-forest/5',
                  )}
                >
                  {pageNum}
                </button>
              );
            })}

            <Button
              variant="outline"
              size="sm"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            >
              Berikutnya
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </nav>
        )}
      </section>
    </div>
  );
}
