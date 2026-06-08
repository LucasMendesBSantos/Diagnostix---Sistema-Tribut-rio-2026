import { useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowLeft, BookOpen, Info } from 'lucide-react';
import { useDiagnostico } from '../context/DiagnosticoContext';
import { useAuth } from '../context/AuthContext';
import { saveCliente } from '../utils/storage';
import { formatCurrency } from '../utils/formatters';
import Card from '../components/common/Card';
import Alert from '../components/common/Alert';
import InputMoeda from '../components/common/InputMoeda';
import { PercentGroup } from '../components/common/InputPercentual';

export default function ModuloContabil() {
  const { contabil, setContabil, getFormData, clienteAtivo, diagnosticoResult } = useDiagnostico();
  const { user } = useAuth();
  const navigate = useNavigate();

  function upd(field, val) { setContabil(p => ({ ...p, [field]: val })); }
  function updPct(key, val) { setContabil(p => ({ ...p, [key]: val })); }

  const fornecTotal = (Number(contabil.fornecLucro) || 0) + (Number(contabil.fornecSimples) || 0);
  const fornecValid = Math.abs(fornecTotal - 100) < 0.5;

  const creditoPleno = (Number(contabil.comprasMensal) || 0) * 12 * (Number(contabil.fornecLucro) || 0) / 100 * 0.265;
  const creditoReduzido = (Number(contabil.comprasMensal) || 0) * 12 * (Number(contabil.fornecSimples) || 0) / 100 * 0.265 * 0.3;
  const creditoTotal = creditoPleno + creditoReduzido;

  function handleSave() {
    const formData = getFormData();
    saveCliente(user.id, { id: clienteAtivo, ...formData, diagnosticoResult });
    navigate('/pessoal');
  }

  return (
    <div className="space-y-6">
      {/* Fornecedores */}
      <Card title="Mix de Fornecedores por Regime" subtitle="Define o crédito de IVA aproveitável nas compras">
        <PercentGroup
          values={contabil}
          onChange={updPct}
          fields={[
            { key: 'fornecLucro', label: 'Fornecedores do Lucro Real / Lucro Presumido', hint: 'Gera crédito integral de IVA (26,5% sobre o valor da compra)' },
            { key: 'fornecSimples', label: 'Fornecedores do Simples Nacional', hint: 'Gera crédito reduzido de IVA (~30% do crédito cheio)' },
          ]}
        />

        {/* Crédito projetado */}
        {Number(contabil.comprasMensal) > 0 && fornecValid && (
          <div className="mt-4 grid sm:grid-cols-3 gap-3">
            <div className="bg-slate-800/60 rounded-xl p-3 text-center">
              <p className="text-xs text-slate-500 mb-1">Crédito IVA Cheio (anual)</p>
              <p className="text-sm font-bold text-green-400">{formatCurrency(creditoPleno)}</p>
              <p className="text-xs text-slate-600">Fornec. Lucro Real/Presumido</p>
            </div>
            <div className="bg-slate-800/60 rounded-xl p-3 text-center">
              <p className="text-xs text-slate-500 mb-1">Crédito IVA Reduzido (anual)</p>
              <p className="text-sm font-bold text-amber-400">{formatCurrency(creditoReduzido)}</p>
              <p className="text-xs text-slate-600">Fornec. Simples Nacional</p>
            </div>
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-3 text-center">
              <p className="text-xs text-blue-400 mb-1">Total Crédito IVA (anual)</p>
              <p className="text-sm font-bold text-blue-300">{formatCurrency(creditoTotal)}</p>
              <p className="text-xs text-slate-600">Estimativa pós-reforma</p>
            </div>
          </div>
        )}
      </Card>

      {/* Compras e despesas */}
      <Card title="Volume de Compras e Despesas" subtitle="Base de cálculo para os créditos de IVA">
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <InputMoeda
              label="Total de Compras de Mercadorias / Insumos (Mensal)"
              value={contabil.comprasMensal}
              onChange={v => upd('comprasMensal', v)}
              required
              hint="Base principal para cálculo dos créditos de IVA"
            />
          </div>
          <InputMoeda
            label="Despesas com Locação de Imóveis / Bens Móveis (Mensal)"
            value={contabil.locacaoMensal}
            onChange={v => upd('locacaoMensal', v)}
            hint="Locações que podem gerar crédito de IVA"
          />
          <InputMoeda
            label="Investimento Anual em Ativo Imobilizado"
            value={contabil.investimentoImobilizado}
            onChange={v => upd('investimentoImobilizado', v)}
            hint="Máquinas, equipamentos e veículos — geram crédito de IVA parcelado"
          />
          <div className="sm:col-span-2">
            <InputMoeda
              label="Volume Anual de Compras de Insumos com Alíquota Zero / Isentos"
              value={contabil.comprasIsento}
              onChange={v => upd('comprasIsento', v)}
              hint="Compras de cesta básica, medicamentos e insumos agropecuários — não geram crédito de IVA"
            />
          </div>
        </div>
      </Card>

      {/* Contextualização */}
      <div className="card border-slate-800/50 bg-slate-900/50">
        <div className="flex gap-3">
          <Info size={18} className="text-blue-400 flex-shrink-0 mt-0.5" />
          <div className="space-y-2 text-xs text-slate-400">
            <p><strong className="text-slate-300">Crédito de IVA (CBS + IBS):</strong> No novo sistema, as empresas terão direito a crédito do IVA pago nas entradas (compras, locações, ativo imobilizado), abatendo do IVA devido nas saídas.</p>
            <p><strong className="text-slate-300">Fornecedores do Simples:</strong> Geram crédito reduzido (cerca de 30% do crédito cheio), pois recolhem DAS simplificado sem separação de CBS/IBS.</p>
            <p><strong className="text-slate-300">Ativo Imobilizado:</strong> O crédito de IVA sobre imobilizados poderá ser aproveitado em 48 parcelas mensais.</p>
          </div>
        </div>
      </div>

      <div className="flex justify-between">
        <button onClick={() => navigate('/fiscal')} className="btn-secondary flex items-center gap-2">
          <ArrowLeft size={16} /> Voltar
        </button>
        <button onClick={handleSave} className="btn-primary flex items-center gap-2">
          Salvar e avançar <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
