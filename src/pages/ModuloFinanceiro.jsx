import { useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowLeft, Wallet, Info } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useDiagnostico } from '../context/DiagnosticoContext';
import { useAuth } from '../context/AuthContext';
import { saveCliente } from '../utils/storage';
import { formatCurrency } from '../utils/formatters';
import Card from '../components/common/Card';
import Alert from '../components/common/Alert';
import { PercentGroup } from '../components/common/InputPercentual';

const PIE_COLORS = ['#3b82f6', '#0ea5e9', '#64748b'];

export default function ModuloFinanceiro() {
  const { financeiro, setFinanceiro, fiscal, getFormData, clienteAtivo, diagnosticoResult } = useDiagnostico();
  const { user } = useAuth();
  const navigate = useNavigate();

  function upd(field, val) { setFinanceiro(p => ({ ...p, [field]: val })); }
  function updPct(key, val) { setFinanceiro(p => ({ ...p, [key]: val })); }

  const revenue = Number(fiscal.faturamentoBruto) || 0;
  const pixCartao = Number(financeiro.pixCartao) || 0;
  const boleto = Number(financeiro.boleto) || 0;
  const dinheiro = Number(financeiro.dinheiro) || 0;
  const total = pixCartao + boleto + dinheiro;
  const isValid = Math.abs(total - 100) < 0.5;

  // Split payment estimatives
  const ivaRate = 0.265;
  const monthly = revenue / 12;
  const splitInstantMensal = (pixCartao / 100) * monthly * ivaRate;
  const splitDeferidoMensal = (boleto / 100) * monthly * ivaRate;
  const pmr = Number(financeiro.pmr) || 30;
  const pmp = Number(financeiro.pmp) || 30;
  const capitalGiro = ((pixCartao + boleto) / 100) * revenue * ivaRate * (pmr / 365);
  const ciclo = pmr - pmp;

  const pieData = [
    { name: 'Pix / Cartão', value: pixCartao, color: '#3b82f6' },
    { name: 'Boleto / Marketplace', value: boleto, color: '#0ea5e9' },
    { name: 'Dinheiro / Transferência', value: dinheiro, color: '#64748b' },
  ].filter(d => d.value > 0);

  function handleSave() {
    const formData = getFormData();
    saveCliente(user.id, { id: clienteAtivo, ...formData, diagnosticoResult });
    navigate('/relatorio');
  }

  return (
    <div className="space-y-6">
      {/* Mix de recebimento */}
      <Card title="Volumetria por Meios de Recebimento" subtitle="Percentuais devem somar 100% — define exposição ao Split Payment">
        <div className="grid lg:grid-cols-2 gap-6">
          <div>
            <PercentGroup
              values={financeiro}
              onChange={updPct}
              fields={[
                { key: 'pixCartao', label: 'Pix ou Cartão de Crédito/Débito', hint: 'Split Payment instantâneo na liquidação — impacto imediato no capital de giro' },
                { key: 'boleto', label: 'Boleto Bancário ou Marketplace', hint: 'Split Payment na liquidação do boleto — prazo de 1 a 3 dias úteis' },
                { key: 'dinheiro', label: 'Dinheiro / Transferência Direta / Permuta', hint: 'Recolhimento tradicional pelo contribuinte — sem antecipação automática' },
              ]}
            />
          </div>
          {pieData.length > 0 && (
            <div className="flex flex-col items-center">
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} dataKey="value" paddingAngle={3}>
                    {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip formatter={(v) => [`${v}%`]} contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#e2e8f0', fontSize: '12px' }} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </Card>

      {/* PMR / PMP */}
      <Card title="Prazos Financeiros" subtitle="Indicadores para análise do ciclo financeiro e capital de giro">
        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="label">Prazo Médio de Recebimento (PMR)</label>
            <div className="relative">
              <input type="number" min={0} max={365} value={financeiro.pmr} onChange={e => upd('pmr', e.target.value)} placeholder="30" className="input-base pr-14" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">dias</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">Tempo médio até receber das vendas</p>
          </div>
          <div>
            <label className="label">Prazo Médio de Pagamento (PMP)</label>
            <div className="relative">
              <input type="number" min={0} max={365} value={financeiro.pmp} onChange={e => upd('pmp', e.target.value)} placeholder="30" className="input-base pr-14" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">dias</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">Tempo médio para pagar fornecedores</p>
          </div>
          <div className={`rounded-xl p-4 border flex flex-col justify-center ${ciclo > 0 ? 'bg-amber-500/10 border-amber-500/30' : 'bg-green-500/10 border-green-500/30'}`}>
            <p className="text-xs text-slate-400">Ciclo Financeiro</p>
            <p className={`text-2xl font-bold ${ciclo > 0 ? 'text-amber-400' : 'text-green-400'}`}>{ciclo} dias</p>
            <p className="text-xs text-slate-500">{ciclo > 0 ? 'PMR > PMP (risco de caixa)' : 'PMP ≥ PMR (favorável)'}</p>
          </div>
        </div>
      </Card>

      {/* ERP */}
      <Card title="Sistema de Emissão / ERP" subtitle="Análise de prontidão tecnológica para o Split Payment">
        <div>
          <label className="label">ERP / Sistema atual do cliente</label>
          <input type="text" value={financeiro.erpSistema} onChange={e => upd('erpSistema', e.target.value)} placeholder="Ex: TOTVS Protheus, SAP, Omie, Netsuite, Planilha..." className="input-base" />
          <p className="text-xs text-slate-500 mt-1.5">Será avaliado no diagnóstico se o sistema atual suporta emissão de NF-e com campos de Split Payment e integração com a API do Comitê Gestor do IBS.</p>
        </div>
      </Card>

      {/* Impacto Split Payment */}
      {revenue > 0 && isValid && (
        <Card title="Simulação de Impacto — Split Payment" subtitle="Estimativa de recolhimento automático de IVA por modalidade">
          <div className="grid sm:grid-cols-3 gap-3 mb-4">
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-3 text-center">
              <p className="text-xs text-blue-400/80">Retenção Instantânea (Pix/Cartão)</p>
              <p className="text-lg font-bold text-blue-300">{formatCurrency(splitInstantMensal)}</p>
              <p className="text-xs text-slate-500">por mês</p>
            </div>
            <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-xl p-3 text-center">
              <p className="text-xs text-cyan-400/80">Retenção na Liquidação (Boleto)</p>
              <p className="text-lg font-bold text-cyan-300">{formatCurrency(splitDeferidoMensal)}</p>
              <p className="text-xs text-slate-500">por mês</p>
            </div>
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-center">
              <p className="text-xs text-red-400/80">Capital de Giro Imobilizado</p>
              <p className="text-lg font-bold text-red-300">{formatCurrency(capitalGiro)}</p>
              <p className="text-xs text-slate-500">estimativa anual</p>
            </div>
          </div>
          {pixCartao > 60 && (
            <Alert tipo="warning" titulo="Alta exposição ao Split Payment Automático" descricao={`Com ${pixCartao}% dos recebimentos via Pix/Cartão, a empresa terá retenção automática de IVA de ~${formatCurrency(splitInstantMensal)}/mês, exigindo maior capital de giro para honrar compromissos.`} sugestao="Revise PMP junto a fornecedores para reduzir o ciclo financeiro" />
          )}
        </Card>
      )}

      {/* Contexto regulatório */}
      <div className="card border-slate-800/50">
        <div className="flex gap-3">
          <Info size={18} className="text-blue-400 flex-shrink-0 mt-0.5" />
          <div className="space-y-1.5 text-xs text-slate-400">
            <p><strong className="text-slate-300">Split Payment Automático (Pix/Cartão):</strong> O imposto é retido na fonte pelo intermediador financeiro no momento da liquidação, transferido diretamente ao Tesouro Nacional sem passar pela empresa.</p>
            <p><strong className="text-slate-300">Split Payment Diferido (Boleto):</strong> A retenção ocorre na liquidação do boleto pelo banco. Prazos de 1 a 3 dias úteis após o pagamento do cliente.</p>
            <p><strong className="text-slate-300">Vigência:</strong> Implementação progressiva entre 2026 (CBS) e 2033 (IBS pleno). O Split Payment piloto começa em 2026 para grandes contribuintes.</p>
          </div>
        </div>
      </div>

      <div className="flex justify-between">
        <button onClick={() => navigate('/pessoal')} className="btn-secondary flex items-center gap-2">
          <ArrowLeft size={16} /> Voltar
        </button>
        <button onClick={handleSave} className="btn-primary flex items-center gap-2">
          Gerar Diagnóstico <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
