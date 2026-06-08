import { Menu, Bell, HelpCircle } from 'lucide-react';

const titles = {
  '/dashboard': { title: 'Dashboard', sub: 'Visão geral dos seus diagnósticos' },
  '/cliente': { title: 'Cadastro do Cliente', sub: 'Informações gerais da empresa' },
  '/fiscal': { title: 'Módulo 1 — Fiscal & Tributário', sub: 'Parâmetros fiscais e matriz de faturamento' },
  '/contabil': { title: 'Módulo 2 — Contábil & Custos', sub: 'Créditos de IVA e mix de fornecedores' },
  '/pessoal': { title: 'Módulo 3 — Depto. Pessoal', sub: 'Folha de pagamento e Fator R' },
  '/financeiro': { title: 'Módulo 4 — Financeiro & Split Payment', sub: 'Meios de pagamento e impacto no fluxo de caixa' },
  '/relatorio': { title: 'Diagnóstico Final', sub: 'Análise comparativa e recomendações' },
};

export default function Header({ path, onMenuClick }) {
  const info = titles[path] || { title: 'DiagnostiX', sub: '' };

  return (
    <header className="flex items-center justify-between h-14 px-4 lg:px-6 border-b border-slate-800 bg-slate-950/80 backdrop-blur-sm flex-shrink-0">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="lg:hidden text-slate-400 hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-800">
          <Menu size={20} />
        </button>
        <div>
          <h1 className="text-sm font-semibold text-slate-100 leading-none">{info.title}</h1>
          {info.sub && <p className="text-xs text-slate-500 mt-0.5 hidden sm:block">{info.sub}</p>}
        </div>
      </div>
      <div className="flex items-center gap-1">
        <button className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors">
          <HelpCircle size={18} />
        </button>
        <button className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors relative">
          <Bell size={18} />
        </button>
      </div>
    </header>
  );
}
