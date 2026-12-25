import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { Welcome } from './routes/Welcome';
import { DemoProvider } from './context/DemoContext';
import { ResponseProvider } from './context/ResponseContext';
import { authService } from './services/auth/authService';

const Events = React.lazy(() => import('./routes/Events').then(m => ({ default: m.Events })));
const Dashboard = React.lazy(() => import('./routes/Dashboard').then(m => ({ default: m.Dashboard })));
const Incidents = React.lazy(() => import('./routes/Incidents').then(m => ({ default: m.Incidents })));
const IncidentDetail = React.lazy(() => import('./routes/IncidentDetail').then(m => ({ default: m.IncidentDetail })));
const AttackGraph = React.lazy(() => import('./routes/AttackGraph').then(m => ({ default: m.AttackGraph })));
const AIAnalyst = React.lazy(() => import('./routes/AIAnalyst').then(m => ({ default: m.AIAnalyst })));
const AuditLog = React.lazy(() => import('./routes/AuditLog').then(m => ({ default: m.AuditLog })));
const Login = React.lazy(() => import('./routes/Login').then(m => ({ default: m.Login })));
const Register = React.lazy(() => import('./routes/Register').then(m => ({ default: m.Register })));
const Settings = React.lazy(() => import('./routes/Settings').then(m => ({ default: m.Settings })));
const Profile = React.lazy(() => import('./routes/Profile').then(m => ({ default: m.Profile })));

// Protected Route Wrapper
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = React.useState<boolean | null>(null);
  const location = useLocation();

  React.useEffect(() => {
    authService.isAuthenticated().then(setIsAuthenticated);
  }, []);

  if (isAuthenticated === null) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: 'var(--bg-primary)' }}>
        <div style={{ color: 'var(--color-primary)' }}>Authenticating...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

function App() {
  console.log("SentinelFlow App Initialized");
  return (
    <DemoProvider>
      <ResponseProvider>
        <BrowserRouter>
          <React.Suspense fallback={<p role="status">Loading view…</p>}>
          <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        <Route element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/incidents" element={<Incidents />} />
          <Route path="/incidents/:id" element={<IncidentDetail />} />
          <Route path="/attack-graph" element={<AttackGraph />} />
          <Route path="/ai-analyst" element={<AIAnalyst />} />
          <Route path="/events" element={<Events />} />
          <Route path="/audit" element={<AuditLog />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
        
        {/* Catch-all 404 redirect */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
          </React.Suspense>
      </BrowserRouter>
      </ResponseProvider>
    </DemoProvider>
  );
}

export default App;
