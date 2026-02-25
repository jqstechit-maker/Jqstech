/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import { AuthProvider, useAuth } from './contexts/AuthContext';

import Layout from './components/Layout';

// Placeholder pages
import DashboardPage from './pages/DashboardPage';

const Dashboard = () => <DashboardPage />;
import EntregasPage from './pages/EntregasPage';

const Entregas = () => <EntregasPage />;
import MotoristasPage from './pages/MotoristasPage';

const Motoristas = () => <MotoristasPage />;
import VeiculosPage from './pages/VeiculosPage';
import ChecklistsPage from './pages/ChecklistsPage';
import RelatoriosPage from './pages/RelatoriosPage';

const Veiculos = () => <VeiculosPage />;
const Checklists = () => <ChecklistsPage />;
const Relatorios = () => <RelatoriosPage />;

import MotoristaDashboard from './pages/MotoristaDashboard';

function ProtectedRoutes() {
  const { user } = useAuth();

  if (user?.role === 'admin') {
    return (
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/entregas" element={<Entregas />} />
          <Route path="/motoristas" element={<Motoristas />} />
          <Route path="/veiculos" element={<Veiculos />} />
          <Route path="/checklists" element={<Checklists />} />
          <Route path="/relatorios" element={<Relatorios />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Layout>
    );
  }

  // Rotas para o motorista
  return (
    <Routes>
      <Route path="/" element={<MotoristaDashboard />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

function AppRoutes() {
  const { token, loading } = useAuth();

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Carregando...</div>;
  }

  return (
    <Routes>
      <Route path="/login" element={!token ? <LoginPage /> : <Navigate to="/" />} />
      <Route path="/register" element={!token ? <RegisterPage /> : <Navigate to="/" />} />
      <Route path="/*" element={token ? <ProtectedRoutes /> : <Navigate to="/login" />} />
    </Routes>
  );
}

import { ThemeProvider } from './components/ThemeProvider';

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <AuthProvider>
        <Router>
          <AppRoutes />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}
