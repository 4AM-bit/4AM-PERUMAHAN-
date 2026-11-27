import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, ArrowUpRight } from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';

const PUBLIC_LINKS = [
  { label: 'Beranda', to: '/' },
  { label: 'Proyek Unggulan', to: '/proyek' },
  { label: 'Katalog Rumah', to: '/katalog' },
  { label: 'Fasilitas Kawasan', to: '/#fasilitas' },
  { label: 'Hubungi Kami', to: '/kontak' },
];

const ACCOUNT_LINKS = [
  { label: 'Masuk Pelanggan', to: '/login' },
  { label: 'Daftar Akun Baru', to: '/register' },
  { label: 'Dashboard Pelanggan', to: '/dashboard' },
  { label: 'Portal Administrator', to: '/admin/login' },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-forest text-warm-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <BrandLogo variant="light" />
            <p className="max-w-sm text-sm leading-relaxed text-white/75">
              <strong className="text-white">Hunian Nyaman, Masa Depan Lebih Baik.</strong> Developer properti modern yang menghadirkan kawasan hunian tropis berkelanjutan dengan sistem reservasi digital yang transparan, aman, dan terverifikasi.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-white/5 px-3.5 py-1.5 text-xs text-gold">
              <span className="h-2 w-2 rounded-full bg-gold" aria-hidden="true" />
              Sertifikasi SHM & PBG Terjamin
            </div>
          </div>

          {/* Public Navigation */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-heading text-xs font-semibold uppercase tracking-[0.18em] text-gold">
              Navigasi
            </h3>
            <ul className="space-y-2.5 text-sm">
              {PUBLIC_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-white/75 transition-colors hover:text-gold"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account & Portal */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-heading text-xs font-semibold uppercase tracking-[0.18em] text-gold">
              Layanan & Portal
            </h3>
            <ul className="space-y-2.5 text-sm">
              {ACCOUNT_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="inline-flex items-center gap-1.5 text-white/75 transition-colors hover:text-gold"
                  >
                    {link.label}
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Information */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-heading text-xs font-semibold uppercase tracking-[0.18em] text-gold">
              Kantor Pemasaran
            </h3>
            <ul className="space-y-3 text-sm text-white/75">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                <span>
                  Jl. Boulevard Hijau Raya No. 88, BSD City, Tangerang, Banten 15345
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                <a
                  href="https://wa.me/6281234567890"
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-gold"
                >
                  +62 812-3456-7890 (WhatsApp)
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                <a
                  href="mailto:marketing@perumahan.id"
                  className="transition-colors hover:text-gold"
                >
                  marketing@perumahan.id
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                <span>Setiap Hari, 09.00 – 17.00 WIB</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-white/60 sm:flex-row">
          <p>© {year} 4 AM PERUMAHAN Property Developer. Seluruh hak cipta dilindungi.</p>
          <p>Platform Reservasi & Manajemen Properti • Phase 5 (Full CRUD Active)</p>
        </div>
      </div>
    </footer>
  );
}
