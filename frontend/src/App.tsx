import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import ChatInterface from './components/ChatInterface';
import DoctorList from './pages/DoctorList';
import BookAppointment from './pages/BookAppointment';
import AppointmentList from './pages/AppointmentList';
import ChatHistoryPage from './pages/ChatHistory';
import RegisterPage from './pages/RegisterPage';
import LoginPage from './pages/LoginPage';
import DoctorDashboard from './pages/DoctorDashboard';
import PatientPreview from './pages/PatientPreview';
import './index.css';

// Protected Route Component
const ProtectedRoute: React.FC<{ children: React.ReactNode; roles?: string[] }> = ({ children, roles }) => {
  const { isAuthenticated, role } = useAuth();

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (roles && !roles.includes(role || '')) {
    return <Navigate to={role === 'doctor' ? "/doctor/dashboard" : "/"} replace />;
  }

  return <>{children}</>;
};

function AppRoutes() {

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route path="/" element={<Layout />}>
        {/* Patient Routes */}
        <Route index element={
          <ProtectedRoute roles={['patient']}>
            <div className="flex items-center justify-center p-4 h-full">
              <div className="w-full max-w-4xl bg-white rounded-xl shadow-lg overflow-hidden h-[80vh] flex flex-col">
                <ChatInterface />
              </div>
            </div>
          </ProtectedRoute>
        } />
        <Route path="history" element={<ProtectedRoute roles={['patient']}><ChatHistoryPage /></ProtectedRoute>} />
        <Route path="doctors" element={<ProtectedRoute roles={['patient']}><DoctorList /></ProtectedRoute>} />
        <Route path="book" element={<ProtectedRoute roles={['patient']}><BookAppointment /></ProtectedRoute>} />
        <Route path="appointments" element={<ProtectedRoute roles={['patient']}><AppointmentList /></ProtectedRoute>} />

        {/* Doctor Routes */}
        <Route path="doctor/dashboard" element={<ProtectedRoute roles={['doctor']}><DoctorDashboard /></ProtectedRoute>} />
        <Route path="doctor/preview/:patientId" element={<ProtectedRoute roles={['doctor']}><PatientPreview /></ProtectedRoute>} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
