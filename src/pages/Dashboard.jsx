import { useNavigate } from 'react-router-dom';
import { Users, Plus, FileText, TrendingUp, BarChart3, ArrowRight, Trash2, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useDiagnostico } from '../context/DiagnosticoContext';
import { getClientes, deleteCliente } from '../utils/storage';
import { formatCurrency } from '../utils/formatters';
import { useState, useEffect } from 'react';
import { StatCard } from '../components/common/Card';

export default function Dashboard() {
  const { user } = useAuth();
  const { loadClienteData, resetAll } = useDiagnostico();
  const navigate = useNavigate();
  const [clientes, setClientes] = useState([]);

  useEffect(() => {
    setClientes(getClientes(user.id));
  }, [user.id]);

  function handleNovo() {
    resetAll();
    navigate('/cliente');
  }

  function handleAbrir(c) {
    loadClienteData(c);
    navigate('/cliente');
  }

  function handleDelete(e, id) {
    e.stopPropagation();
    if (confirm('Excluir este diagnóstico?')) {
      deleteCliente(id);
      setClientes(getClientes(user.id));
    }
  }

  const concluidos = clientes.filter(c => c.diagnosticoResult).length;

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="card bg-gradient-to-r from-blue-900/30 to-slate-900 border-blue-800/40">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-100">
              Olá, {user?.nome?.split(' ')[0]} 👋
            </h2>
            <p className="text-slate-400 text-sm mt-1">
              Plataforma de Diagnóstico — Reforma Tributária 2026 | IVA Dual (CBS + IBS)
            </p>
          </div>
          <button onClick={handleNovo} className="btn-primary flex items-center gap-2 flex-shrink-0">
            <Plus size={16} /> Novo Diagnóstico
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Clientes Cadastrados" value={clientes.length} icon={Users} color="blue" sub="diagnósticos criados" />
        <StatCard label="Diagnósticos Concluídos" value={concluidos} icon={BarChart3} color="green" sub="com relatório gerado" />
        <StatCard label="Pendentes" value={clientes.length - concluidos} icon={Clock} color="amber" sub="aguardando dados" />
        <StatCard label="Alíquota IVA 2026" value="26,5%" icon={TrendingUp} color="purple" sub="CBS + IBS estimado" />
      </div>

      {/* Info banner */}
      <div className="grid sm:grid-cols-3 gap-3">
        {[
          { label: 'CBS substitui', value: 'PIS + COFINS', color: 'blue', desc: 'Contribuição sobre Bens e Serviços' },
          { label: 'IBS substitui', value: 'ICMS + ISS', color: 'cyan', desc: 'Imposto sobre Bens e Serviços' },
          { label: 'Split Payment', value: 'Automático', color: 'purple', desc: 'Recolhimento via Pix e Cartão' },
        ].map(item => (
          <div key={item.label} className="card border-slate-800 flex items-center gap-3">
            <div className={`w-2 h-12 rounded-full bg-${item.color}-500 flex-shrink-0`} />
            <div>
              <p className="text-xs text-slate-500">{item.label}</p>
              <p className={`text-base font-bold text-${item.color}-400`}>{item.value}</p>
              <p className="text-xs text-slate-500">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Clientes list */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="section-title"><Users size={18} className="text-blue-400" /> Diagnósticos Recentes</h3>
          {clientes.length > 0 && (
            <button onClick={handleNovo} className="btn-ghost flex items-center gap-1.5 text-xs">
              <Plus size={14} /> Novo
            </button>
          )}
        </div>

        {clientes.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center mx-auto mb-4">
              <FileText size={28} className="text-slate-600" />
            </div>
            <p className="text-slate-300 font-medium">Nenhum diagnóstico ainda</p>
            <p className="text-slate-500 text-sm mt-1 mb-4">Comece cadastrando seu primeiro cliente</p>
            <button onClick={handleNovo} className="btn-primary flex items-center gap-2 mx-auto">
              <Plus size={16} /> Iniciar Diagnóstico
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {clientes.map(c => (
              <div
                key={c.id}
                onClick={() => handleAbrir(c)}
                className="flex items-center justify-between p-4 rounded-xl bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 hover:border-slate-600 cursor-pointer transition-all group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-600/30 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-blue-400">{(c.cliente?.nomeEmpresa || 'E').charAt(0)}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-100 truncate">
                      {c.cliente?.nomeEmpresa || 'Empresa sem nome'}
                    </p>
                    <div className="flex items-center gap-2 flex-wrap">
                      {c.cliente?.cnpj && <span className="text-xs text-slate-500">{c.cliente.cnpj}</span>}
                      {c.fiscal?.faturamentoBruto && (
                        <span className="text-xs text-slate-500">
                          {formatCurrency(c.fiscal.faturamentoBruto)}/ano
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className={`badge ${c.diagnosticoResult ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'}`}>
                    {c.diagnosticoResult ? 'Concluído' : 'Pendente'}
                  </span>
                  <button onClick={e => handleDelete(e, c.id)} className="text-slate-600 hover:text-red-400 p-1.5 rounded-lg hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all">
                    <Trash2 size={14} />
                  </button>
                  <ArrowRight size={14} className="text-slate-600 group-hover:text-slate-400 transition-colors" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
