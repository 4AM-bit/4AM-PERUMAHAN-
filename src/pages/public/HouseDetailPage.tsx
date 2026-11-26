import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bath,
  BedDouble,
  Car,
  CheckCircle2,
  Compass,
  ExternalLink,
  Home,
  Info,
  Layers,
  Lock,
  MapPin,
  Maximize2,
  MessageCircle,
  ShieldCheck,
  X,
} from 'lucide-react';
import { ArchitecturalFloorPlan } from '@/components/common/ArchitecturalFloorPlan';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { Badge } from '@/components/ui/Badge';
import { buttonVariants } from '@/components/ui/buttonVariants';
import { HouseTypeCard } from '@/features/house-types/HouseTypeCard';
import { AVAILABILITY_META } from '@/utils/propertyMeta';
import {
  DEMO_HOUSE_TYPES,
  DEVELOPER_CONTACT,
  getHouseTypeBySlug,
  getProjectBySlug,
} from '@/services/demoData';
import { cn } from '@/utils/cn';
import { formatArea, formatRupiah } from '@/utils/format';

export function HouseDetailPage() {
  const { slug = '' } = useParams();
  const house = getHouseTypeBySlug(slug);
  const project = house ? getProjectBySlug(house.projectSlug) : undefined;

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const firstAvailableUnit =
    house?.sampleUnits.find((u) => u.status === 'available')?.id ??
    house?.sampleUnits[0]?.id ??
    '';
  const [selectedUnitId, setSelectedUnitId] = useState<string>(firstAvailableUnit);

  useEffect(() => {
    setActiveImageIndex(0);
    setLightboxOpen(false);
    setSelectedUnitId(
      house?.sampleUnits.find((u) => u.status === 'available')?.id ??
        house?.sampleUnits[0]?.id ??
        '',
    );
  }, [slug, house]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  if (!house) {
    return (
      <section className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-4 py-20 text-center">
        <div className="w-full rounded-3xl border border-forest/10 bg-surface p-10 shadow-card">
          <h1 className="font-heading text-2xl font-bold text-forest">
            Tipe Rumah Tidak Ditemukan
          </h1>
          <p className="mt-2 text-sm text-muted">
            Tipe rumah yang Anda cari tidak tersedia dalam katalog kami saat ini.
          </p>
          <div className="mt-6">
            <Link to="/katalog" className={buttonVariants({ variant: 'primary', size: 'md' })}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Kembali ke Katalog Rumah
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const availMeta = AVAILABILITY_META[house.availability];
  const currentImage = house.galleryImages[activeImageIndex] ?? house.imageUrl;
  const selectedUnit = house.sampleUnits.find((u) => u.id === selectedUnitId);
  const activePrice = selectedUnit?.price ?? house.price;

  // Indicative KPR estimation (DP 20%, 15 years, ~7.5% p.a. illustrative)
  const loanPrincipal = activePrice * 0.8;
  const monthlyRate = 0.075 / 12;
  const months = 15 * 12;
  const estimatedMonthly = Math.round(
    (loanPrincipal * (monthlyRate * Math.pow(1 + monthlyRate, months))) /
      (Math.pow(1 + monthlyRate, months) - 1),
  );

  const similarHouses = DEMO_HOUSE_TYPES.filter((item) => item.id !== house.id).slice(0, 3);

  const reservationUrl = selectedUnit
    ? `/reservasi?house=${house.slug}&unit=${encodeURIComponent(selectedUnit.unitNumber)}`
    : `/reservasi?house=${house.slug}`;

  return (
    <div className="bg-warm-white">
      {/* Top Breadcrumb Bar */}
      <div className="border-b border-forest/8 bg-surface">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <Breadcrumb
            items={[
              { label: 'Beranda', to: '/' },
              { label: 'Katalog Rumah', to: '/katalog' },
              { label: house.projectName, to: `/proyek/${house.projectSlug}` },
              { label: house.name },
            ]}
          />
          <Link
            to="/katalog"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald hover:text-forest"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Kembali ke Katalog
          </Link>
        </div>
      </div>

      {/* Main Layout */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* LEFT COLUMN (8 cols) */}
          <div className="space-y-8 lg:col-span-8">
            {/* Photo Gallery */}
            <div className="overflow-hidden rounded-3xl border border-forest/10 bg-surface p-3 shadow-card">
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="group relative block aspect-[16/10] w-full overflow-hidden rounded-2xl bg-warm-stone cursor-pointer"
                aria-label="Perbesar foto rumah"
              >
                <img
                  src={currentImage}
                  alt={house.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-103"
                />
                <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
                  <Badge variant={availMeta.variant} className="bg-surface/95 backdrop-blur-xs">
                    {availMeta.label} • {house.availableCount} Unit
                  </Badge>
                  <Badge variant="forest" className="bg-forest-dark/88 text-gold">
                    {house.category}
                  </Badge>
                </div>
                <span className="absolute right-4 bottom-4 rounded-xl bg-forest-dark/80 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-xs">
                  Klik untuk perbesar ({activeImageIndex + 1}/{house.galleryImages.length})
                </span>
              </button>

              <div className="mt-3 grid grid-cols-3 gap-3">
                {house.galleryImages.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    className={cn(
                      'aspect-[16/10] overflow-hidden rounded-xl border-2 transition-all cursor-pointer',
                      activeImageIndex === idx
                        ? 'border-forest ring-2 ring-forest/20'
                        : 'border-transparent opacity-75 hover:opacity-100',
                    )}
                  >
                    <img
                      src={imgUrl}
                      alt={`${house.name} foto ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Title, Key Metrics & Description */}
            <div className="rounded-2xl border border-forest/10 bg-surface p-6 shadow-card sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link
                  to={`/proyek/${house.projectSlug}`}
                  className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald hover:text-forest"
                >
                  {house.projectName}
                </Link>
                <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                  <MapPin className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
                  {house.location}
                </span>
              </div>

              <h1 className="mt-2 font-heading text-3xl font-extrabold text-forest sm:text-4xl">
                {house.name}
              </h1>

              {/* Key Architectural Specs Grid */}
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
                {[
                  { icon: Maximize2, label: 'Luas Tanah', value: formatArea(house.landArea) },
                  { icon: Home, label: 'Luas Bangunan', value: formatArea(house.buildingArea) },
                  { icon: BedDouble, label: 'Kamar Tidur', value: `${house.bedrooms} KT` },
                  { icon: Bath, label: 'Kamar Mandi', value: `${house.bathrooms} KM` },
                  { icon: Car, label: 'Carport', value: `${house.carport} Mobil` },
                  { icon: Layers, label: 'Jumlah Lantai', value: `${house.floors} Lantai` },
                ].map((spec) => {
                  const Icon = spec.icon;
                  return (
                    <div
                      key={spec.label}
                      className="rounded-xl border border-forest/8 bg-warm-white/70 p-3.5 text-center"
                    >
                      <Icon className="mx-auto h-4 w-4 text-emerald" aria-hidden="true" />
                      <p className="mt-1.5 font-heading text-sm font-bold text-forest">
                        {spec.value}
                      </p>
                      <p className="text-[11px] text-muted">{spec.label}</p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 border-t border-forest/8 pt-6">
                <h2 className="font-heading text-lg font-bold text-forest">Deskripsi Hunian</h2>
                <p className="mt-2.5 text-sm leading-relaxed text-muted sm:text-base">
                  {house.description}
                </p>

                <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {house.features.map((feat) => (
                    <div key={feat} className="flex items-center gap-2.5 text-sm text-charcoal">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald" aria-hidden="true" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Interactive Architectural Floor Plan */}
            <ArchitecturalFloorPlan levels={house.floorPlans} houseName={house.name} />

            {/* Building Specifications */}
            <div className="rounded-2xl border border-forest/10 bg-surface p-6 shadow-card sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald">
                Kualitas Material
              </p>
              <h2 className="mt-1 font-heading text-xl font-bold text-forest">
                Spesifikasi Bangunan
              </h2>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {house.specifications.map((spec) => (
                  <div
                    key={spec.label}
                    className="rounded-xl border border-forest/8 bg-warm-white/50 p-4"
                  >
                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald">
                      {spec.label}
                    </p>
                    <p className="mt-1 text-sm font-medium text-charcoal">{spec.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Facilities & Google Maps Location */}
            {project && (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {/* Facilities */}
                <div className="rounded-2xl border border-forest/10 bg-surface p-6 shadow-card">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald">
                    Fasilitas Kawasan
                  </p>
                  <h2 className="mt-1 font-heading text-lg font-bold text-forest">
                    {project.name}
                  </h2>
                  <ul className="mt-4 space-y-2.5">
                    {project.facilities.map((facility) => (
                      <li key={facility} className="flex items-center gap-2.5 text-sm text-charcoal">
                        <ShieldCheck className="h-4 w-4 shrink-0 text-emerald" aria-hidden="true" />
                        <span>{facility}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Google Maps */}
                <div className="rounded-2xl border border-forest/10 bg-surface p-6 shadow-card">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald">
                    Lokasi Google Maps
                  </p>
                  <h2 className="mt-1 font-heading text-lg font-bold text-forest">
                    Peta Kawasan
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted">{project.address}</p>
                  <div className="mt-4 overflow-hidden rounded-xl border border-forest/12 bg-warm-stone">
                    <iframe
                      title={`Lokasi ${house.name} di ${project.name}`}
                      src={project.mapEmbedUrl}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="h-48 w-full border-0"
                    />
                  </div>
                  <a
                    href={project.mapExternalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald hover:text-forest"
                  >
                    Buka Lokasi di Google Maps
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT STICKY RESERVATION SIDEBAR (4 cols) */}
          <aside className="lg:col-span-4">
            <div className="space-y-5 rounded-2xl border border-forest/12 bg-surface p-6 shadow-floating lg:sticky lg:top-24">
              {/* Price Header */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Harga Unit {selectedUnit ? `(${selectedUnit.unitNumber})` : 'Mulai Dari'}
                </p>
                <p className="mt-1 font-heading text-3xl font-extrabold text-forest">
                  {formatRupiah(activePrice)}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                  <span>
                    Booking Fee:{' '}
                    <strong className="text-charcoal">{formatRupiah(house.bookingFee)}</strong>
                  </span>
                  <span>
                    Est. KPR:{' '}
                    <strong className="text-emerald">
                      {formatRupiah(estimatedMonthly)}/bln
                    </strong>
                  </span>
                </div>
              </div>

              {/* Sample Unit Availability Selector (Demo Data) */}
              <div className="border-t border-forest/8 pt-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-heading text-sm font-bold text-forest">
                    Pratinjau Ketersediaan Unit
                  </h3>
                  <span className="text-[11px] font-medium text-muted">Data Demo</span>
                </div>
                <div className="mt-3 space-y-2">
                  {house.sampleUnits.map((unit) => {
                    const isAvailable = unit.status === 'available';
                    const isSelected = unit.id === selectedUnitId;
                    return (
                      <button
                        key={unit.id}
                        type="button"
                        disabled={!isAvailable}
                        onClick={() => setSelectedUnitId(unit.id)}
                        className={cn(
                          'flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all',
                          isAvailable
                            ? isSelected
                              ? 'border-forest bg-forest/6 ring-1 ring-forest/20 cursor-pointer'
                              : 'border-forest/12 bg-warm-white/40 hover:border-forest/35 cursor-pointer'
                            : 'border-forest/8 bg-warm-stone/50 opacity-65 cursor-not-allowed',
                        )}
                      >
                        <div>
                          <p className="font-heading text-xs font-bold text-forest">
                            Unit {unit.unitNumber} • {unit.block}
                          </p>
                          <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-muted">
                            <Compass className="h-3 w-3" aria-hidden="true" />
                            Hadap {unit.facing} • LT {unit.landArea} m²
                          </p>
                        </div>
                        <Badge
                          variant={
                            unit.status === 'available'
                              ? 'emerald'
                              : unit.status === 'reserved'
                                ? 'warning'
                                : 'neutral'
                          }
                          className="text-[10px] px-2.5 py-0.5"
                        >
                          {unit.status === 'available'
                            ? 'Tersedia'
                            : unit.status === 'reserved'
                              ? 'Reserved'
                              : 'Terjual'}
                        </Badge>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Reservation Info */}
              <div className="rounded-xl border border-gold/35 bg-warm-white p-4">
                <div className="flex items-start gap-2.5">
                  <Lock className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
                  <div className="space-y-1 text-xs">
                    <p className="font-semibold text-forest">
                      Sistem Reservasi Anti Double-Booking
                    </p>
                    <p className="leading-relaxed text-muted">
                      Saat Anda melakukan reservasi, unit otomatis dikunci sementara selama masa pembayaran transfer bank hingga diverifikasi oleh administrator.
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2.5">
                <Link
                  to={reservationUrl}
                  className={buttonVariants({ variant: 'primary', size: 'lg', className: 'w-full' })}
                >
                  Reservasi Unit {selectedUnit?.status === 'available' ? selectedUnit.unitNumber : ''}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to={`/kontak?proyek=${encodeURIComponent(house.projectName)}`}
                  className={buttonVariants({ variant: 'outline', size: 'md', className: 'w-full' })}
                >
                  Jadwalkan Kunjungan Rumah Contoh
                </Link>
                <a
                  href={`https://wa.me/${DEVELOPER_CONTACT.whatsappNumber}?text=${encodeURIComponent(
                    `Halo tim PERUMAHAN, saya tertarik dengan ${house.name} di ${house.projectName}. Mohon info detail ketersediaan unit & pricelist.`,
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className={buttonVariants({ variant: 'ghost', size: 'md', className: 'w-full' })}
                >
                  <MessageCircle className="h-4 w-4 text-emerald" aria-hidden="true" />
                  Tanya Sales via WhatsApp
                </a>
              </div>

              <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-muted">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  Pembayaran booking fee dilakukan melalui transfer bank resmi developer dengan verifikasi manual oleh admin.
                </span>
              </p>
            </div>
          </aside>
        </div>

        {/* Similar House Types */}
        <div className="mt-16 border-t border-forest/10 pt-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald">
                Rekomendasi Lainnya
              </p>
              <h2 className="mt-1 font-heading text-2xl font-bold text-forest">
                Pilihan Tipe Rumah Serupa
              </h2>
            </div>
            <Link to="/katalog" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
              Lihat Semua Katalog
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {similarHouses.map((item) => (
              <HouseTypeCard key={item.id} house={item} />
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Galeri ${house.name}`}
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-forest-dark/88 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl overflow-hidden rounded-2xl bg-surface shadow-floating"
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Tutup pratinjau foto"
              className="absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-forest-dark/80 text-white hover:bg-forest-dark cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={currentImage}
              alt={house.name}
              className="max-h-[74vh] w-full object-cover"
            />
            <div className="flex items-center justify-between px-6 py-4">
              <div>
                <p className="font-heading text-base font-bold text-forest">{house.name}</p>
                <p className="text-xs text-muted">{house.projectName}</p>
              </div>
              <span className="text-xs font-semibold text-muted">
                Foto {activeImageIndex + 1} dari {house.galleryImages.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
