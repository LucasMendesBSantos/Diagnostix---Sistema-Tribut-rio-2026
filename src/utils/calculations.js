// ===== CONSTANTES DA REFORMA TRIBUTÁRIA 2026 =====
const IVA_DUAL = 0.265;       // CBS + IBS combinados
const CBS_RATE = 0.0888;      // CBS (federal)
const IBS_RATE = 0.1762;      // IBS (estadual/municipal)
const IRPJ_RATE = 0.15;
const IRPJ_ADICIONAL = 0.10;  // Sobre lucro > R$240k/ano
const CSLL_RATE = 0.09;
const SIMPLES_LIMITE = 4_800_000;

// ===== TABELAS SIMPLES NACIONAL =====
// [faixa_max, aliquota_nominal, parcela_dedutivel]
const SIMPLES_TABS = {
  I: [    // Comércio
    [180000, 0.04, 0], [360000, 0.073, 5940], [720000, 0.095, 13860],
    [1800000, 0.107, 22500], [3600000, 0.143, 87300], [4800000, 0.19, 378000],
  ],
  II: [   // Indústria
    [180000, 0.045, 0], [360000, 0.078, 5940], [720000, 0.10, 13860],
    [1800000, 0.112, 22500], [3600000, 0.147, 85500], [4800000, 0.30, 720000],
  ],
  III: [  // Serviços (Fator R >= 28%)
    [180000, 0.06, 0], [360000, 0.112, 9360], [720000, 0.135, 17640],
    [1800000, 0.16, 35640], [3600000, 0.21, 125640], [4800000, 0.33, 648000],
  ],
  IV: [   // Serviços específicos
    [180000, 0.045, 0], [360000, 0.09, 8100], [720000, 0.102, 12420],
    [1800000, 0.14, 39780], [3600000, 0.22, 183780], [4800000, 0.33, 828000],
  ],
  V: [    // Serviços (Fator R < 28%)
    [180000, 0.155, 0], [360000, 0.18, 4500], [720000, 0.195, 9900],
    [1800000, 0.205, 17100], [3600000, 0.23, 62100], [4800000, 0.305, 540000],
  ],
};

function calcSimplesTax(revenue, annex) {
  if (revenue > SIMPLES_LIMITE || revenue <= 0) return null;
  const tab = SIMPLES_TABS[annex];
  const row = tab.find(r => revenue <= r[0]) || tab[tab.length - 1];
  const [, alq, pd] = row;
  const aliqEfetiva = Math.max(0, (revenue * alq - pd) / revenue);
  return { aliqEfetiva, totalTax: revenue * aliqEfetiva, annexUsed: annex };
}

function calcLucroPresumido(revenue, activity, custosTotais) {
  const presIRPJ = activity === 'servicos' ? 0.32 : activity === 'industria' ? 0.08 : 0.08;
  const presCSLL = activity === 'servicos' ? 0.32 : 0.12;

  const baseIRPJ = revenue * presIRPJ;
  const baseCSLL = revenue * presCSLL;
  const IRPJ = baseIRPJ * IRPJ_RATE + Math.max(0, baseIRPJ - 240000) * IRPJ_ADICIONAL;
  const CSLL = baseCSLL * CSLL_RATE;

  // Regime atual (simplificado com estimativas de ICMS/ISS)
  const PIS_atual = revenue * 0.0065;
  const COFINS_atual = revenue * 0.03;
  const ICMS_est = activity !== 'servicos' ? revenue * 0.10 : 0;
  const ISS_est = activity === 'servicos' ? revenue * 0.05 : 0;
  const totalAtual = IRPJ + CSLL + PIS_atual + COFINS_atual + ICMS_est + ISS_est;

  // Pós-reforma (IVA Dual)
  const CBS = revenue * CBS_RATE;
  const IBS = revenue * IBS_RATE;
  const creditoIVA = custosTotais * IVA_DUAL;
  const totalReformado = Math.max(0, IRPJ + CSLL + CBS + IBS - creditoIVA);

  return {
    atual: { IRPJ, CSLL, PIS: PIS_atual, COFINS: COFINS_atual, ICMS: ICMS_est, ISS: ISS_est, total: totalAtual },
    reformado: { IRPJ, CSLL, CBS, IBS, creditoIVA, total: totalReformado },
    cargaAtual: revenue > 0 ? totalAtual / revenue : 0,
    cargaReformada: revenue > 0 ? totalReformado / revenue : 0,
    variacao: totalReformado - totalAtual,
  };
}

