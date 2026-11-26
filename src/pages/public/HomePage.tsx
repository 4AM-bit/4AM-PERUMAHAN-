import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Building2,
  ChevronDown,
  Clock,
  Dumbbell,
  FileCheck2,
  Home,
  Leaf,
  MapPin,
  MessageCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Trees,
  Waves,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { buttonVariants } from '@/components/ui/buttonVariants';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { HouseTypeCard } from '@/features/house-types/HouseTypeCard';
import { ProjectCard } from '@/features/projects/ProjectCard';
import {
  DEMO_ADVANTAGES,
  DEMO_FACILITIES,
  DEMO_FAQS,
  DEMO_GALLERY,
  DEMO_HOUSE_TYPES,
  DEMO_LOCATIONS,
  DEMO_PRICE_RANGES,
  DEMO_PROJECTS,
  DEMO_TESTIMONIALS,
  DEVELOPER_CONTACT,
} from '@/services/demoData';
import type { DeveloperAdvantage, FacilityItem, GalleryItem } from '@/types';
import { cn } from '@/utils/cn';

const ADVANTAGE_ICONS: Record<DeveloperAdvantage['iconName'], typeof Award> = {
  Award,
  FileCheck2,
  Clock,
  Leaf,
};

const FACILITY_ICONS: Record<FacilityItem['iconName'], typeof ShieldCheck> = {
  ShieldCheck,
  Trees,
  Waves,
  Dumbbell,
  Building2,
  Sparkles,
};

const GALLERY_CATEGORIES = ['Semua', 'Eksterior', 'Interior', 'Kawasan', 'Fasilitas'] as const;

