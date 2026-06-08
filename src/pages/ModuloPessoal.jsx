import { useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowLeft, UserCheck, TrendingUp, AlertCircle } from 'lucide-react';
import { useDiagnostico } from '../context/DiagnosticoContext';
import { useAuth } from '../context/AuthContext';
import { saveCliente } from '../utils/storage';
import { formatCurrency, formatPercent } from '../utils/formatters';
import Card from '../components/common/Card';
import Alert from '../components/common/Alert';
import InputMoeda from '../components/common/InputMoeda';

export default function ModuloPessoal() {
  const { pessoal, setPessoal, fiscal, getFormData, clienteAtivo, diagnosticoResult } = useDiagnostico();
  const { user } = useAuth();
  const navigate = useNavigate();

  function upd(field, val) { setPessoal(p => ({ ...p, [field]: val })); }

  const folhaAnual = (Number(pessoal.folhaMensal) || 0) * 12;
  const revenue = Number(fiscal.faturamentoBruto) || 0;
  const fatorR = revenue > 0 ? folhaAnual / revenue : 0;
  const fatorRPerc = fatorR * 100;

  const inssPatronal = (Number(pessoal.folhaMensal) || 0) * 0.20;
  const fgts = (Number(pessoal.folhaMensal) || 0) * 0.08;
  const encargosEstimados = inssPatronal + fgts;

  function handleSave() {
    const formData = getFormData();
    saveCliente(user.id, { id: clienteAtivo, ...formData, diagnosticoResult });
    navigate('/financeiro');
  }

  return (
    <div className="space-y-6">
      {/* Folha */}
      <Card title="Folha de Pagamento" subtitle="Dados brutos de remuneração e encargos trabalhistas">
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <InputMoeda
              label="Total da Folha de Pagamento Bruta (Mensal)"
              value={pessoal.folhaMensal}
              onChange={v => upd('folhaMensal', v)}
              required
              hint="Inclui salários, pró-labore, comissões e benefícios tributáveis"
            />
          </div>
          <InputMoeda
            label="INSS Patronal (Mensal)"
            value={pessoal.encargos}
            onChange={v => upd('encargos', v)}
            hint="Encargos patronais: INSS + FGTS + RAT/FAP"
          />
          <div className="bg-slate-800/50 rounded-xl p-4">
            <p className="text-xs text-slate-500 mb-2">Estimativa de encargos (se não preenchido)</p>
            <p className="text-sm font-bold text-slate-200">{formatCurrency(encargosEstimados)}<span className="text-xs text-slate-500">/mês</span></p>
            <p className="text-xs text-slate-600 mt-1">INSS 20% + FGTS 8% sobre a folha</p>
          </div>
        </div>
      </Card>

      {/* Fator R */}
      <Card title="Cálculo Automático do Fator R" subtitle="Razão entre folha de pagamento e faturamento bruto — Simples Nacional Serviços">
        {revenue === 0 || !pessoal.folhaMensal ? (
          <Alert tipo="info" titulo="Preencha o faturamento e a folha" descricao="Insira o faturamento bruto (Módulo 1) e a folha mensal para calcular o Fator R automaticamente." />
        ) : (
          <div>
            {/* Visual gauge */}
            <div className="mb-6">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-slate-400">Fator R atual</span>
                <span className={`text-xl font-bold ${fatorRPerc >= 28 ? 'text-green-400' : 'text-amber-400'}`}>
                  {formatPercent(fatorRPerc)}
                </span>
              </div>
              <div className="relative w-full h-4 bg-slate-800 rounded-full overflow-hidden">
                <div className="absolute inset-0 flex">
                  <div className="bg-red-500/30" style={{ width: '28%' }} />
                  <div className="bg-green-500/20 flex-1" />
                </div>
                <div
                  className={`absolute top-0 bottom-0 rounded-full transition-all duration-700 ${fatorRPerc >= 28 ? 'bg-green-500' : 'bg-amber-500'}`}
                  style={{ width: `${Math.min(fatorRPerc, 100)}%` }}
                />
                <div className="absolute top-0 bottom-0 w-0.5 bg-white/40" style={{ left: '28%' }} />
              </div>
              <div className="flex justify-between text-xs text-slate-600 mt-1">
                <span>0%</span>
                <span className="text-slate-400">28% (limite)</span>
                <span>100%</span>
              </div>
            </div>

            {/* Cards de resultado */}
            <div className="grid sm:grid-cols-3 gap-3 mb-4">
              <div className="bg-slate-800/60 rounded-xl p-3 text-center">
                <p className="text-xs text-slate-500">Folha Anual</p>
                <p className="text-sm font-bold text-slate-200">{formatCurrency(folhaAnual)}</p>
              </div>
              <div className="bg-slate-800/60 rounded-xl p-3 text-center">
                <p className="text-xs text-slate-500">Faturamento Anual</p>
                <p className="text-sm font-bold text-slate-200">{formatCurrency(revenue)}</p>
              </div>
              <div className={`rounded-xl p-3 text-center border ${fatorRPerc >= 28 ? 'bg-green-500/10 border-green-500/30' : 'bg-amber-500/10 border-amber-500/30'}`}>
                <p className="text-xs text-slate-500">Fator R</p>
                <p className={`text-sm font-bold ${fatorRPerc >= 28 ? 'text-green-400' : 'text-amber-400'}`}>{formatPercent(fatorRPerc)}</p>
              </div>
            </div>

            {fiscal.tipoAtividade === 'servicos' ? (
              fatorRPerc >= 28 ? (
                <Alert
                  tipo="success"
                  titulo="Anexo III — Alíquotas Favoráveis"
                  descricao={`Fator R de ${formatPercent(fatorRPerc)} ≥ 28%. Sua empresa de serviços está enquadrada no Anexo III do Simples Nacional, com alíquotas significativamente menores que o Anexo V.`}
                />
              ) : (
                <Alert
                  tipo="warning"
                  titulo="Anexo V — Alíquotas Elevadas"
                  descricao={`Fator R de ${formatPercent(fatorRPerc)} < 28%. Para migrar para o Anexo III, a folha anual precisaria atingir ${formatCurrency(revenue * 0.28)}/ano (atual: ${formatCurrency(folhaAnual)}).`}
                  sugestao={`Faltam ${formatCurrency(revenue * 0.28 - folhaAnual)}/ano de folha para Fator R ≥ 28%`}
                />
              )
            ) : (
              <Alert tipo="info" titulo="Fator R aplicável apenas a Serviços" descricao="O Fator R impacta o enquadramento nos Anexos III e V do Simples Nacional, exclusivo para empresas prestadoras de serviços." />
            )}
          </div>
        )}
      </Card>

      <div className="flex justify-between">
        <button onClick={() => navigate('/contabil')} className="btn-secondary flex items-center gap-2">
          <ArrowLeft size={16} /> Voltar
        </button>
        <button onClick={handleSave} className="btn-primary flex items-center gap-2">
          Salvar e avançar <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
