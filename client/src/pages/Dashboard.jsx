import { lazy } from 'react';
import { useAuth } from '../context/AuthContext';

// Each role's dashboard code loads only when that role opens it.
const dashboards = {
  student: lazy(() => import('./dashboards/StudentDashboard')),
  faculty: lazy(() => import('./dashboards/FacultyDashboard')),
  staff: lazy(() => import('./dashboards/StaffDashboard')),
  admin: lazy(() => import('./dashboards/AdminDashboard')),
};

export default function Dashboard() {
  const { user } = useAuth();
  const View = dashboards[user.role];
  return <View />;
}
