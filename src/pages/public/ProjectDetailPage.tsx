import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  Home,
  MapPin,
  Maximize2,
  MessageCircle,
} from 'lucide-react';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { Badge } from '@/components/ui/Badge';
import { buttonVariants } from '@/components/ui/buttonVariants';
import { HouseTypeCard } from '@/features/house-types/HouseTypeCard';
import { PROJECT_STATUS_META } from '@/utils/propertyMeta';
import {
  DEVELOPER_CONTACT,
  getHouseTypesByProjectId,
  getProjectBySlug,
} from '@/services/demoData';
import { cn } from '@/utils/cn';
import { formatRupiahCompact } from '@/utils/format';

export function ProjectDetailPage() {
  const { slug = '' } = useParams();
  const project = getProjectBySlug(slug);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  if (!project) {
    return (
      <section className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-4 py-20 text-center">
        <div className="w-full rounded-3xl border border-forest/10 bg-surface p-10 shadow-card">
          <h1 className="font-heading text-2xl font-bold text-forest">Proyek Tidak Ditemukan</h1>
          <p className="mt-2 text-sm text-muted">
            Maaf, proyek perumahan yang Anda cari tidak tersedia atau telah dipindahkan.
          </p>
          <div className="mt-6">
            <Link to="/proyek" className={buttonVariants({ variant: 'primary', size: 'md' })}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Kembali ke Daftar Proyek
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const houseTypes = getHouseTypesByProjectId(project.id);
  const statusMeta = PROJECT_STATUS_META[project.status];
  const currentImage = project.galleryImages[activeImageIndex] ?? project.imageUrl;

  return (
    <div className="bg-warm-white">
      {/* Top Dark Header */}
      <section className="bg-forest text-warm-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <Breadcrumb
            light
            items={[
              { label: 'Beranda', to: '/' },
              { label: 'Proyek', to: '/proyek' },
              { label: project.name },
            ]}
          />

          <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <Badge variant={statusMeta.variant} className="bg-white/95">
                  {statusMeta.label}
                </Badge>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gold">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {project.location}
                </span>
              </div>
              <h1 className="font-heading text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                {project.name}
              </h1>
              <p className="text-sm leading-relaxed text-white/80 sm:text-base">
                {project.tagline}
              </p>
            </div>

            <div className="rounded-2xl border border-white/12 bg-white/6 px-6 py-4 lg:text-right">
              <p className="text-xs font-medium uppercase tracking-wider text-gold">
                Harga Mulai Dari
              </p>
              <p className="mt-1 font-heading text-2xl font-extrabold text-white sm:text-3xl">
                {formatRupiahCompact(project.startingPrice)}
              </p>
              <p className="mt-0.5 text-xs text-white/70">
                Tersedia {project.availableUnits} dari {project.totalUnits} unit
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Column: Gallery + Overview + Facilities */}
          <div className="space-y-8 lg:col-span-8">
            {/* Gallery Switcher */}
            <div className="overflow-hidden rounded-3xl border border-forest/10 bg-surface p-3 shadow-card">
              <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-warm-stone">
                <img
                  src={currentImage}
                  alt={project.name}
                  className="h-full w-full object-cover transition-all duration-300"
                />
              </div>
              <div className="mt-3 grid grid-cols-3 gap-3">
                {project.galleryImages.map((imgUrl, idx) => (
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
                      alt={`${project.name} tampilan ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Project Description & Highlights */}
            <div className="rounded-2xl border border-forest/10 bg-surface p-7 shadow-card">
              <h2 className="font-heading text-xl font-bold text-forest">
                Tentang Kawasan {project.name}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                {project.description}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 border-t border-forest/8 pt-6 sm:grid-cols-3">
                <div className="rounded-xl bg-warm-white p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald">
                    <Maximize2 className="h-4 w-4" aria-hidden="true" />
                    Luas Kawasan
                  </div>
                  <p className="mt-1.5 font-heading text-lg font-bold text-forest">
                    {project.landAreaTotal}
                  </p>
                </div>
                <div className="rounded-xl bg-warm-white p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald">
                    <Home className="h-4 w-4" aria-hidden="true" />
                    Ketersediaan Unit
                  </div>
                  <p className="mt-1.5 font-heading text-lg font-bold text-forest">
                    {project.availableUnits} / {project.totalUnits} Unit
                  </p>
                </div>
                <div className="rounded-xl bg-warm-white p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald">
                    <CalendarClock className="h-4 w-4" aria-hidden="true" />
                    Estimasi Serah Terima
                  </div>
                  <p className="mt-1.5 font-heading text-lg font-bold text-forest">
                    {project.handoverEstimate}
                  </p>
                </div>
              </div>
            </div>

            {/* Facilities List */}
            <div className="rounded-2xl border border-forest/10 bg-surface p-7 shadow-card">
              <h2 className="font-heading text-xl font-bold text-forest">
                Fasilitas Eksklusif Kawasan
              </h2>
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {project.facilities.map((facility) => (
                  <div
                    key={facility}
                    className="flex items-center gap-3 rounded-xl border border-forest/8 bg-warm-white/60 px-4 py-3 text-sm text-charcoal"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald" aria-hidden="true" />
                    <span className="font-medium">{facility}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Sticky Column: Location & Consultation */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-2xl border border-forest/10 bg-surface p-6 shadow-card lg:sticky lg:top-24">
              <h3 className="font-heading text-lg font-bold text-forest">Lokasi Proyek</h3>
              <p className="mt-2 flex items-start gap-2 text-xs leading-relaxed text-muted">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald" aria-hidden="true" />
                <span>{project.address}</span>
              </p>

              <div className="mt-4 overflow-hidden rounded-xl border border-forest/12 bg-warm-stone">
                <iframe
                  title={`Peta lokasi ${project.name}`}
                  src={project.mapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-56 w-full border-0"
                />
              </div>

              <a
                href={project.mapExternalUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald hover:text-forest"
              >
                Buka di Google Maps
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>

              <div className="mt-6 space-y-2.5 border-t border-forest/8 pt-6">
                <Link
                  to={`/katalog?project=${project.id}`}
                  className={buttonVariants({ variant: 'primary', size: 'md', className: 'w-full' })}
                >
                  Lihat Semua Tipe di Proyek Ini
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to={`/kontak?proyek=${encodeURIComponent(project.name)}`}
                  className={buttonVariants({ variant: 'outline', size: 'md', className: 'w-full' })}
                >
                  Jadwalkan Kunjungan Lokasi
                </Link>
                <a
                  href={`https://wa.me/${DEVELOPER_CONTACT.whatsappNumber}?text=${encodeURIComponent(
                    `Halo tim PERUMAHAN, saya tertarik dengan proyek ${project.name}. Mohon informasi detail unit tersedia.`,
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className={buttonVariants({ variant: 'ghost', size: 'md', className: 'w-full' })}
                >
                  <MessageCircle className="h-4 w-4 text-emerald" aria-hidden="true" />
                  Konsultasi via WhatsApp
                </a>
              </div>
            </div>
          </aside>
        </div>

        {/* House Types Inside This Project */}
        <div className="mt-16">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald">
                Pilihan Unit
              </p>
              <h2 className="mt-1 font-heading text-2xl font-bold text-forest sm:text-3xl">
                Tipe Rumah di {project.name}
              </h2>
            </div>
            <Link
              to="/katalog"
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              Lihat Katalog Lengkap
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {houseTypes.map((house) => (
              <HouseTypeCard key={house.id} house={house} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
