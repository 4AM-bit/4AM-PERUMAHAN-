import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { contactFormSchema, type ContactFormValues } from '@/schemas/contactSchema';
import { DEMO_PROJECTS, DEVELOPER_CONTACT } from '@/services/demoData';
import { cn } from '@/utils/cn';

const CONTACT_TOPICS = [
  'Jadwalkan Kunjungan Lokasi (Site Visit)',
  'Informasi Ketersediaan Unit & Pricelist',
  'Konsultasi Reservasi & Pembayaran Manual',
  'Informasi Legalitas SHM & PBG',
  'Pertanyaan Umum Lainnya',
];

type MapTarget = {
  id: string;
  label: string;
  title: string;
  address: string;
  mapEmbedUrl: string;
  mapExternalUrl: string;
};

const MAP_LOCATIONS: MapTarget[] = [
  {
    id: 'office',
    label: 'Kantor Pusat',
    title: DEVELOPER_CONTACT.officeName,
    address: DEVELOPER_CONTACT.address,
    mapEmbedUrl: DEVELOPER_CONTACT.mapEmbedUrl,
    mapExternalUrl: DEVELOPER_CONTACT.mapExternalUrl,
  },
  ...DEMO_PROJECTS.map((project) => ({
    id: project.id,
    label: project.name,
    title: project.name,
    address: project.address,
    mapEmbedUrl: project.mapEmbedUrl,
    mapExternalUrl: project.mapExternalUrl,
  })),
];

