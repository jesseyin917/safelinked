import { lazy, Suspense, type ReactNode } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { AccessibilityProvider } from './contexts/AccessibilityContext';
import PasswordGate from './components/PasswordGate';
import SeniorLayout from './layouts/SeniorLayout';
import WorkerLayout from './layouts/WorkerLayout';
import DashboardPage from './pages/senior/DashboardPage';
import ExercisePage from './pages/senior/ExercisePage';
import HelpPage from './pages/senior/HelpPage';
import ClothingAdvicePage from './pages/senior/ClothingAdvicePage';
import WorkerDashboard from './pages/worker/WorkerDashboard';
import DirectoryPage from './pages/worker/DirectoryPage';
import ManageServicesPage from './pages/worker/ManageServicesPage';
import LoadingSpinner from './components/ui/LoadingSpinner';

const ContactsPage = lazy(() => import('./pages/senior/ContactsPage'));
const EntertainmentPage = lazy(() => import('./pages/senior/EntertainmentPage'));
const HeatSafePage = lazy(() => import('./pages/senior/HeatSafePage'));
const MedicationsPage = lazy(() => import('./pages/senior/MedicationsPage'));
const MapPage = lazy(() => import('./pages/senior/MapPage'));
const PopulationPyramidPage = lazy(() => import('./pages/senior/PopulationPyramidPage'));
const AirConditionedIndoorPage = lazy(() => import('./pages/senior/AirConditionedIndoorPage'));
const WorkerMapPage = lazy(() => import('./pages/worker/WorkerMapPage'));
const HeatMapPage = lazy(() => import('./pages/worker/HeatMapPage'));
const ReportsPage = lazy(() => import('./pages/worker/ReportsPage'));

function withPageLoader(page: ReactNode) {
  return (
    <Suspense fallback={<LoadingSpinner message="Loading page..." />}>
      {page}
    </Suspense>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/senior" replace />} />
      <Route path="/login" element={<Navigate to="/senior" replace />} />
      <Route path="/register" element={<Navigate to="/senior" replace />} />

      <Route path="/senior" element={<SeniorLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="contacts" element={withPageLoader(<ContactsPage />)} />
        <Route path="entertainment" element={withPageLoader(<EntertainmentPage />)} />
        <Route path="heat-safe" element={withPageLoader(<HeatSafePage />)} />
        <Route path="medications" element={withPageLoader(<MedicationsPage />)} />
        <Route path="map" element={withPageLoader(<MapPage />)} />
        <Route path="air-conditioned-indoor" element={withPageLoader(<AirConditionedIndoorPage />)} />
        <Route path="exercise" element={<ExercisePage />} />
        <Route path="help" element={<HelpPage />} />
        <Route path="population" element={withPageLoader(<PopulationPyramidPage />)} />
        <Route path="clothing-advice" element={<ClothingAdvicePage />} />
      </Route>

      <Route path="/worker" element={<WorkerLayout />}>
        <Route index element={<WorkerDashboard />} />
        <Route path="directory" element={<DirectoryPage />} />
        <Route path="map" element={withPageLoader(<WorkerMapPage />)} />
        <Route path="manage" element={<ManageServicesPage />} />
        <Route path="heatmap" element={withPageLoader(<HeatMapPage />)} />
        <Route path="reports" element={withPageLoader(<ReportsPage />)} />
      </Route>

      <Route path="*" element={<Navigate to="/senior" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <PasswordGate>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <AuthProvider>
          <AccessibilityProvider>
            <AppRoutes />
          </AccessibilityProvider>
        </AuthProvider>
      </BrowserRouter>
    </PasswordGate>
  );
}
