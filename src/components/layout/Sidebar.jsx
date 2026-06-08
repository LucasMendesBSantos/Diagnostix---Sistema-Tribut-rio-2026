import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, FileText, BookOpen, UserCheck, Wallet, BarChart3, LogOut, ChevronRight, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useDiagnostico } from '../../context/DiagnosticoContext';

const nav = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/cliente', icon: Users, label: 'Cadastro do Cliente' },
  { divider: true, label: 'Módulos de Parâmetros' },
  { to: '/fiscal', icon: FileText, label: 'Fiscal & Tributário', badge: '1' },
  { to: '/contabil', icon: BookOpen, label: 'Contábil & Custos', badge: '2' },
  { to: '/pessoal', icon: UserCheck, label: 'Depto. Pessoal', badge: '3' },
  { to: '/financeiro', icon: Wallet, label: 'Financeiro & Split', badge: '4' },
  { divider: true, label: 'Resultado' },
  { to: '/relatorio', icon: BarChart3, label: 'Diagnóstico Final' },
];

export default function Sidebar({ mobile, onClose }) {
  const { logout, user } = useAuth();
  const { completionScore } = useDiagnostico();
  const navigate = useNavigate();
  const score = completionScore();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <aside className={`flex flex-col bg-slate-900 border-r border-slate-800 h-full ${mobile ? 'w-72' : 'w-64'}`}>
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <img src="/logotipo%20Diagnostix%20Grande.png" alt="DiagnostiX" className="h-8 w-auto object-contain rounded-lg flex-shrink-0" />
          <div>
            <p className="text-sm font-bold text-slate-100 leading-none">DiagnostiX</p>
            <p className="text-xs text-blue-400 leading-none mt-0.5">Tributário 2026</p>
          </div>
        </div>
        {mobile && (
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200 p-1">
            <X size={18} />
          </button>
        )}
      </div>

      {/* Progress */}
      <div className="px-4 py-3 border-b border-slate-800">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
          <span>Preenchimento</span>
          <span className="font-medium text-slate-300">{score}%</span>
        </div>
        <div className="w-full bg-slate-800 rounded-full h-1.5">
          <div className="bg-blue-500 h-1.5 rounded-full transition-all duration-500" style={{ width: `${score}%` }} />
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-2 scrollbar-thin">
        {nav.map((item, i) => {
          if (item.divider) return (
            <div key={i} className="px-4 pt-4 pb-1">
              <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider">{item.label}</p>
            </div>
          );
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={mobile ? onClose : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 mx-2 px-3 py-2.5 rounded-lg text-sm transition-all duration-150 group ${
                  isActive
                    ? 'bg-blue-600/20 text-blue-300 border border-blue-600/30'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={16} className={isActive ? 'text-blue-400' : 'text-slate-500 group-hover:text-slate-300'} />
                  <span className="flex-1">{item.label}</span>
                  {item.badge && (
                    <span className={`text-xs w-5 h-5 rounded-full flex items-center justify-center font-medium ${
                      isActive ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-400'
                    }`}>{item.badge}</span>
                  )}
                  {isActive && <ChevronRight size={14} className="text-blue-400" />}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User footer */}
      <div className="border-t border-slate-800 p-3">
        <div className="flex items-center gap-3 px-2 py-2 rounded-lg">
          <div className="w-8 h-8 rounded-full bg-blue-600/20 border border-blue-600/40 flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-bold text-blue-400">{user?.nome?.charAt(0)?.toUpperCase()}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-slate-200 truncate">{user?.nome}</p>
            <p className="text-xs text-slate-500 truncate">{user?.crp || user?.email}</p>
          </div>
          <button onClick={handleLogout} title="Sair" className="text-slate-500 hover:text-red-400 transition-colors p-1">
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </aside>
  );
}
