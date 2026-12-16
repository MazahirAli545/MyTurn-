import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth';
import { Layout } from './Layout';
import { Loading } from './ui';
import { ChangePasswordPage, LoginPage } from './pages/auth';
import { DashboardPage, ReportsPage } from './pages/dashboard';
import { DepartmentsPage, DoctorsPage, HospitalsPage } from './pages/catalog';
import { AppointmentsPage, NotificationsPage, PatientsPage } from './pages/records';
import { QueuesPage } from './pages/queues';
import { AuditLogsPage, PermissionsPage, UsersPage } from './pages/governance';
import { ProfilePage, SettingsPage, SupportPage, SystemConfigPage } from './pages/account';
import { PortalShell } from './pages/portal';

function Protected() {
  const { user, loading } = useAuth();
  if (loading) {
    return <Loading text="Loading admin..." />;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (user.mustChangePassword) {
    return <ChangePasswordPage />;
  }
  // Hospital managers get a scoped portal shell instead of admin navigation.
  if (user.role === 'hospital_manager') {
    return <PortalShell />;
  }
  return <Layout />;
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<Protected />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/hospitals" element={<HospitalsPage />} />
            <Route path="/departments" element={<DepartmentsPage />} />
            <Route path="/doctors" element={<DoctorsPage />} />
            <Route path="/patients" element={<PatientsPage />} />
            <Route path="/appointments" element={<AppointmentsPage />} />
            <Route path="/queues" element={<QueuesPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/permissions" element={<PermissionsPage />} />
            <Route path="/audit" element={<AuditLogsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/support" element={<SupportPage />} />
            <Route path="/system" element={<SystemConfigPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
