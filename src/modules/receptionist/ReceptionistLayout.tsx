import { Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import { RoleLayout } from '../../components/layout/RoleLayout';

export const ReceptionistLayout = () => {
  const { clinicName, clinicCode, user, logout } = useAuth();
  const location = useLocation();
  const path = location.pathname;

  const navItems = [
    { label: 'Queue (manage)', href: '/receptionist', active: path === '/receptionist' || (path.startsWith('/receptionist') && !path.includes('/tv')) },
    { label: 'TV display', href: '/receptionist/tv', active: path === '/receptionist/tv' },
  ];

  return (
    <RoleLayout
      roleLabel="Receptionist"
      userName={user?.name ?? null}
      clinicName={clinicName ?? undefined}
      clinicCode={clinicCode ?? undefined}
      accentColor="yellow"
      navItems={navItems}
      onLogout={logout}
    >
      <Outlet />
    </RoleLayout>
  );
};
