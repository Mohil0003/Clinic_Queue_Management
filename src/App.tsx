import { Route, Routes, Navigate } from 'react-router-dom';
import { useAuth } from './modules/auth/useAuth';
import { LoginPage } from './modules/auth/LoginPage';
import { AdminDashboard } from './modules/admin/AdminDashboard';
import { ReceptionistLayout } from './modules/receptionist/ReceptionistLayout';
import { ReceptionistDashboard } from './modules/receptionist/ReceptionistDashboard';
import { ReceptionistTvDisplay } from './modules/receptionist/ReceptionistTvDisplay';
import { DoctorDashboard } from './modules/doctor/DoctorDashboard';
import { PatientDashboard } from './modules/patient/PatientDashboard';

function ProtectedRoute({
  children,
  allowedRoles,
}: {
  children: JSX.Element;
  allowedRoles: Array<'ADMIN' | 'DOCTOR' | 'RECEPTIONIST' | 'PATIENT'>;
}) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const rawRole = user.role ?? '';
  const normalizedRole = String(rawRole).toUpperCase() as
    | 'ADMIN'
    | 'DOCTOR'
    | 'RECEPTIONIST'
    | 'PATIENT';

  if (!allowedRoles.includes(normalizedRole)) {
    switch (normalizedRole) {
      case 'ADMIN':
        return <Navigate to="/admin" replace />;
      case 'DOCTOR':
        return <Navigate to="/doctor" replace />;
      case 'RECEPTIONIST':
        return <Navigate to="/receptionist" replace />;
      case 'PATIENT':
      default:
        return <Navigate to="/patient" replace />;
    }
  }

  return children;
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/admin/*"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/receptionist"
        element={
          <ProtectedRoute allowedRoles={['RECEPTIONIST']}>
            <ReceptionistLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<ReceptionistDashboard />} />
        <Route path="tv" element={<ReceptionistTvDisplay />} />
      </Route>
      <Route
        path="/doctor/*"
        element={
          <ProtectedRoute allowedRoles={['DOCTOR']}>
            <DoctorDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/patient/*"
        element={
          <ProtectedRoute allowedRoles={['PATIENT']}>
            <PatientDashboard />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;

