import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ScrollToTop } from '@/components/common/ScrollToTop';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { AdminAdministratorsPage } from '@/pages/admin/AdminAdministratorsPage';
import { AdminBannersPage } from '@/pages/admin/AdminBannersPage';
import { AdminCustomersPage } from '@/pages/admin/AdminCustomersPage';
import { AdminFacilitiesPage } from '@/pages/admin/AdminFacilitiesPage';
import { AdminGalleriesPage } from '@/pages/admin/AdminGalleriesPage';
import { AdminHouseTypesPage } from '@/pages/admin/AdminHouseTypesPage';
import { AdminPaymentAccountsPage } from '@/pages/admin/AdminPaymentAccountsPage';
import { AdminOverviewPlaceholder, AdminPortalShell } from '@/pages/admin/AdminPortalShell';
import { AdminProjectsPage } from '@/pages/admin/AdminProjectsPage';
import { AdminUnitsPage } from '@/pages/admin/AdminUnitsPage';
import { AdminLoginPage } from '@/pages/auth/AdminLoginPage';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { ResetPasswordPage } from '@/pages/auth/ResetPasswordPage';
import { UnauthorizedPage } from '@/pages/auth/UnauthorizedPage';
import {
  CustomerOverviewPlaceholder,
  CustomerPortalShell,
} from '@/pages/customer/CustomerPortalShell';
import { ProfileManagementPage } from '@/pages/customer/ProfileManagementPage';
import { CatalogPage } from '@/pages/public/CatalogPage';
import { ContactPage } from '@/pages/public/ContactPage';
import { HomePage } from '@/pages/public/HomePage';
import { HouseDetailPage } from '@/pages/public/HouseDetailPage';
import { PhasePlaceholderPage } from '@/pages/public/PhasePlaceholderPage';
import { ProjectDetailPage } from '@/pages/public/ProjectDetailPage';
import { ProjectsPage } from '@/pages/public/ProjectsPage';
import { GuestOnlyRoute } from '@/routes/GuestOnlyRoute';
import { ProtectedRoute } from '@/routes/ProtectedRoute';

