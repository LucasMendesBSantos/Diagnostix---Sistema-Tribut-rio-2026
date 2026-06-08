import { createContext, useContext, useState } from 'react';

const DiagnosticoContext = createContext(null);

const initialFiscal = {
  regimeTributario: 'simples',
  tipoAtividade: 'comercio',
  faturamentoBruto: '',
  vendaB2BComercial: '',
  vendaB2BSimples: '',
  vendaB2C: '',
  beneficiosFiscais: '',
  ncmItems: [],
  origemDestinos: [],
};

const initialContabil = {
  fornecLucro: '',
  fornecSimples: '',
  comprasMensal: '',
  locacaoMensal: '',
  investimentoImobilizado: '',
  comprasIsento: '',
};

const initialPessoal = {
  folhaMensal: '',
  encargos: '',
};

const initialFinanceiro = {
  pixCartao: '',
  boleto: '',
  dinheiro: '',
  pmr: '',
  pmp: '',
  erpSistema: '',
};

const initialCliente = {
  nomeEmpresa: '',
  cnpj: '',
  responsavel: '',
  setor: '',
  cidade: '',
  estado: '',
};

export function DiagnosticoProvider({ children }) {
  const [clienteAtivo, setClienteAtivo] = useState(null);
  const [fiscal, setFiscal] = useState(initialFiscal);
  const [contabil, setContabil] = useState(initialContabil);
  const [pessoal, setPessoal] = useState(initialPessoal);
  const [financeiro, setFinanceiro] = useState(initialFinanceiro);
  const [cliente, setCliente] = useState(initialCliente);
  const [diagnosticoResult, setDiagnosticoResult] = useState(null);

  function resetAll() {
    setFiscal(initialFiscal);
    setContabil(initialContabil);
    setPessoal(initialPessoal);
    setFinanceiro(initialFinanceiro);
    setCliente(initialCliente);
    setDiagnosticoResult(null);
    setClienteAtivo(null);
  }

  function loadClienteData(data) {
    if (data.fiscal) setFiscal({ ...initialFiscal, ...data.fiscal });
    if (data.contabil) setContabil({ ...initialContabil, ...data.contabil });
    if (data.pessoal) setPessoal({ ...initialPessoal, ...data.pessoal });
    if (data.financeiro) setFinanceiro({ ...initialFinanceiro, ...data.financeiro });
    if (data.cliente) setCliente({ ...initialCliente, ...data.cliente });
    if (data.diagnosticoResult) setDiagnosticoResult(data.diagnosticoResult);
    if (data.id) setClienteAtivo(data.id);
  }

  function getFormData() {
    return { fiscal, contabil, pessoal, financeiro, cliente };
  }

  const completionScore = () => {
    let score = 0;
    if (fiscal.faturamentoBruto) score += 25;
    if (contabil.comprasMensal) score += 25;
    if (pessoal.folhaMensal) score += 25;
    if (financeiro.pixCartao) score += 25;
    return score;
  };

  return (
    <DiagnosticoContext.Provider value={{
      clienteAtivo, setClienteAtivo,
      fiscal, setFiscal,
      contabil, setContabil,
      pessoal, setPessoal,
      financeiro, setFinanceiro,
      cliente, setCliente,
      diagnosticoResult, setDiagnosticoResult,
      resetAll, loadClienteData, getFormData, completionScore,
    }}>
      {children}
    </DiagnosticoContext.Provider>
  );
}

export function useDiagnostico() {
  return useContext(DiagnosticoContext);
}
