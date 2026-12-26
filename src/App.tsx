import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { useAdminData } from '@/hooks/useAdminData';
import { AppProvider } from '@/context/AppContext';
import { AuthProvider } from '@/context/AuthContext';
import AppLayout from '@/components/layout/AppLayout';
import { RequireAuth, RequireRole, RedirectIfAuthed } from '@/components/auth/ProtectedRoutes';
import LandingPage from '@/pages/LandingPage';
import { LoginPage, RegisterPage } from '@/pages/AuthPages';
import UserDashboard from '@/pages/user/UserDashboard';
import FindParking from '@/pages/user/FindParking';
import LocationDetails from '@/pages/user/LocationDetails';
import SlotSelection from '@/pages/user/SlotSelection';
import BookingConfirmation from '@/pages/user/BookingConfirmation';
import QrTicket from '@/pages/user/QrTicket';
import MyBookings from '@/pages/user/MyBookings';
import MyProfile from '@/pages/user/MyProfile';
import AdminDashboard from '@/pages/admin/AdminDashboard';
import { AddLocation, EditLocation, ManageLocations } from '@/pages/admin/LocationAdmin';
import ManageSlots from '@/pages/admin/ManageSlots';
import ManageBookings from '@/pages/admin/ManageBookings';
import ManageUsers from '@/pages/admin/ManageUsers';
import QrScanner from '@/pages/admin/QrScanner';
import ActiveSessions from '@/pages/admin/ActiveSessions';

function EditLocationRoute() {
  const { id } = useParams<{ id: string }>();
  const { locations } = useAdminData();
  const location = locations.find((l) => l.id === id);
  if (!location) return <p className="text-sm text-gray-500">Location not found.</p>;
  return <EditLocation location={location} />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />

            {/* Auth pages: signed-in visitors are bounced to their dashboard */}
            <Route element={<RedirectIfAuthed />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            {/* Member portal: any signed-in account */}
            <Route element={<RequireAuth />}>
              <Route element={<AppLayout />}>
                <Route path="/dashboard" element={<UserDashboard />} />
                <Route path="/find-parking" element={<FindParking />} />
                <Route path="/locations/:id" element={<LocationDetails />} />
                <Route path="/locations/:id/slots" element={<SlotSelection />} />
                <Route path="/locations/:id/confirm" element={<BookingConfirmation />} />
                <Route path="/tickets/:id" element={<QrTicket />} />
                <Route path="/bookings" element={<MyBookings />} />
                <Route path="/profile" element={<MyProfile />} />
              </Route>
            </Route>

            {/* Admin console: admin-role accounts only */}
            <Route element={<RequireRole role="admin" />}>
              <Route element={<AppLayout />}>
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/locations" element={<ManageLocations />} />
                <Route path="/admin/locations/new" element={<AddLocation />} />
                <Route path="/admin/locations/:id/edit" element={<EditLocationRoute />} />
                <Route path="/admin/slots" element={<ManageSlots />} />
                <Route path="/admin/bookings" element={<ManageBookings />} />
                <Route path="/admin/users" element={<ManageUsers />} />
                <Route path="/admin/scanner" element={<QrScanner />} />
                <Route path="/admin/sessions" element={<ActiveSessions />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </AuthProvider>
  );
}