function calcLucroReal(revenue, custosTotais, payrollAnual, activity) {
  const lucroEstimado = Math.max(0, revenue - custosTotais - payrollAnual);
  const IRPJ = lucroEstimado * IRPJ_RATE + Math.max(0, lucroEstimado - 240000) * IRPJ_ADICIONAL;
  const CSLL = lucroEstimado * CSLL_RATE;

  // PIS/COFINS não-cumulativo
  const PIS_liq = Math.max(0, revenue * 0.0165 - custosTotais * 0.0165);
  const COFINS_liq = Math.max(0, revenue * 0.076 - custosTotais * 0.076);
  const ICMS_est = activity !== 'servicos' ? Math.max(0, (revenue - custosTotais) * 0.10) : 0;
  const ISS_est = activity === 'servicos' ? revenue * 0.05 : 0;
  const totalAtual = IRPJ + CSLL + PIS_liq + COFINS_liq + ICMS_est + ISS_est;

  // Pós-reforma
  const CBS = revenue * CBS_RATE;
  const IBS = revenue * IBS_RATE;
  const creditoIVA = custosTotais * IVA_DUAL;
  const totalReformado = Math.max(0, IRPJ + CSLL + CBS + IBS - creditoIVA);

  return {
    atual: { IRPJ, CSLL, PIS: PIS_liq, COFINS: COFINS_liq, ICMS: ICMS_est, ISS: ISS_est, total: totalAtual },
    reformado: { IRPJ, CSLL, CBS, IBS, creditoIVA, total: totalReformado },
    cargaAtual: revenue > 0 ? totalAtual / revenue : 0,
    cargaReformada: revenue > 0 ? totalReformado / revenue : 0,
    variacao: totalReformado - totalAtual,
  };
}

function calcSplitPayment(revenue, financeiro) {
  const pixCartao = Number(financeiro.pixCartao) || 0;
  const boleto = Number(financeiro.boleto) || 0;
  const dinheiro = Number(financeiro.dinheiro) || 0;
  const pmr = Number(financeiro.pmr) || 30;
  const pmp = Number(financeiro.pmp) || 30;

  const taxRate = IVA_DUAL;
  const monthly = revenue / 12;
  const pixImpact = (pixCartao / 100) * monthly * taxRate;
  const boletoImpact = (boleto / 100) * monthly * taxRate;
  const tradImpact = (dinheiro / 100) * monthly * taxRate;

  // Custo do capital imobilizado (Selic estimada 10.5% a.a.)
  const selicAnual = 0.105;
  const pmrAnos = pmr / 365;
  const capitalGiroImpacto = ((pixCartao + boleto) / 100) * revenue * taxRate * pmrAnos;
  const custoFinanceiroAnual = capitalGiroImpacto * selicAnual;

  return {
    pixCartaoMensal: pixImpact,
    boletoMensal: boletoImpact,
    dinheiroMensal: tradImpact,
    totalSplitMensal: pixImpact + boletoImpact,
    totalSplitAnual: (pixImpact + boletoImpact) * 12,
    capitalGiroImpacto,
    custoFinanceiroAnual,
    cicloFinanceiro: pmr - pmp,
  };
}

