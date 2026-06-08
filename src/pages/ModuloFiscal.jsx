import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Plus, Trash2, ArrowRight, Info } from 'lucide-react';
import { useDiagnostico } from '../context/DiagnosticoContext';
import { useAuth } from '../context/AuthContext';
import { saveCliente } from '../utils/storage';
import Card from '../components/common/Card';
import Alert from '../components/common/Alert';
import InputMoeda from '../components/common/InputMoeda';
import InputPercentual, { PercentGroup } from '../components/common/InputPercentual';

const regimeDiferenciado = [
  { key: 'aliqZero', label: 'Alíquota Zero', desc: 'Cesta Básica Nacional, medicamentos essenciais' },
  { key: 'reduzida60', label: 'Redução de 60%', desc: 'Saúde, Educação, Agropecuária, Transporte' },
  { key: 'reduzida30', label:  'Redução de 30%', desc: 'Profissões intelectuais regulamentadas' },
  { key: 'seletivo', label: 'Imposto Seletivo', desc: 'Cigarros, bebidas alcoólicas, veículos, apostas' },
];

export default function ModuloFiscal() {
  const { fiscal, setFiscal, getFormData, clienteAtivo, diagnosticoResult } = useDiagnostico();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [errors, setErrors] = useState({});

  function upd(field, val) { setFiscal(p => ({ ...p, [field]: val })); }

  function updPercent(key, val) {
    setFiscal(p => ({ ...p, [key]: val }));
  }

  const b2bTotal = (Number(fiscal.vendaB2BComercial) || 0) + (Number(fiscal.vendaB2BSimples) || 0) + (Number(fiscal.vendaB2C) || 0);
  const b2bValid = Math.abs(b2bTotal - 100) < 0.5;

  // NCM items
  function addNcm() {
    setFiscal(p => ({
      ...p,
      ncmItems: [...(p.ncmItems || []), { ncm: '', descricao: '', perc: '', regimes: {} }],
    }));
  }

  function removeNcm(i) {
    setFiscal(p => ({ ...p, ncmItems: p.ncmItems.filter((_, idx) => idx !== i) }));
  }

  function updateNcm(i, field, val) {
    setFiscal(p => {
      const items = [...(p.ncmItems || [])];
      items[i] = { ...items[i], [field]: val };
      return { ...p, ncmItems: items };
    });
  }

  function updateNcmRegime(i, key, val) {
    setFiscal(p => {
      const items = [...(p.ncmItems || [])];
      items[i] = { ...items[i], regimes: { ...(items[i].regimes || {}), [key]: val } };
      return { ...p, ncmItems: items };
    });
  }

  // Destinos
  function addDestino() {
    setFiscal(p => ({
      ...p,
      origemDestinos: [...(p.origemDestinos || []), { estado: '', municipio: '', perc: '' }],
    }));
  }

  function removeDestino(i) {
    setFiscal(p => ({ ...p, origemDestinos: p.origemDestinos.filter((_, idx) => idx !== i) }));
  }

  function updateDestino(i, field, val) {
    setFiscal(p => {
      const items = [...(p.origemDestinos || [])];
      items[i] = { ...items[i], [field]: val };
      return { ...p, origemDestinos: items };
    });
  }

  function handleSave() {
    const newErrors = {};
    if (!fiscal.faturamentoBruto) newErrors.faturamentoBruto = 'Campo obrigatório';
    if (!b2bValid) newErrors.b2b = 'Os percentuais devem somar 100%';
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;
    const formData = getFormData();
    saveCliente(user.id, { id: clienteAtivo, ...formData, diagnosticoResult });
    navigate('/contabil');
  }

  return (
    <div className="space-y-6">
      {/* Regime */}
      <Card title="Regime Tributário Atual" subtitle="Enquadramento vigente da empresa">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Regime Tributário <span className="text-red-400">*</span></label>
            <select value={fiscal.regimeTributario} onChange={e => upd('regimeTributario', e.target.value)} className="input-base">
              <option value="simples">Simples Nacional</option>
              <option value="presumido">Lucro Presumido</option>
              <option value="real">Lucro Real</option>
            </select>
          </div>
          <div>
            <label className="label">Tipo de Atividade <span className="text-red-400">*</span></label>
            <select value={fiscal.tipoAtividade} onChange={e => upd('tipoAtividade', e.target.value)} className="input-base">
              <option value="comercio">Comércio</option>
              <option value="industria">Indústria</option>
              <option value="servicos">Prestação de Serviços</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <InputMoeda
              label="Faturamento Bruto Acumulado (últimos 12 meses)"
              value={fiscal.faturamentoBruto}
              onChange={v => upd('faturamentoBruto', v)}
              required
              error={errors.faturamentoBruto}
              hint="Receita bruta total do período"
            />
          </div>
        </div>
      </Card>

      {/* Matriz B2B/B2C */}
      <Card title="Matriz de Faturamento por Perfil de Cliente" subtitle="Os percentuais devem somar 100%">
        <PercentGroup
          values={fiscal}
          onChange={updPercent}
          error={errors.b2b}
          fields={[
            { key: 'vendaB2BComercial', label: 'Vendas para PJ Contribuinte de IBS/CBS (B2B Comercial)', hint: 'Empresas no Lucro Real ou Presumido' },
            { key: 'vendaB2BSimples', label: 'Vendas para PJ Optante pelo Simples Nacional', hint: 'Empresas no regime simplificado' },
            { key: 'vendaB2C', label: 'Vendas para Pessoa Física / Não Contribuintes (B2C)', hint: 'Consumidor final' },
          ]}
        />
        {fiscal.vendaB2BComercial && fiscal.vendaB2BSimples && fiscal.vendaB2C && !b2bValid && (
          <div className="mt-3">
            <Alert tipo="warning" titulo="Percentuais não somam 100%" descricao={`Total atual: ${b2bTotal.toFixed(1)}%. Ajuste os valores para continuar.`} />
          </div>
        )}
      </Card>

      {/* NCM */}
      <Card
        title="Mapeamento de NCM / NBS"
        subtitle="Cadastre os principais produtos/serviços e seus regimes diferenciados"
        action={
          <button onClick={addNcm} className="btn-ghost flex items-center gap-1.5 text-xs">
            <Plus size={14} /> Adicionar
          </button>
        }
      >
        {(fiscal.ncmItems || []).length === 0 ? (
          <div className="text-center py-6 text-slate-500 text-sm">
            Nenhum produto/serviço cadastrado. Clique em "Adicionar" para incluir.
          </div>
        ) : (
          <div className="space-y-4">
            {(fiscal.ncmItems || []).map((item, i) => (
              <div key={i} className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
                <div className="grid sm:grid-cols-3 gap-3 mb-3">
                  <div>
                    <label className="label text-xs">Código NCM/NBS</label>
                    <input type="text" value={item.ncm} onChange={e => updateNcm(i, 'ncm', e.target.value)} placeholder="0000.00.00" className="input-base text-xs" maxLength={10} />
                  </div>
                  <div>
                    <label className="label text-xs">Descrição</label>
                    <input type="text" value={item.descricao} onChange={e => updateNcm(i, 'descricao', e.target.value)} placeholder="Descrição do produto" className="input-base text-xs" />
                  </div>
                  <div>
                    <label className="label text-xs">% no Faturamento</label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <input type="number" min={0} max={100} value={item.perc} onChange={e => updateNcm(i, 'perc', e.target.value)} placeholder="0" className="input-base text-xs pr-8" />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">%</span>
                      </div>
                      <button onClick={() => removeNcm(i)} className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-400 mb-2">Enquadramento em Regime Diferenciado:</p>
                  <div className="grid grid-cols-2 gap-2">
                    {regimeDiferenciado.map(r => (
                      <label key={r.key} className="flex items-start gap-2 cursor-pointer group">
                        <input
                          type="checkbox"
                          checked={!!(item.regimes || {})[r.key]}
                          onChange={e => updateNcmRegime(i, r.key, e.target.checked)}
                          className="mt-0.5 accent-blue-500"
                        />
                        <div>
                          <span className="text-xs text-slate-300 group-hover:text-slate-100">{r.label}</span>
                          <p className="text-xs text-slate-600">{r.desc}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Matriz Logística */}
      <Card
        title="Matriz Logística de Origem/Destino"
        subtitle="Estados/municípios de destino das vendas e proporção do volume"
        action={
          <button onClick={addDestino} className="btn-ghost flex items-center gap-1.5 text-xs">
            <Plus size={14} /> Adicionar
          </button>
        }
      >
        {(fiscal.origemDestinos || []).length === 0 ? (
          <div className="text-center py-6 text-slate-500 text-sm">Nenhum destino cadastrado.</div>
        ) : (
          <div className="space-y-2">
            {(fiscal.origemDestinos || []).map((d, i) => (
              <div key={i} className="grid grid-cols-3 gap-2 items-center">
                <input type="text" value={d.estado} onChange={e => updateDestino(i, 'estado', e.target.value)} placeholder="UF destino" className="input-base text-xs" maxLength={2} />
                <input type="text" value={d.municipio} onChange={e => updateDestino(i, 'municipio', e.target.value)} placeholder="Município" className="input-base text-xs" />
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input type="number" min={0} max={100} value={d.perc} onChange={e => updateDestino(i, 'perc', e.target.value)} placeholder="%" className="input-base text-xs pr-8" />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">%</span>
                  </div>
                  <button onClick={() => removeDestino(i)} className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Benefícios Fiscais */}
      <Card title="Benefícios Fiscais Atuais a Serem Extintos" subtitle="ICMS/ISS — impacto da transição para o IVA Dual">
        <InputMoeda
          label="Valor anual de créditos presumidos de ICMS ou reduções de ISS"
          value={fiscal.beneficiosFiscais}
          onChange={v => upd('beneficiosFiscais', v)}
          hint="Benefícios que serão extintos gradualmente até 2032 com a Reforma Tributária"
        />
        {Number(fiscal.beneficiosFiscais) > 0 && (
          <div className="mt-3">
            <Alert tipo="warning" titulo="Extinção Gradual de Benefícios" descricao="Os benefícios de ICMS e ISS serão extintos progressivamente entre 2026 e 2032. Planeje a recomposição de margens." />
          </div>
        )}
      </Card>

      <div className="flex justify-end">
        <button onClick={handleSave} className="btn-primary flex items-center gap-2">
          Salvar e avançar <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
