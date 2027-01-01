import { useAuth } from '../../context/AuthContext';
import { ROLES } from '../../utils/constants';
import ReporterDashboard from './ReporterDashboard';
import MaintenanceDashboard from './MaintenanceDashboard';
import AdminDashboard from './AdminDashboard';

export default function DashboardPage() {
  const { user } = useAuth();

  if (!user) return null;

  if (user.role === ROLES.ADMIN) {
    return <AdminDashboard />;
  }

  if (user.role === ROLES.MAINTENANCE) {
    return <MaintenanceDashboard />;
  }

  return <ReporterDashboard />;
}