// ===== MOTOR PRINCIPAL DE DIAGNÓSTICO =====
export function runDiagnostico(formData) {
  const { fiscal = {}, contabil = {}, pessoal = {}, financeiro = {} } = formData;

  const revenue = Number(fiscal.faturamentoBruto) || 0;
  if (revenue === 0) return null;

  const activity = fiscal.tipoAtividade || 'comercio';
  const payrollMensal = Number(pessoal.folhaMensal) || 0;
  const payrollAnual = payrollMensal * 12;
  const comprasMensal = Number(contabil.comprasMensal) || 0;
  const custosAnual = comprasMensal * 12;
  const beneficiosFiscaisAtuais = Number(fiscal.beneficiosFiscais) || 0;

  // === FATOR R ===
  const fatorR = revenue > 0 ? payrollAnual / revenue : 0;
  const anexoServicos = fatorR >= 0.28 ? 'III' : 'V';
  let simplesAnexo = 'I';
  if (activity === 'industria') simplesAnexo = 'II';
  else if (activity === 'servicos') simplesAnexo = anexoServicos;

  // === PERFIL B2B / B2C ===
  const b2bComercial = Number(fiscal.vendaB2BComercial) || 0;
  const b2bSimples = Number(fiscal.vendaB2BSimples) || 0;
  const b2c = Number(fiscal.vendaB2C) || 0;
  const totalB2B = b2bComercial + b2bSimples;
  const isB2BMajority = totalB2B > 50;

  // === MIX FORNECEDORES (crédito IVA) ===
  const fornecLucro = Number(contabil.fornecLucro) || 0;
  const fornecSimples = Number(contabil.fornecSimples) || 0;
  const creditoIVAFornec = custosAnual * (fornecLucro / 100) * IVA_DUAL
    + custosAnual * (fornecSimples / 100) * IVA_DUAL * 0.3; // Simples gera crédito reduzido

  // === CÁLCULOS POR REGIME ===
  const simplesCalc = calcSimplesTax(revenue, simplesAnexo);
  const lpCalc = calcLucroPresumido(revenue, activity, custosAnual);
  const lrCalc = calcLucroReal(revenue, custosAnual, payrollAnual, activity);
  const splitCalc = calcSplitPayment(revenue, financeiro);

  // === ALERTAS ===
  const alertas = [];

  if (isB2BMajority && fiscal.regimeTributario === 'simples') {
    alertas.push({
      tipo: 'warning',
      titulo: 'Perda de Competitividade B2B no Simples Nacional',
      descricao: `Com ${totalB2B.toFixed(0)}% das vendas para PJ, seus clientes terão crédito de IVA reduzido nas compras realizadas com você. Fornecedores no Lucro Real/Presumido oferecerão crédito integral de ${(IVA_DUAL * 100).toFixed(1)}%, criando desvantagem competitiva.`,
      sugestao: 'Avalie migração para Regime Híbrido ou Lucro Presumido.',
    });
  }

  if (activity === 'servicos' && isB2BMajority && fatorR < 0.28) {
    alertas.push({
      tipo: 'danger',
      titulo: 'Alta Carga — Serviços B2B no Anexo V',
      descricao: `Fator R de ${(fatorR * 100).toFixed(1)}% (< 28%) enquadra no Anexo V com alíquotas elevadas. Com o novo IVA, prestadores de serviços B2B no Lucro Presumido poderão repassar créditos integrais, gerando desvantagem significativa.`,
      sugestao: 'Aumente folha para Fator R ≥ 28% (Anexo III) ou migre para Lucro Presumido.',
    });
  }

  if (fatorR >= 0.28 && activity === 'servicos') {
    alertas.push({
      tipo: 'success',
      titulo: 'Fator R Favorável — Enquadramento no Anexo III',
      descricao: `Fator R de ${(fatorR * 100).toFixed(1)}% qualifica para o Anexo III com alíquotas menores. Mantenha a relação folha/faturamento monitorada para preservar esse benefício.`,
      sugestao: 'Manter Simples Nacional com atenção ao Fator R mensal.',
    });
  }

  if (beneficiosFiscaisAtuais > 0) {
    alertas.push({
      tipo: 'danger',
      titulo: 'Extinção de Benefícios Fiscais (ICMS/ISS)',
      descricao: `Benefícios fiscais atuais de ${new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(beneficiosFiscaisAtuais)}/ano serão extintos gradualmente até 2032. O impacto precisa ser incorporado ao planejamento de preços e margens.`,
      sugestao: 'Recompor margem ou revisar precificação para absorver a extinção gradual.',
    });
  }

  const pixCartao = Number(financeiro.pixCartao) || 0;
  if (pixCartao > 60) {
    alertas.push({
      tipo: 'info',
      titulo: 'Impacto Relevante do Split Payment no Capital de Giro',
      descricao: `Com ${pixCartao}% via Pix/Cartão, o recolhimento automático do IVA na liquidação imobilizará ~R$ ${splitCalc.capitalGiroImpacto.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} no ciclo financeiro.`,
      sugestao: 'Negocie prazos maiores com fornecedores (PMP) para compensar a antecipação do imposto.',
    });
  }

  // === RECOMENDAÇÃO FINAL ===
  let recomendacao = 'Lucro Presumido';
  let justificativa = '';

  if (revenue > SIMPLES_LIMITE) {
    recomendacao = 'Lucro Real';
    justificativa = `Faturamento acima do limite do Simples Nacional (R$ 4,8M). Se os custos totais superarem 65% da receita, o Lucro Real pode ser mais vantajoso com créditos plenos de IVA.`;
  } else if (!isB2BMajority && simplesCalc && simplesCalc.aliqEfetiva < lpCalc.cargaReformada) {
    recomendacao = 'Simples Nacional';
    justificativa = `Perfil predominantemente B2C (${b2c.toFixed(0)}% das vendas). Carga efetiva no Simples (${(simplesCalc.aliqEfetiva * 100).toFixed(1)}%) é inferior ao Lucro Presumido reformado (${(lpCalc.cargaReformada * 100).toFixed(1)}%).`;
  } else if (isB2BMajority && activity === 'servicos' && fatorR >= 0.28) {
    recomendacao = 'Regime Híbrido (Simples + IVA Dual)';
    justificativa = `Alta proporção B2B (${totalB2B.toFixed(0)}%) com Fator R favorável (${(fatorR * 100).toFixed(1)}%). O Regime Híbrido permite manter o DAS simplificado e transferir créditos integrais de IVA aos clientes.`;
  } else if (isB2BMajority) {
    recomendacao = 'Lucro Presumido';
    justificativa = `Alta proporção B2B (${totalB2B.toFixed(0)}%) justifica Lucro Presumido para transferência integral de créditos de IVA, mantendo simplificação contábil frente ao Lucro Real.`;
  } else if (custosAnual > revenue * 0.55) {
    recomendacao = 'Lucro Real';
    justificativa = `Custos/despesas elevados (${((custosAnual / revenue) * 100).toFixed(0)}% do faturamento) geram créditos de IVA e dedução de IRPJ/CSLL significativos no Lucro Real.`;
  }

  // === COMPARATIVO FINAL ===
  const comparativo = [
    {
      regime: 'Simples Nacional',
      cargaAtual: simplesCalc ? simplesCalc.aliqEfetiva * 100 : null,
      cargaReformada: simplesCalc ? simplesCalc.aliqEfetiva * 100 : null,
      totalAtual: simplesCalc ? simplesCalc.totalTax : null,
      totalReformado: simplesCalc ? simplesCalc.totalTax : null,
      disponivel: revenue <= SIMPLES_LIMITE,
      cor: '#6366f1',
    },
    {
      regime: 'Lucro Presumido',
      cargaAtual: lpCalc.cargaAtual * 100,
      cargaReformada: lpCalc.cargaReformada * 100,
      totalAtual: lpCalc.atual.total,
      totalReformado: lpCalc.reformado.total,
      disponivel: true,
      cor: '#0ea5e9',
    },
    {
      regime: 'Lucro Real',
      cargaAtual: lrCalc.cargaAtual * 100,
      cargaReformada: lrCalc.cargaReformada * 100,
      totalAtual: lrCalc.atual.total,
      totalReformado: lrCalc.reformado.total,
      disponivel: true,
      cor: '#10b981',
    },
  ];

  return {
    fatorR,
    simplesAnexo,
    isB2BMajority,
    totalB2B,
    b2c,
    simplesCalc,
    lpCalc,
    lrCalc,
    splitCalc,
    alertas,
    recomendacao,
    justificativa,
    comparativo,
    revenue,
    payrollAnual,
    custosAnual,
    creditoIVAFornec,
    beneficiosFiscaisAtuais,
    ivaRate: IVA_DUAL,
  };
}