export function HomePage() {
  const navigate = useNavigate();

  // Hero Search State (navigates to /katalog with query params)
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedLocation, setSelectedLocation] = useState<string>(DEMO_LOCATIONS[0]);
  const [selectedPriceRange, setSelectedPriceRange] = useState<string>('all');

  // House Type Quick Project Filter
  const [activeProjectFilter, setActiveProjectFilter] = useState<string>('all');

  // Gallery Filter & Lightbox
  const [activeGalleryCategory, setActiveGalleryCategory] =
    useState<(typeof GALLERY_CATEGORIES)[number]>('Semua');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  // FAQ Accordion State
  const [openFaqId, setOpenFaqId] = useState<string>(DEMO_FAQS[0].id);

  // Close Lightbox on Escape
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightboxItem(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const displayedHouseTypes = useMemo(() => {
    if (activeProjectFilter === 'all') {
      return DEMO_HOUSE_TYPES.filter((house) => house.featured).slice(0, 4);
    }
    return DEMO_HOUSE_TYPES.filter((house) => house.projectId === activeProjectFilter);
  }, [activeProjectFilter]);

  const filteredGallery = useMemo(() => {
    if (activeGalleryCategory === 'Semua') return DEMO_GALLERY;
    return DEMO_GALLERY.filter((item) => item.category === activeGalleryCategory);
  }, [activeGalleryCategory]);

  const handlePropertySearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (searchKeyword.trim()) params.set('q', searchKeyword.trim());
    if (selectedLocation !== DEMO_LOCATIONS[0]) params.set('location', selectedLocation);
    if (selectedPriceRange !== 'all') params.set('price', selectedPriceRange);
    const queryString = params.toString();
    navigate(queryString ? `/katalog?${queryString}` : '/katalog');
  };

  return (
    <div className="bg-warm-white">
      {/* ================================================================
          1. HERO SECTION + FLOATING PROPERTY SEARCH FORM
         ================================================================ */}
      <section className="relative">
        <div className="relative overflow-hidden bg-forest-dark">
          <img
            src="/images/project-emerald-hills.jpg"
            alt="Kawasan hunian tropis modern PERUMAHAN dengan arsitektur minimalis dan lanskap hijau"
            className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-forest-dark/92 via-forest/75 to-forest-dark/35"
            aria-hidden="true"
          />

          <div className="relative mx-auto max-w-7xl px-4 pt-20 pb-36 sm:px-6 sm:pt-24 sm:pb-40 lg:px-8 lg:pt-28 lg:pb-44">
            <div className="max-w-2xl space-y-6">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-gold/35 bg-forest-dark/65 px-4 py-1.5 backdrop-blur-xs">
                <span className="h-2 w-2 rounded-full bg-gold" aria-hidden="true" />
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
                  Developer Hunian Tropis Modern
                </span>
              </div>

              <h1 className="font-heading text-4xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-[3.5rem]">
                Temukan Hunian <span className="text-gold">Impian Anda</span>
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
                Koleksi perumahan modern bernuansa alami dengan tata ruang lega, legalitas SHM terjamin, dan sistem reservasi unit digital yang transparan dari awal hingga serah terima.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link to="/katalog" className={buttonVariants({ variant: 'gold', size: 'lg' })}>
                  Jelajahi Rumah
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/proyek"
                  className={buttonVariants({
                    variant: 'outline',
                    size: 'lg',
                    className: 'border-white/35 text-white hover:border-white hover:bg-white/10',
                  })}
                >
                  Lihat Proyek Unggulan
                </Link>
              </div>

              {/* Trust Metrics Strip */}
              <div className="grid grid-cols-3 gap-6 border-t border-white/15 pt-8 sm:max-w-lg">
                <div>
                  <p className="font-heading text-2xl font-bold text-white sm:text-3xl">3</p>
                  <p className="mt-0.5 text-xs text-white/70 sm:text-sm">Kawasan Unggulan</p>
                </div>
                <div>
                  <p className="font-heading text-2xl font-bold text-white sm:text-3xl">280+</p>
                  <p className="mt-0.5 text-xs text-white/70 sm:text-sm">Unit Terbangun</p>
                </div>
                <div>
                  <p className="font-heading text-2xl font-bold text-gold sm:text-3xl">100%</p>
                  <p className="mt-0.5 text-xs text-white/70 sm:text-sm">Legalitas SHM</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Floating Property Search Form */}
        <div className="relative z-10 mx-auto -mt-20 max-w-6xl px-4 sm:px-6 lg:px-8">
          <form
            onSubmit={handlePropertySearch}
            aria-label="Form pencarian properti"
            className="rounded-2xl border border-forest/10 bg-surface p-5 shadow-floating sm:p-6"
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
              <div className="md:col-span-4">
                <label
                  htmlFor="search-keyword"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
                >
                  Kata Kunci / Tipe Rumah
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
                    aria-hidden="true"
                  />
                  <input
                    id="search-keyword"
                    type="text"
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    placeholder="Contoh: Cempaka, Villa, BSD..."
                    className="h-11 w-full rounded-xl border border-forest/15 bg-warm-white/60 pr-3.5 pl-10 text-sm text-charcoal placeholder:text-muted/70 transition-colors focus:border-forest focus:bg-surface focus:outline-none focus:ring-2 focus:ring-forest/15"
                  />
                </div>
              </div>

              <div className="md:col-span-3">
                <label
                  htmlFor="search-location"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
                >
                  Lokasi Kawasan
                </label>
                <div className="relative">
                  <MapPin
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
                    aria-hidden="true"
                  />
                  <select
                    id="search-location"
                    value={selectedLocation}
                    onChange={(e) => setSelectedLocation(e.target.value)}
                    className="h-11 w-full appearance-none rounded-xl border border-forest/15 bg-warm-white/60 pr-9 pl-10 text-sm text-charcoal transition-colors focus:border-forest focus:bg-surface focus:outline-none focus:ring-2 focus:ring-forest/15"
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

              <div className="md:col-span-3">
                <label
                  htmlFor="search-price"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
                >
                  Rentang Harga
                </label>
                <div className="relative">
                  <Home
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
                    aria-hidden="true"
                  />
                  <select
                    id="search-price"
                    value={selectedPriceRange}
                    onChange={(e) => setSelectedPriceRange(e.target.value)}
                    className="h-11 w-full appearance-none rounded-xl border border-forest/15 bg-warm-white/60 pr-9 pl-10 text-sm text-charcoal transition-colors focus:border-forest focus:bg-surface focus:outline-none focus:ring-2 focus:ring-forest/15"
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

              <div className="md:col-span-2">
                <Button type="submit" variant="primary" size="md" className="w-full">
                  <Search className="h-4 w-4" aria-hidden="true" />
                  Cari Hunian
                </Button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* ================================================================
          2. PROYEK UNGGULAN (FEATURED PROJECTS)
         ================================================================ */}
      <section
        id="proyek-unggulan"
        className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24"
      >
        <SectionHeading
          eyebrow="Proyek Unggulan"
          title="Kawasan Hunian Pilihan di Lokasi Strategis"
          description="Setiap kawasan dirancang dengan keseimbangan ruang hijau, infrastruktur bawah tanah, dan aksesibilitas tinggi menuju pusat bisnis."
          action={
            <Link to="/proyek" className={buttonVariants({ variant: 'outline', size: 'md' })}>
              Semua Proyek
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />

        <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {DEMO_PROJECTS.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </section>

      {/* ================================================================
          3. PILIHAN TIPE RUMAH (HOUSE TYPES)
         ================================================================ */}
      <section id="pilihan-rumah" className="border-y border-forest/8 bg-surface py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Pilihan Tipe Rumah"
            title="Rancangan Ruang Fungsional untuk Setiap Tahap Kehidupan"
            description="Dari hunian compact untuk keluarga muda hingga vila eksklusif berluas tanah lega — semua siap direservasi secara transparan."
            action={
              <Link to="/katalog" className={buttonVariants({ variant: 'primary', size: 'md' })}>
                Buka Katalog Lengkap ({DEMO_HOUSE_TYPES.length} Tipe)
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            }
          />

          {/* Quick Project Filter Tabs */}
          <div className="mt-8 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveProjectFilter('all')}
              className={cn(
                'rounded-full px-4 py-2 text-xs font-semibold transition-all cursor-pointer',
                activeProjectFilter === 'all'
                  ? 'bg-forest text-white shadow-xs'
                  : 'bg-warm-white text-charcoal/80 hover:bg-warm-stone',
              )}
            >
              Pilihan Unggulan
            </button>
            {DEMO_PROJECTS.map((project) => (
              <button
                key={project.id}
                type="button"
                onClick={() => setActiveProjectFilter(project.id)}
                className={cn(
                  'rounded-full px-4 py-2 text-xs font-semibold transition-all cursor-pointer',
                  activeProjectFilter === project.id
                    ? 'bg-forest text-white shadow-xs'
                    : 'bg-warm-white text-charcoal/80 hover:bg-warm-stone',
                )}
              >
                {project.name}
              </button>
            ))}
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {displayedHouseTypes.map((house) => (
              <HouseTypeCard key={house.id} house={house} />
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          4. KEUNGGULAN DEVELOPER
         ================================================================ */}
      <section className="bg-forest py-20 text-warm-white lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Keunggulan Developer"
            title="Standar Kualitas dan Transparansi di Setiap Tahap"
            description="Kami membangun lebih dari sekadar rumah — kami menghadirkan kepastian legalitas, kenyamanan arsitektur, dan kemudahan proses pemesanan modern."
            light
          />

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {DEMO_ADVANTAGES.map((item) => {
              const Icon = ADVANTAGE_ICONS[item.iconName];
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-white/12 bg-white/5 p-6 transition-colors duration-300 hover:border-gold/40 hover:bg-white/8"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold/15 text-gold">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="font-heading text-lg font-extrabold text-gold">
                      {item.metric}
                    </span>
                  </div>
                  <h3 className="mt-5 font-heading text-base font-bold text-white">{item.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-white/75">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================
          5. FASILITAS KAWASAN
         ================================================================ */}
      <section id="fasilitas" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <SectionHeading
          eyebrow="Fasilitas Kawasan"
          title="Ekosistem Hunian Lengkap untuk Kualitas Hidup Keluarga"
          description="Nikmati fasilitas bergaya resor yang terawat secara profesional dan dirancang khusus untuk kenyamanan penghuni."
        />

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          <div className="relative min-h-[340px] overflow-hidden rounded-3xl bg-forest-dark lg:col-span-5">
            <img
              src="/images/project-aurelia-park.jpg"
              alt="Taman refleksi dan ruang terbuka hijau kawasan PERUMAHAN"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-forest-dark/92 via-forest-dark/35 to-transparent"
              aria-hidden="true"
            />
            <div className="relative flex h-full flex-col justify-end p-7 sm:p-8">
              <Badge variant="gold" className="w-fit border-gold/40 bg-forest-dark/80 text-gold">
                40% Ruang Terbuka Hijau
              </Badge>
              <h3 className="mt-3 font-heading text-2xl font-bold text-white">
                Lingkungan Tenang, Aman, dan Ramah Pedestrian
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-white/80">
                Setiap cluster terhubung oleh jalur pedestrian teduh, taman tematik, dan clubhouse privat untuk menjaga keseimbangan hidup keluarga Anda.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7">
            {DEMO_FACILITIES.map((facility) => {
              const Icon = FACILITY_ICONS[facility.iconName];
              return (
                <div
                  key={facility.id}
                  className="rounded-2xl border border-forest/10 bg-surface p-6 shadow-card transition-all duration-300 hover:border-emerald/30 hover:shadow-card-hover"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest/8 text-forest">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald">
                      {facility.category}
                    </span>
                  </div>
                  <h3 className="mt-4 font-heading text-base font-bold text-forest">
                    {facility.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{facility.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================
          6. GALERI
         ================================================================ */}
      <section className="border-y border-forest/8 bg-surface py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeading
              eyebrow="Galeri Kawasan"
              title="Potret Detail Arsitektur & Suasana Lingkungan"
              description="Lihat harmoni antara material alami, pencahayaan tropis, dan lanskap hijau di proyek kami."
            />

            <div className="flex flex-wrap gap-2">
              {GALLERY_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveGalleryCategory(category)}
                  className={cn(
                    'rounded-full px-4 py-2 text-xs font-semibold transition-all cursor-pointer',
                    activeGalleryCategory === category
                      ? 'bg-forest text-white'
                      : 'bg-warm-white text-charcoal/80 hover:bg-warm-stone',
                  )}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredGallery.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxItem(item)}
                className={cn(
                  'group relative overflow-hidden rounded-2xl bg-warm-stone text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest cursor-pointer',
                  index === 0 && activeGalleryCategory === 'Semua'
                    ? 'aspect-[16/9] sm:col-span-2 lg:col-span-2'
                    : 'aspect-[4/3]',
                )}
              >
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest-dark/80 via-forest-dark/15 to-transparent opacity-85 transition-opacity group-hover:opacity-95" />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <span className="inline-block rounded-full bg-gold/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-forest-dark">
                    {item.category}
                  </span>
                  <h3 className="mt-2 font-heading text-base font-bold text-white sm:text-lg">
                    {item.title}
                  </h3>
                  <p className="text-xs text-white/75">{item.projectName}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          7. TESTIMONI
         ================================================================ */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <SectionHeading
          eyebrow="Testimoni Penghuni"
          title="Dipercaya Keluarga yang Mengutamakan Kualitas"
          description="Pengalaman nyata para pemilik unit mulai dari proses reservasi online hingga kenyamanan tinggal di kawasan kami."
          align="center"
        />

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {DEMO_TESTIMONIALS.map((testimonial) => (
            <figure
              key={testimonial.id}
              className="flex flex-col justify-between rounded-2xl border border-forest/10 bg-surface p-7 shadow-card"
            >
              <div>
                <div
                  className="flex items-center gap-1 text-gold"
                  aria-label={`Rating ${testimonial.rating} dari 5`}
                >
                  {Array.from({ length: testimonial.rating }).map((_, idx) => (
                    <Star key={idx} className="h-4 w-4 fill-gold text-gold" aria-hidden="true" />
                  ))}
                </div>
                <blockquote className="mt-4 text-sm leading-relaxed text-charcoal/85">
                  “{testimonial.quote}”
                </blockquote>
              </div>

              <figcaption className="mt-6 flex items-center gap-3.5 border-t border-forest/8 pt-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-forest text-xs font-bold text-gold">
                  {testimonial.initials}
                </div>
                <div className="min-w-0">
                  <p className="truncate font-heading text-sm font-bold text-forest">
                    {testimonial.name}
                  </p>
                  <p className="truncate text-xs text-muted">
                    {testimonial.projectName} • {testimonial.houseType}
                  </p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ================================================================
          8. FAQ
         ================================================================ */}
      <section className="border-t border-forest/8 bg-surface py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <SectionHeading
                eyebrow="FAQ"
                title="Pertanyaan yang Sering Diajukan"
                description="Informasi ringkas seputar mekanisme reservasi unit, verifikasi transfer manual, dan legalitas properti."
              />

              <div className="rounded-2xl border border-forest/12 bg-warm-white p-6">
                <p className="font-heading text-base font-bold text-forest">
                  Masih memiliki pertanyaan khusus?
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  Konsultan properti kami siap membantu menjelaskan skema pembayaran maupun menjadwalkan kunjungan privat ke rumah contoh.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link to="/kontak" className={buttonVariants({ variant: 'primary', size: 'sm' })}>
                    Hubungi Tim Sales
                  </Link>
                  <a
                    href={`https://wa.me/${DEVELOPER_CONTACT.whatsappNumber}`}
                    target="_blank"
                    rel="noreferrer"
                    className={buttonVariants({ variant: 'outline', size: 'sm' })}
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Chat WhatsApp
                  </a>
                </div>
              </div>
            </div>

            <div className="space-y-3.5 lg:col-span-7">
              {DEMO_FAQS.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div
                    key={faq.id}
                    className={cn(
                      'overflow-hidden rounded-2xl border transition-colors',
                      isOpen
                        ? 'border-forest/25 bg-warm-white/60'
                        : 'border-forest/10 bg-surface hover:border-forest/20',
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left cursor-pointer"
                    >
                      <span className="font-heading text-sm font-bold text-forest sm:text-base">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={cn(
                          'h-5 w-5 shrink-0 text-emerald transition-transform duration-200',
                          isOpen && 'rotate-180',
                        )}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 text-sm leading-relaxed text-muted">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          9. CLOSING CTA BANNER
         ================================================================ */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="relative overflow-hidden rounded-3xl bg-forest px-6 py-12 text-center shadow-floating sm:px-12 sm:py-16">
          <div className="relative mx-auto max-w-2xl space-y-5">
            <span className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              Mulai Langkah Pertama Anda
            </span>
            <h2 className="font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Siap Memilih Unit Hunian Terbaik untuk Keluarga?
            </h2>
            <p className="text-sm leading-relaxed text-white/80 sm:text-base">
              Jelajahi seluruh tipe rumah tersedia, bandingkan spesifikasi bangunan, atau jadwalkan kunjungan langsung bersama tim konsultan PERUMAHAN.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
              <Link to="/katalog" className={buttonVariants({ variant: 'gold', size: 'lg' })}>
                Jelajahi Katalog Rumah
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/kontak"
                className={buttonVariants({
                  variant: 'outline',
                  size: 'lg',
                  className: 'border-white/30 text-white hover:border-white hover:bg-white/10',
                })}
              >
                Jadwalkan Kunjungan
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          GALLERY LIGHTBOX MODAL
         ================================================================ */}
      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.title}
          onClick={() => setLightboxItem(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-forest-dark/85 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl overflow-hidden rounded-2xl bg-surface shadow-floating"
          >
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              aria-label="Tutup pratinjau foto"
              className="absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-forest-dark/75 text-white transition-colors hover:bg-forest-dark cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={lightboxItem.imageUrl}
              alt={lightboxItem.title}
              className="max-h-[72vh] w-full object-cover"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 px-6 py-4">
              <div>
                <p className="font-heading text-base font-bold text-forest">{lightboxItem.title}</p>
                <p className="text-xs text-muted">{lightboxItem.projectName}</p>
              </div>
              <Badge variant="gold">{lightboxItem.category}</Badge>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