export function AppRouter() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        {/* Public Website Routes (Phase 1 & Phase 2 Complete) */}
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="proyek" element={<ProjectsPage />} />
          <Route path="proyek/:slug" element={<ProjectDetailPage />} />
          <Route path="katalog" element={<CatalogPage />} />
          <Route path="rumah/:slug" element={<HouseDetailPage />} />
          <Route path="kontak" element={<ContactPage />} />
          <Route path="unauthorized" element={<UnauthorizedPage />} />

          {/* Protected Reservation Entry (Phase 6 full flow) */}
          <Route element={<ProtectedRoute allowedRoles={['customer']} redirectTo="/login" />}>
            <Route
              path="reservasi"
              element={
                <PhasePlaceholderPage
                  title="Formulir Reservasi Unit Rumah"
                  phaseLabel="Dijadwalkan pada Phase 6"
                  description="Anda sudah terautentikasi sebagai pelanggan. Alur reservasi dengan penguncian unit otomatis anti double-booking dan nomor reservasi otomatis akan dibangun pada Phase 6."
                />
              }
            />
          </Route>
        </Route>

        {/* Authentication Routes (Phase 3 Complete) */}
        <Route element={<GuestOnlyRoute />}>
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="admin/login" element={<AdminLoginPage />} />
          <Route path="forgot-password" element={<ForgotPasswordPage />} />
        </Route>
        <Route path="reset-password" element={<ResetPasswordPage />} />

        {/* Protected Customer Portal */}
        <Route element={<ProtectedRoute allowedRoles={['customer']} redirectTo="/login" />}>
          <Route path="dashboard" element={<CustomerPortalShell />}>
            <Route index element={<CustomerOverviewPlaceholder />} />
            <Route path="profil" element={<ProfileManagementPage />} />
            <Route
              path="reservasi"
              element={
                <PhasePlaceholderPage
                  title="Reservasi Saya"
                  phaseLabel="Dijadwalkan pada Phase 6 & 8"
                  description="Daftar reservasi pribadi, detail unit terkunci, dan status pemesanan pelanggan akan aktif pada Phase 6 & 8."
                />
              }
            />
            <Route
              path="pembayaran"
              element={
                <PhasePlaceholderPage
                  title="Riwayat & Bukti Pembayaran Manual"
                  phaseLabel="Dijadwalkan pada Phase 7 & 8"
                  description="Instruksi rekening developer, unggah bukti transfer bank ke private storage, dan status verifikasi pembayaran akan aktif pada Phase 7 & 8."
                />
              }
            />
            <Route
              path="notifikasi"
              element={
                <PhasePlaceholderPage
                  title="Notifikasi Pelanggan"
                  phaseLabel="Dijadwalkan pada Phase 9"
                  description="Pusat notifikasi status reservasi, pengingat kedaluwarsa, dan hasil verifikasi pembayaran akan aktif pada Phase 9."
                />
              }
            />
          </Route>
        </Route>

        {/* Protected Admin / Sales / Super Admin Portal (Phase 5 CRUD Active) */}
        <Route
          element={
            <ProtectedRoute
              allowedRoles={['sales', 'admin', 'super_admin']}
              redirectTo="/admin/login"
            />
          }
        >
          <Route path="admin" element={<AdminPortalShell />}>
            <Route index element={<AdminOverviewPlaceholder />} />
            <Route path="profil" element={<ProfileManagementPage />} />

            {/* Super Admin Only Sub-Routes */}
            <Route
              element={
                <ProtectedRoute allowedRoles={['super_admin']} redirectTo="/admin/login" />
              }
            >
              <Route path="administrator" element={<AdminAdministratorsPage />} />
              <Route
                path="pengaturan"
                element={
                  <PhasePlaceholderPage
                    title="Pengaturan Sistem (Khusus Super Admin)"
                    phaseLabel="Dijadwalkan pada Phase 8"
                    description="Konfigurasi masa berlaku reservasi, informasi perusahaan, dan parameter aplikasi akan dibangun pada Phase 8."
                  />
                }
              />
            </Route>

            {/* Admin + Super Admin Sub-Routes */}
            <Route
              element={
                <ProtectedRoute
                  allowedRoles={['admin', 'super_admin']}
                  redirectTo="/admin/login"
                />
              }
            >
              <Route path="proyek" element={<AdminProjectsPage />} />
              <Route path="tipe-rumah" element={<AdminHouseTypesPage />} />
              <Route path="rekening" element={<AdminPaymentAccountsPage />} />
              <Route path="banner" element={<AdminBannersPage />} />
              <Route path="galeri" element={<AdminGalleriesPage />} />
              <Route path="fasilitas" element={<AdminFacilitiesPage />} />
              <Route
                path="pembayaran"
                element={
                  <PhasePlaceholderPage
                    title="Verifikasi Pembayaran Manual"
                    phaseLabel="Dijadwalkan pada Phase 7"
                    description="Pemeriksaan bukti transfer bank melalui signed URL, persetujuan, dan penolakan dengan alasan akan dibangun pada Phase 7."
                  />
                }
              />
              <Route
                path="activity-logs"
                element={
                  <PhasePlaceholderPage
                    title="Activity Logs Administrator"
                    phaseLabel="Dijadwalkan pada Phase 8–9"
                    description="Audit trail seluruh tindakan administrator dan perubahan status transaksi akan dibangun pada Phase 8–9."
                  />
                }
              />
            </Route>

            {/* Shared Staff Routes (Sales + Admin + Super Admin) */}
            <Route path="unit" element={<AdminUnitsPage />} />
            <Route path="pelanggan" element={<AdminCustomersPage />} />
            <Route
              path="reservasi"
              element={
                <PhasePlaceholderPage
                  title="Manajemen Reservasi"
                  phaseLabel="Dijadwalkan pada Phase 6"
                  description="Pemantauan seluruh pemesanan unit, status reservasi, dan masa berlaku kunci unit akan dibangun pada Phase 6."
                />
              }
            />
            <Route
              path="laporan"
              element={
                <PhasePlaceholderPage
                  title="Laporan & Ekspor CSV"
                  phaseLabel="Dijadwalkan pada Phase 9"
                  description="Laporan reservasi, pembayaran, penjualan, unit tersedia, dan pelanggan beserta filter periode & ekspor CSV akan dibangun pada Phase 9."
                />
              }
            />
          </Route>
        </Route>

        {/* Catch-all fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
