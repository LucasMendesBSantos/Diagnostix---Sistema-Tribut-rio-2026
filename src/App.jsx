import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DiagnosticoProvider } from './context/DiagnosticoContext';
import Layout from './components/layout/Layout';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import Dashboard from './pages/Dashboard';
import CadastroCliente from './pages/CadastroCliente';
import ModuloFiscal from './pages/ModuloFiscal';
import ModuloContabil from './pages/ModuloContabil';
import ModuloPessoal from './pages/ModuloPessoal';
import ModuloFinanceiro from './pages/ModuloFinanceiro';
import RelatorioFinal from './pages/RelatorioFinal';

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-500 text-sm">Carregando...</p>
      </div>
    </div>
  );
  return user ? children : <Navigate to="/login" replace />;
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/dashboard" replace /> : children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
      <Route path="/*" element={
        <PrivateRoute>
          <DiagnosticoProvider>
            <Layout>
              <Routes>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/cliente" element={<CadastroCliente />} />
                <Route path="/fiscal" element={<ModuloFiscal />} />
                <Route path="/contabil" element={<ModuloContabil />} />
                <Route path="/pessoal" element={<ModuloPessoal />} />
                <Route path="/financeiro" element={<ModuloFinanceiro />} />
                <Route path="/relatorio" element={<RelatorioFinal />} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </Layout>
          </DiagnosticoProvider>
        </PrivateRoute>
      } />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
