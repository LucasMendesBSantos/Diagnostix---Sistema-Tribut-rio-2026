import { useNavigate } from 'react-router-dom';
import { Building2, ArrowRight, Save } from 'lucide-react';
import { useDiagnostico } from '../context/DiagnosticoContext';
import { useAuth } from '../context/AuthContext';
import { saveCliente } from '../utils/storage';
import Card from '../components/common/Card';

const estados = ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'];

const setores = [
  'Comércio Varejista', 'Comércio Atacadista', 'Indústria de Transformação',
  'Construção Civil', 'Serviços de TI', 'Consultoria', 'Saúde e Estética',
  'Educação', 'Transporte e Logística', 'Agropecuária', 'Alimentação', 'Outros',
];

export default function CadastroCliente() {
  const { cliente, setCliente, getFormData, clienteAtivo, setClienteAtivo, diagnosticoResult } = useDiagnostico();
  const { user } = useAuth();
  const navigate = useNavigate();

  function update(field, val) {
    setCliente(p => ({ ...p, [field]: val }));
  }

  function formatCNPJ(v) {
    const d = v.replace(/\D/g, '').slice(0, 14);
    return d.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5')
            .replace(/(\d{2})(\d{3})(\d{3})(\d{4})/, '$1.$2.$3/$4')
            .replace(/(\d{2})(\d{3})(\d{3})/, '$1.$2.$3')
            .replace(/(\d{2})(\d{3})/, '$1.$2');
  }

  function handleSave() {
    const formData = getFormData();
    const saved = saveCliente(user.id, {
      id: clienteAtivo,
      ...formData,
      diagnosticoResult,
    });
    if (!clienteAtivo) setClienteAtivo(saved.id);
    navigate('/fiscal');
  }

  const isValid = cliente.nomeEmpresa?.trim().length > 0;

  return (
    <div className="space-y-6">
      <Card title="Identificação da Empresa" subtitle="Dados gerais para identificação no relatório">
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="label">Razão Social / Nome da Empresa <span className="text-red-400">*</span></label>
            <input type="text" value={cliente.nomeEmpresa} onChange={e => update('nomeEmpresa', e.target.value)} placeholder="Empresa Exemplo Ltda" className="input-base" />
          </div>
          <div>
            <label className="label">CNPJ</label>
            <input type="text" value={cliente.cnpj} onChange={e => update('cnpj', formatCNPJ(e.target.value))} placeholder="00.000.000/0001-00" className="input-base" maxLength={18} />
          </div>
          <div>
            <label className="label">Responsável / Contato</label>
            <input type="text" value={cliente.responsavel} onChange={e => update('responsavel', e.target.value)} placeholder="Nome do sócio ou gestor" className="input-base" />
          </div>
          <div>
            <label className="label">Setor de Atividade</label>
            <select value={cliente.setor} onChange={e => update('setor', e.target.value)} className="input-base">
              <option value="">Selecione...</option>
              {setores.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Estado (UF)</label>
            <select value={cliente.estado} onChange={e => update('estado', e.target.value)} className="input-base">
              <option value="">Selecione...</option>
              {estados.map(uf => <option key={uf} value={uf}>{uf}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="label">Município</label>
            <input type="text" value={cliente.cidade} onChange={e => update('cidade', e.target.value)} placeholder="Cidade sede" className="input-base" />
          </div>
        </div>
      </Card>

      {/* Info card */}
      <div className="card bg-blue-900/20 border-blue-800/40">
        <div className="flex items-start gap-3">
          <Building2 size={20} className="text-blue-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-blue-300">Fluxo de diagnóstico</p>
            <p className="text-xs text-blue-400/80 mt-1">
              Após cadastrar o cliente, você preencherá os 4 módulos de parâmetros. O sistema calculará automaticamente o enquadramento tributário ideal e o impacto do Split Payment no fluxo de caixa.
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <button onClick={handleSave} disabled={!isValid} className="btn-primary flex items-center gap-2">
          <Save size={16} /> Salvar e continuar
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
