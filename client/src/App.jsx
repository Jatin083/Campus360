import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { PageLoader } from './components/ui';
import { CurtainProvider } from './components/Curtain';

const Layout = lazy(() => import('./components/Layout'));

// Public pages
const Landing = lazy(() => import('./pages/landing/Home'));
const FeaturesPage = lazy(() => import('./pages/landing/FeaturesPage'));
const HowPage = lazy(() => import('./pages/landing/HowPage'));
const RolesPage = lazy(() => import('./pages/landing/RolesPage'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));

// Each page (and each role's dashboard) loads only when opened.
const Dashboard = lazy(() => import('./pages/Dashboard'));
const RequestsList = lazy(() => import('./pages/requests/RequestsList'));
const NewRequest = lazy(() => import('./pages/requests/NewRequest'));
const RequestDetail = lazy(() => import('./pages/requests/RequestDetail'));
const Bookings = lazy(() => import('./pages/Bookings'));
const Notices = lazy(() => import('./pages/Notices'));
const LostFound = lazy(() => import('./pages/LostFound'));
const LostFoundDetail = lazy(() => import('./pages/LostFoundDetail'));
const Notifications = lazy(() => import('./pages/Notifications'));
const Profile = lazy(() => import('./pages/Profile'));
const Analytics = lazy(() => import('./pages/admin/Analytics'));
const Users = lazy(() => import('./pages/admin/Users'));
const Departments = lazy(() => import('./pages/admin/Departments'));
const Facilities = lazy(() => import('./pages/admin/Facilities'));

function Protected({ roles, children }) {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

/** "/" is the landing page for visitors and the dashboard for signed-in users. */
function RootGate() {
  const { user, loading } = useAuth();
  const { pathname } = useLocation();
  if (loading) return <PageLoader />;
  if (!user) return pathname === '/' ? <Landing /> : <Navigate to="/login" replace />;
  return <Layout />;
}

function GuestOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  return user ? <Navigate to="/" replace /> : children;
}

export default function App() {
  return (
    <CurtainProvider>
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
        <Route path="/register" element={<GuestOnly><Register /></GuestOnly>} />
        <Route path="/features" element={<FeaturesPage />} />
        <Route path="/how-it-works" element={<HowPage />} />
        <Route path="/roles" element={<RolesPage />} />

        <Route path="/" element={<RootGate />}>
          <Route index element={<Dashboard />} />
          <Route path="requests" element={<RequestsList />} />
          <Route path="requests/new" element={<Protected roles={['student', 'faculty']}><NewRequest /></Protected>} />
          <Route path="requests/:id" element={<RequestDetail />} />
          <Route path="bookings" element={<Protected roles={['student', 'faculty', 'admin']}><Bookings /></Protected>} />
          <Route path="notices" element={<Notices />} />
          <Route path="lost-found" element={<LostFound />} />
          <Route path="lost-found/:id" element={<LostFoundDetail />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="profile" element={<Profile />} />
          <Route path="analytics" element={<Protected roles={['admin']}><Analytics /></Protected>} />
          <Route path="admin/users" element={<Protected roles={['admin']}><Users /></Protected>} />
          <Route path="admin/departments" element={<Protected roles={['admin']}><Departments /></Protected>} />
          <Route path="admin/facilities" element={<Protected roles={['admin']}><Facilities /></Protected>} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
    </CurtainProvider>
  );
}
