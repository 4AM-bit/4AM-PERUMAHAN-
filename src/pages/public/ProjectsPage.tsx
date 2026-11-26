import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, ChevronDown, MapPin, Search, X } from 'lucide-react';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { Button } from '@/components/ui/Button';
import { buttonVariants } from '@/components/ui/buttonVariants';
import { ProjectCard } from '@/features/projects/ProjectCard';
import { DEMO_LOCATIONS, DEMO_PROJECTS } from '@/services/demoData';
import type { ProjectStatus } from '@/types';
import { cn } from '@/utils/cn';

const STATUS_FILTERS: { label: string; value: 'all' | ProjectStatus }[] = [
  { label: 'Semua Status', value: 'all' },
  { label: 'Dipasarkan', value: 'selling' },
  { label: 'Tahap Perdana', value: 'launching' },
  { label: 'Unit Terbatas', value: 'limited' },
];

export function ProjectsPage() {
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState<string>(DEMO_LOCATIONS[0]);
  const [status, setStatus] = useState<'all' | ProjectStatus>('all');

  const totalUnits = useMemo(
    () => DEMO_PROJECTS.reduce((acc, project) => acc + project.totalUnits, 0),
    [],
  );
  const totalAvailable = useMemo(
    () => DEMO_PROJECTS.reduce((acc, project) => acc + project.availableUnits, 0),
    [],
  );

  const filteredProjects = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return DEMO_PROJECTS.filter((project) => {
      if (location !== 'Semua Lokasi' && project.location !== location) return false;
      if (status !== 'all' && project.status !== status) return false;
      if (q) {
        const text = `${project.name} ${project.location} ${project.description} ${project.tagline}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [keyword, location, status]);

  const hasFilters = keyword.trim() !== '' || location !== 'Semua Lokasi' || status !== 'all';

  const resetFilters = () => {
    setKeyword('');
    setLocation(DEMO_LOCATIONS[0]);
    setStatus('all');
  };

  return (
    <div className="bg-warm-white">
      {/* Page Header */}
      <section className="bg-forest text-warm-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <Breadcrumb
            light
            items={[{ label: 'Beranda', to: '/' }, { label: 'Proyek Perumahan' }]}
          />
          <div className="mt-6 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-3">
              <h1 className="font-heading text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
                Daftar Proyek Perumahan
              </h1>
              <p className="text-sm leading-relaxed text-white/80 sm:text-base">
                Jelajahi kawasan hunian yang dikembangkan PERUMAHAN di berbagai koridor pertumbuhan strategis dengan fasilitas lengkap dan sertifikat SHM terjamin.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 rounded-2xl border border-white/12 bg-white/5 p-5 sm:gap-6">
              <div>
                <p className="font-heading text-2xl font-bold text-gold">{DEMO_PROJECTS.length}</p>
                <p className="text-xs text-white/70">Kawasan Aktif</p>
              </div>
              <div>
                <p className="font-heading text-2xl font-bold text-white">{totalUnits}</p>
                <p className="text-xs text-white/70">Total Unit</p>
              </div>
              <div>
                <p className="font-heading text-2xl font-bold text-white">{totalAvailable}</p>
                <p className="text-xs text-white/70">Unit Tersedia</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-forest/10 bg-surface p-5 shadow-card">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-center">
            {/* Search */}
            <div className="relative md:col-span-5">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Cari nama proyek atau lokasi..."
                aria-label="Cari proyek perumahan"
                className="h-11 w-full rounded-xl border border-forest/15 bg-warm-white/60 pr-3.5 pl-10 text-sm text-charcoal placeholder:text-muted/70 focus:border-forest focus:bg-surface focus:outline-none focus:ring-2 focus:ring-forest/15"
              />
            </div>

            {/* Location Select */}
            <div className="relative md:col-span-4">
              <MapPin
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                aria-label="Filter lokasi proyek"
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

            {/* Result Counter & Reset */}
            <div className="flex items-center justify-between gap-2 md:col-span-3 md:justify-end">
              <span className="text-xs font-medium text-muted">
                Menampilkan <strong className="text-forest">{filteredProjects.length}</strong> proyek
              </span>
              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-emerald hover:bg-forest/5 hover:text-forest cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Status Filter Pills */}
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-forest/8 pt-4">
            {STATUS_FILTERS.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setStatus(item.value)}
                className={cn(
                  'rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer',
                  status === item.value
                    ? 'bg-forest text-white shadow-xs'
                    : 'bg-warm-white text-charcoal/80 hover:bg-warm-stone',
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Projects Grid */}
        {filteredProjects.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-forest/20 bg-surface p-14 text-center">
            <Building2 className="mx-auto h-10 w-10 text-muted/60" aria-hidden="true" />
            <h2 className="mt-4 font-heading text-lg font-bold text-forest">
              Proyek tidak ditemukan
            </h2>
            <p className="mt-1.5 text-sm text-muted">
              Tidak ada proyek perumahan yang cocok dengan kriteria filter Anda saat ini.
            </p>
            <Button variant="outline" size="sm" onClick={resetFilters} className="mt-5">
              Tampilkan Semua Proyek
            </Button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}

        {/* Bottom Consultation Strip */}
        <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-3xl border border-forest/10 bg-surface p-8 shadow-card sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <h2 className="font-heading text-xl font-bold text-forest">
              Ingin membandingkan tipe rumah lintas proyek?
            </h2>
            <p className="text-sm text-muted">
              Buka Katalog Rumah untuk memfilter berdasarkan harga, luas tanah, jumlah kamar, dan status ketersediaan.
            </p>
          </div>
          <Link
            to="/katalog"
            className={buttonVariants({ variant: 'primary', size: 'md', className: 'shrink-0' })}
          >
            Buka Katalog Rumah
          </Link>
        </div>
      </section>
    </div>
  );
}
