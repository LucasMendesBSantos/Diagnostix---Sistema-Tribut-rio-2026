import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, RefreshCw, CheckCircle, TrendingDown, TrendingUp } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';
import { useDiagnostico } from '../context/DiagnosticoContext';
import { useAuth } from '../context/AuthContext';
import { saveCliente } from '../utils/storage';
import { runDiagnostico } from '../utils/calculations';
import { formatCurrency, formatPercent, formatShortCurrency } from '../utils/formatters';
import Card from '../components/common/Card';
import Alert from '../components/common/Alert';

const REGIME_COLORS = { 'Simples Nacional': '#6366f1', 'Lucro Presumido': '#0ea5e9', 'Lucro Real': '#10b981' };

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-3 text-xs shadow-xl">
      <p className="font-semibold text-slate-200 mb-2">{label}</p>
      {payload.map(p => (
        <div key={p.dataKey} className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: p.fill }} />
          <span className="text-slate-400">{p.name}:</span>
          <span className="text-slate-200 font-medium">
            {p.dataKey.toLowerCase().includes('perc') ? `${Number(p.value).toFixed(1)}%` : formatShortCurrency(p.value)}
          </span>
        </div>
      ))}
    </div>
  );
};

export default function RelatorioFinal() {
  const { getFormData, setDiagnosticoResult, diagnosticoResult, clienteAtivo, cliente, fiscal } = useDiagnostico();
  const { user } = useAuth();
  const navigate = useNavigate();
  const reportRef = useRef(null);

  useEffect(() => {
    const formData = getFormData();
    if (!formData.fiscal.faturamentoBruto) return;
    const result = runDiagnostico(formData);
    setDiagnosticoResult(result);
    if (clienteAtivo) {
      saveCliente(user.id, { id: clienteAtivo, ...formData, diagnosticoResult: result });
    }
  }, []);

  const result = diagnosticoResult;

  if (!result) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 flex items-center justify-center mx-auto mb-4">
          <RefreshCw size={28} className="text-amber-400" />
        </div>
        <p className="text-slate-300 font-medium text-lg">Dados insuficientes para o diagnóstico</p>
        <p className="text-slate-500 text-sm mt-2 mb-6">Preencha pelo menos o Módulo 1 (Fiscal) para gerar o diagnóstico.</p>
        <button onClick={() => navigate('/fiscal')} className="btn-primary">Ir para Módulo Fiscal</button>
      </div>
    );
  }

  // Dados para gráficos
  const barDataCarga = result.comparativo
    .filter(r => r.disponivel)
    .map(r => ({
      regime: r.regime.replace('Simples Nacional', 'Simples').replace('Lucro ', 'L. '),
      'Carga Atual (%)': parseFloat((r.cargaAtual || 0).toFixed(2)),
      'Carga Reformada (%)': parseFloat((r.cargaReformada || 0).toFixed(2)),
    }));

  const barDataTotal = result.comparativo
    .filter(r => r.disponivel && r.totalAtual !== null)
    .map(r => ({
      regime: r.regime.replace('Simples Nacional', 'Simples').replace('Lucro ', 'L. '),
      'Tributos Atuais': Math.round(r.totalAtual || 0),
      'Tributos Pós-Reforma': Math.round(r.totalReformado || 0),
    }));

  const splitPieData = [
    { name: 'Split Pix/Cartão', value: Number(fiscal.pixCartao) || 0, color: '#3b82f6' },
    { name: 'Split Boleto', value: Number(fiscal.boleto) || 0, color: '#0ea5e9' },
    { name: 'Recolhimento Trad.', value: Number(fiscal.dinheiro) || 0, color: '#64748b' },
  ].filter(d => d.value > 0);

  function handlePrint() {
    window.print();
  }

  const recomendacaoColor = result.recomendacao.includes('Simples') ? 'indigo'
    : result.recomendacao.includes('Híbrido') ? 'purple'
    : result.recomendacao.includes('Presumido') ? 'sky'
    : 'emerald';

  return (
    <div ref={reportRef} className="space-y-6">
      {/* Cabeçalho */}
      <div className="card bg-gradient-to-r from-slate-900 to-slate-800 border-slate-700">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Diagnóstico Tributário — Reforma 2026</p>
            <h2 className="text-2xl font-bold text-slate-100">{cliente.nomeEmpresa || 'Empresa'}</h2>
            <p className="text-slate-400 text-sm mt-0.5">{cliente.cnpj && `CNPJ: ${cliente.cnpj} | `}{cliente.cidade && `${cliente.cidade}/${cliente.estado}`}</p>
          </div>
          <div className="flex gap-2 no-print">
            <button onClick={() => navigate('/financeiro')} className="btn-ghost flex items-center gap-1.5 text-xs">
              <ArrowLeft size={14} /> Editar
            </button>
            <button onClick={handlePrint} className="btn-primary flex items-center gap-2 text-xs">
              <Download size={14} /> Gerar PDF
            </button>
          </div>
        </div>
      </div>

      {/* Recomendação principal */}
      <div className={`card border-${recomendacaoColor}-500/40 bg-${recomendacaoColor}-500/5`}>
        <div className="flex items-start gap-4">
          <div className={`w-12 h-12 rounded-xl bg-${recomendacaoColor}-500/20 flex items-center justify-center flex-shrink-0`}>
            <CheckCircle size={24} className={`text-${recomendacaoColor}-400`} />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">Enquadramento Recomendado</p>
            <h3 className={`text-xl font-bold text-${recomendacaoColor}-300`}>{result.recomendacao}</h3>
            <p className="text-sm text-slate-400 mt-2 leading-relaxed">{result.justificativa}</p>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Faturamento Anual', value: formatShortCurrency(result.revenue), sub: 'Base de cálculo', icon: '💰' },
          { label: 'Fator R', value: formatPercent(result.fatorR * 100), sub: result.fatorR >= 0.28 ? 'Anexo III' : 'Anexo V', icon: '📊' },
          { label: 'Exposição B2B', value: formatPercent(result.totalB2B), sub: result.isB2BMajority ? 'Maioria B2B' : 'Maioria B2C', icon: '🏢' },
          { label: 'IVA Dual Estimado', value: '26,5%', sub: 'CBS + IBS 2026', icon: '⚖️' },
        ].map(kpi => (
          <div key={kpi.label} className="card text-center">
            <span className="text-2xl">{kpi.icon}</span>
            <p className="text-xs text-slate-500 mt-2">{kpi.label}</p>
            <p className="text-lg font-bold text-slate-100 mt-0.5">{kpi.value}</p>
            <p className="text-xs text-slate-500">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* Alertas */}
      {result.alertas.length > 0 && (
        <Card title="Pontos de Atenção e Oportunidades">
          <div className="space-y-3">
            {result.alertas.map((a, i) => (
              <Alert key={i} tipo={a.tipo} titulo={a.titulo} descricao={a.descricao} sugestao={a.sugestao} />
            ))}
          </div>
        </Card>
      )}

      {/* Gráficos */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Carga Tributária % */}
        <Card title="Carga Tributária Comparativa" subtitle="Percentual sobre a receita bruta — Atual vs. Pós-Reforma 2026">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={barDataCarga} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="regime" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={v => `${v}%`} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }} />
              <Bar dataKey="Carga Atual (%)" fill="#475569" radius={[4,4,0,0]} />
              <Bar dataKey="Carga Reformada (%)" fill="#3b82f6" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Valor absoluto */}
        <Card title="Tributos Anuais Estimados" subtitle="Valor total em R$ — Regime atual vs. Pós-Reforma">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={barDataTotal} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="regime" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={v => formatShortCurrency(v)} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }} />
              <Bar dataKey="Tributos Atuais" fill="#475569" radius={[4,4,0,0]} />
              <Bar dataKey="Tributos Pós-Reforma" fill="#0ea5e9" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Tabela comparativa */}
      <Card title="Tabela Comparativa de Regimes" subtitle="Análise detalhada de carga tributária estimada pós-Reforma 2026">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800">
                <th className="text-left py-3 px-3 text-slate-400 font-medium text-xs">Regime</th>
                <th className="text-right py-3 px-3 text-slate-400 font-medium text-xs">Carga Atual</th>
                <th className="text-right py-3 px-3 text-slate-400 font-medium text-xs">Carga Pós-Reforma</th>
                <th className="text-right py-3 px-3 text-slate-400 font-medium text-xs">Tributo Anual Est.</th>
                <th className="text-right py-3 px-3 text-slate-400 font-medium text-xs">Variação</th>
                <th className="text-center py-3 px-3 text-slate-400 font-medium text-xs">Status</th>
              </tr>
            </thead>
            <tbody>
              {result.comparativo.map((r, i) => {
                const variacao = (r.totalReformado || 0) - (r.totalAtual || 0);
                const isRecomendado = result.recomendacao.toLowerCase().includes(r.regime.toLowerCase().split(' ')[0]);
                return (
                  <tr key={i} className={`border-b border-slate-800/50 transition-colors ${!r.disponivel ? 'opacity-40' : ''} ${isRecomendado ? 'bg-blue-500/5' : ''}`}>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ background: r.cor }} />
                        <span className={`font-medium ${isRecomendado ? 'text-blue-300' : 'text-slate-300'}`}>{r.regime}</span>
                        {isRecomendado && <span className="badge bg-blue-500/20 text-blue-400 border border-blue-500/30 text-xs">Recomendado</span>}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right text-slate-400 text-xs">{r.cargaAtual != null ? `${r.cargaAtual.toFixed(1)}%` : '—'}</td>
                    <td className="py-3 px-3 text-right font-medium text-slate-200 text-xs">{r.cargaReformada != null ? `${r.cargaReformada.toFixed(1)}%` : '—'}</td>
                    <td className="py-3 px-3 text-right text-slate-300 text-xs">{r.totalReformado != null ? formatCurrency(r.totalReformado) : '—'}</td>
                    <td className="py-3 px-3 text-right text-xs">
                      {variacao !== 0 && r.totalAtual != null ? (
                        <span className={`flex items-center justify-end gap-1 font-medium ${variacao < 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {variacao < 0 ? <TrendingDown size={12} /> : <TrendingUp size={12} />}
                          {formatCurrency(Math.abs(variacao))}
                        </span>
                      ) : '—'}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className={`badge text-xs ${r.disponivel ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-slate-700 text-slate-500'}`}>
                        {r.disponivel ? 'Disponível' : 'Inelegível'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Split Payment detail */}
      {result.splitCalc && (
        <div className="grid lg:grid-cols-2 gap-6">
          <Card title="Impacto Split Payment — Fluxo de Caixa" subtitle="Retenção automática de IVA por modalidade de recebimento">
            <div className="space-y-3">
              {[
                { label: 'Retenção Pix/Cartão (mensal)', value: result.splitCalc.pixCartaoMensal, color: 'blue' },
                { label: 'Retenção Boleto (mensal)', value: result.splitCalc.boletoMensal, color: 'cyan' },
                { label: 'Total Split Payment (anual)', value: result.splitCalc.totalSplitAnual, color: 'purple' },
                { label: 'Capital de Giro Imobilizado', value: result.splitCalc.capitalGiroImpacto, color: 'red' },
                { label: 'Custo Financeiro (Selic 10,5%)', value: result.splitCalc.custoFinanceiroAnual, color: 'amber' },
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between py-2 border-b border-slate-800/50">
                  <span className="text-xs text-slate-400">{item.label}</span>
                  <span className={`text-sm font-bold text-${item.color}-400`}>{formatCurrency(item.value)}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Análise LP pós-reforma */}
          <Card title="Detalhamento — Lucro Presumido Pós-Reforma" subtitle="Composição da carga tributária estimada">
            {result.lpCalc && (
              <div className="space-y-2">
                {[
                  { label: 'IRPJ', value: result.lpCalc.reformado.IRPJ, color: 'slate' },
                  { label: 'CSLL', value: result.lpCalc.reformado.CSLL, color: 'slate' },
                  { label: 'CBS (federal)', value: result.lpCalc.reformado.CBS, color: 'blue' },
                  { label: 'IBS (estadual/municipal)', value: result.lpCalc.reformado.IBS, color: 'cyan' },
                  { label: '(-) Crédito IVA nas entradas', value: -result.lpCalc.reformado.creditoIVA, color: 'green' },
                ].map(item => (
                  <div key={item.label} className="flex items-center justify-between py-1.5 border-b border-slate-800/40">
                    <span className="text-xs text-slate-400">{item.label}</span>
                    <span className={`text-xs font-medium ${item.value < 0 ? 'text-green-400' : 'text-slate-300'}`}>
                      {formatCurrency(Math.abs(item.value))} {item.value < 0 ? '(crédito)' : ''}
                    </span>
                  </div>
                ))}
                <div className="flex items-center justify-between py-2 mt-1 border-t border-slate-700">
                  <span className="text-sm font-semibold text-slate-300">Total Estimado</span>
                  <span className="text-sm font-bold text-blue-300">{formatCurrency(result.lpCalc.reformado.total)}</span>
                </div>
                <p className="text-xs text-slate-500 mt-2">Carga efetiva: {formatPercent(result.lpCalc.cargaReformada * 100)} sobre o faturamento</p>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Fator R e Simples */}
      {result.simplesCalc && (
        <Card title="Análise Simples Nacional" subtitle="Detalhamento do enquadramento e Fator R">
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="bg-slate-800/50 rounded-xl p-4">
              <p className="text-xs text-slate-500 mb-1">Fator R Calculado</p>
              <p className={`text-xl font-bold ${result.fatorR >= 0.28 ? 'text-green-400' : 'text-amber-400'}`}>{formatPercent(result.fatorR * 100)}</p>
              <p className="text-xs text-slate-600 mt-0.5">Folha ÷ Faturamento (anual)</p>
            </div>
            <div className="bg-slate-800/50 rounded-xl p-4">
              <p className="text-xs text-slate-500 mb-1">Anexo do Simples</p>
              <p className="text-xl font-bold text-indigo-400">Anexo {result.simplesAnexo}</p>
              <p className="text-xs text-slate-600 mt-0.5">{result.simplesAnexo === 'III' ? 'Fator R ≥ 28%' : result.simplesAnexo === 'V' ? 'Fator R < 28%' : 'Comércio/Indústria'}</p>
            </div>
            <div className="bg-slate-800/50 rounded-xl p-4">
              <p className="text-xs text-slate-500 mb-1">Alíquota Efetiva Simples</p>
              <p className="text-xl font-bold text-indigo-400">{formatPercent(result.simplesCalc.aliqEfetiva * 100)}</p>
              <p className="text-xs text-slate-600 mt-0.5">Tributo: {formatCurrency(result.simplesCalc.totalTax)}/ano</p>
            </div>
          </div>
        </Card>
      )}

      {/* Rodapé */}
      <div className="card border-slate-800/30 text-center">
        <p className="text-xs text-slate-600">
          Relatório gerado em {new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })} • DiagnostiX Tributário 2026
        </p>
        <p className="text-xs text-slate-700 mt-1">
          Este diagnóstico tem caráter estimativo com base nas alíquotas previstas na LC 214/2024 e PEC da Reforma Tributária. Consulte um especialista para planejamento definitivo.
        </p>
      </div>

      <div className="flex justify-between no-print pb-6">
        <button onClick={() => navigate('/financeiro')} className="btn-secondary flex items-center gap-2">
          <ArrowLeft size={16} /> Editar dados
        </button>
        <button onClick={handlePrint} className="btn-primary flex items-center gap-2">
          <Download size={16} /> Exportar PDF
        </button>
      </div>
    </div>
  );
}