export function ContactPage() {
  const [searchParams] = useSearchParams();
  const initialProject = searchParams.get('proyek') ?? DEMO_PROJECTS[0].name;

  const [selectedMapId, setSelectedMapId] = useState<string>('office');
  const [submittedData, setSubmittedData] = useState<ContactFormValues | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      projectInterest: initialProject,
      topic: CONTACT_TOPICS[0],
      message: '',
    },
  });

  const activeMap = MAP_LOCATIONS.find((m) => m.id === selectedMapId) ?? MAP_LOCATIONS[0];

  const onSubmit = async (data: ContactFormValues) => {
    // Brief simulated async submission in Phase 2 Demo Mode
    await new Promise((resolve) => setTimeout(resolve, 450));
    setSubmittedData(data);
    reset({
      fullName: '',
      email: '',
      phone: '',
      projectInterest: initialProject,
      topic: CONTACT_TOPICS[0],
      message: '',
    });
  };

  return (
    <div className="bg-warm-white">
      {/* Header Banner */}
      <section className="bg-forest text-warm-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <Breadcrumb light items={[{ label: 'Beranda', to: '/' }, { label: 'Kontak' }]} />
          <div className="mt-6 max-w-2xl space-y-3">
            <h1 className="font-heading text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Hubungi Tim PERUMAHAN
            </h1>
            <p className="text-sm leading-relaxed text-white/80 sm:text-base">
              Konsultasikan kebutuhan hunian Anda, jadwalkan tur privat ke rumah contoh, atau tanyakan detail ketersediaan unit langsung kepada konsultan properti kami.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Cards + Form */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Column: Direct Contact Info */}
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-2xl border border-forest/10 bg-surface p-6 shadow-card">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald">
                Saluran Resmi
              </p>
              <h2 className="mt-1 font-heading text-xl font-bold text-forest">
                Informasi Kontak Developer
              </h2>

              <div className="mt-6 space-y-5">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest/8 text-forest">
                    <Phone className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                      WhatsApp Resmi Sales
                    </p>
                    <a
                      href={`https://wa.me/${DEVELOPER_CONTACT.whatsappNumber}`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-0.5 inline-flex items-center gap-1.5 font-heading text-base font-bold text-forest hover:text-emerald"
                    >
                      {DEVELOPER_CONTACT.whatsappDisplay}
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <p className="text-xs text-muted">Respon cepat selama jam operasional</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest/8 text-forest">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                      Email Developer
                    </p>
                    <a
                      href={`mailto:${DEVELOPER_CONTACT.email}`}
                      className="mt-0.5 block font-heading text-base font-bold text-forest hover:text-emerald"
                    >
                      {DEVELOPER_CONTACT.email}
                    </a>
                    <p className="text-xs text-muted">Layanan Pelanggan: {DEVELOPER_CONTACT.supportEmail}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest/8 text-forest">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                      Alamat Kantor Pemasaran
                    </p>
                    <p className="mt-0.5 text-sm font-medium leading-relaxed text-charcoal">
                      {DEVELOPER_CONTACT.address}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest/8 text-forest">
                    <Clock className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                      Jam Operasional & Rumah Contoh
                    </p>
                    <p className="mt-0.5 text-sm font-medium text-charcoal">
                      {DEVELOPER_CONTACT.operatingHours}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 border-t border-forest/8 pt-5">
                <a
                  href={`https://wa.me/${DEVELOPER_CONTACT.whatsappNumber}?text=${encodeURIComponent(
                    'Halo tim PERUMAHAN, saya ingin berkonsultasi mengenai pilihan proyek dan rumah.',
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald px-5 text-sm font-semibold text-white transition-colors hover:bg-forest"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Chat Langsung di WhatsApp
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Validated Contact Form */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-forest/10 bg-surface p-6 shadow-card sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald">
                    Formulir Pesan
                  </p>
                  <h2 className="mt-1 font-heading text-2xl font-bold text-forest">
                    Kirim Pertanyaan atau Jadwalkan Kunjungan
                  </h2>
                </div>
                <Badge variant="gold">Respon ≤ 1 Hari Kerja</Badge>
              </div>

              {submittedData && (
                <div
                  role="status"
                  className="mt-6 rounded-2xl border border-emerald/25 bg-emerald/8 p-5"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald" aria-hidden="true" />
                    <div className="space-y-1 text-sm">
                      <p className="font-heading font-bold text-forest">
                        Terima kasih, {submittedData.fullName}! Pesan Anda telah dicatat.
                      </p>
                      <p className="text-muted">
                        Permintaan terkait <strong>{submittedData.projectInterest}</strong> ({submittedData.topic}) telah divalidasi.{' '}
                        <span className="italic">
                          (Mode Demo Phase 2: penyimpanan permanen ke database akan aktif setelah koneksi Supabase pada Phase 3–4.)
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="mt-6 space-y-5"
              >
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {/* Full Name */}
                  <div>
                    <label htmlFor="contact-name" className="mb-1.5 block text-xs font-semibold text-charcoal">
                      Nama Lengkap <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      placeholder="Contoh: Budi Santoso"
                      {...register('fullName')}
                      className={cn(
                        'h-11 w-full rounded-xl border bg-warm-white/60 px-3.5 text-sm text-charcoal placeholder:text-muted/65 focus:bg-surface focus:outline-none focus:ring-2',
                        errors.fullName
                          ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                          : 'border-forest/15 focus:border-forest focus:ring-forest/15',
                      )}
                    />
                    {errors.fullName && (
                      <p className="mt-1.5 text-xs text-red-600">{errors.fullName.message}</p>
                    )}
                  </div>

                  {/* Email */}
                  <div>
                    <label htmlFor="contact-email" className="mb-1.5 block text-xs font-semibold text-charcoal">
                      Alamat Email <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      placeholder="nama@email.com"
                      {...register('email')}
                      className={cn(
                        'h-11 w-full rounded-xl border bg-warm-white/60 px-3.5 text-sm text-charcoal placeholder:text-muted/65 focus:bg-surface focus:outline-none focus:ring-2',
                        errors.email
                          ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                          : 'border-forest/15 focus:border-forest focus:ring-forest/15',
                      )}
                    />
                    {errors.email && (
                      <p className="mt-1.5 text-xs text-red-600">{errors.email.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {/* Phone / WhatsApp */}
                  <div>
                    <label htmlFor="contact-phone" className="mb-1.5 block text-xs font-semibold text-charcoal">
                      Nomor WhatsApp <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      placeholder="0812-3456-7890"
                      {...register('phone')}
                      className={cn(
                        'h-11 w-full rounded-xl border bg-warm-white/60 px-3.5 text-sm text-charcoal placeholder:text-muted/65 focus:bg-surface focus:outline-none focus:ring-2',
                        errors.phone
                          ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                          : 'border-forest/15 focus:border-forest focus:ring-forest/15',
                      )}
                    />
                    {errors.phone && (
                      <p className="mt-1.5 text-xs text-red-600">{errors.phone.message}</p>
                    )}
                  </div>

                  {/* Project Interest */}
                  <div>
                    <label htmlFor="contact-project" className="mb-1.5 block text-xs font-semibold text-charcoal">
                      Proyek yang Diminati <span className="text-red-600">*</span>
                    </label>
                    <select
                      id="contact-project"
                      {...register('projectInterest')}
                      className="h-11 w-full rounded-xl border border-forest/15 bg-warm-white/60 px-3.5 text-sm text-charcoal focus:border-forest focus:bg-surface focus:outline-none focus:ring-2 focus:ring-forest/15"
                    >
                      {DEMO_PROJECTS.map((project) => (
                        <option key={project.id} value={project.name}>
                          {project.name} — {project.city}
                        </option>
                      ))}
                      <option value="Semua Proyek / Konsultasi Umum">
                        Semua Proyek / Konsultasi Umum
                      </option>
                    </select>
                  </div>
                </div>

                {/* Topic */}
                <div>
                  <label htmlFor="contact-topic" className="mb-1.5 block text-xs font-semibold text-charcoal">
                    Keperluan <span className="text-red-600">*</span>
                  </label>
                  <select
                    id="contact-topic"
                    {...register('topic')}
                    className="h-11 w-full rounded-xl border border-forest/15 bg-warm-white/60 px-3.5 text-sm text-charcoal focus:border-forest focus:bg-surface focus:outline-none focus:ring-2 focus:ring-forest/15"
                  >
                    {CONTACT_TOPICS.map((topic) => (
                      <option key={topic} value={topic}>
                        {topic}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Message */}
                <div>
                  <label htmlFor="contact-message" className="mb-1.5 block text-xs font-semibold text-charcoal">
                    Pesan Anda <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    placeholder="Tuliskan preferensi tipe rumah, rencana waktu kunjungan, atau pertanyaan Anda..."
                    {...register('message')}
                    className={cn(
                      'w-full rounded-xl border bg-warm-white/60 p-3.5 text-sm text-charcoal placeholder:text-muted/65 focus:bg-surface focus:outline-none focus:ring-2',
                      errors.message
                        ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                        : 'border-forest/15 focus:border-forest focus:ring-forest/15',
                    )}
                  />
                  {errors.message && (
                    <p className="mt-1.5 text-xs text-red-600">{errors.message.message}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  {isSubmitting ? 'Mengirim Pesan...' : 'Kirim Pesan Sekarang'}
                </Button>
              </form>
            </div>
          </div>
        </div>

        {/* Interactive Project & Office Locations Map */}
        <div className="mt-14 rounded-3xl border border-forest/10 bg-surface p-6 shadow-card sm:p-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald">
                Peta Lokasi
              </p>
              <h2 className="mt-1 font-heading text-2xl font-bold text-forest">
                Lokasi Kantor Pemasaran & Proyek
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {MAP_LOCATIONS.map((loc) => (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => setSelectedMapId(loc.id)}
                  className={cn(
                    'rounded-full px-4 py-2 text-xs font-semibold transition-all cursor-pointer',
                    selectedMapId === loc.id
                      ? 'bg-forest text-white shadow-xs'
                      : 'bg-warm-white text-charcoal/80 hover:bg-warm-stone',
                  )}
                >
                  {loc.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
            <div className="space-y-3 rounded-2xl border border-forest/10 bg-warm-white/60 p-6 lg:col-span-4">
              <Badge variant="emerald">Lokasi Terpilih</Badge>
              <h3 className="font-heading text-lg font-bold text-forest">{activeMap.title}</h3>
              <p className="flex items-start gap-2 text-sm leading-relaxed text-muted">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald" aria-hidden="true" />
                <span>{activeMap.address}</span>
              </p>
              <a
                href={activeMap.mapExternalUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 pt-2 text-xs font-semibold text-emerald hover:text-forest"
              >
                Buka Petunjuk Arah di Google Maps
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>

            <div className="overflow-hidden rounded-2xl border border-forest/12 bg-warm-stone lg:col-span-8">
              <iframe
                key={activeMap.id}
                title={`Peta ${activeMap.title}`}
                src={activeMap.mapEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-72 w-full border-0 sm:h-80"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
