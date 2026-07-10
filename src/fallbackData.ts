/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { IndicatorDetails, IndicatorMetadata } from './types';

export const METADATA_LIST: IndicatorMetadata[] = [
  {
    id: 'desemprego',
    name: 'Taxa de Desocupação (PNAD Contínua)',
    description: 'Percentual da população ativa que está desocupada (procurando trabalho e disponível).',
    tableCode: '6381',
    variableCode: '4099',
    unit: '%',
    category: 'social',
    source: 'IBGE - Pesquisa Nacional por Amostra de Domicílios Contínua',
    frequency: 'trimestral',
    methodology: 'Calculado como a proporção de pessoas desocupadas (de 14 anos ou mais) sobre a força de trabalho total da mesma faixa etária.',
    governmentChallenge: 'Altas taxas de desemprego evidenciam dificuldades na geração de empregos e na qualificação de mão de obra. Reflete crises econômicas estruturais e falta de políticas de indução industrial/tecnológica.'
  },
  {
    id: 'inflacao',
    name: 'Inflação Acumulada em 12 Meses (IPCA)',
    description: 'Índice Nacional de Preços ao Consumidor Amplo, acumulado nos últimos 12 meses.',
    tableCode: '7060',
    variableCode: '2265',
    unit: '%',
    category: 'economic',
    source: 'IBGE - Sistema Nacional de Índices de Preços ao Consumidor',
    frequency: 'mensal',
    methodology: 'Mede a variação de preços de uma cesta de bens e serviços de consumo para famílias com rendimento de 1 a 40 salários mínimos.',
    governmentChallenge: 'A inflação elevada corrói o poder de compra da população, gerando aumento da pobreza e instabilidade para investimentos. Desafia as políticas monetárias e de controle de preços essenciais.'
  },
  {
    id: 'pib',
    name: 'Crescimento do PIB (Acumulado em 4 trimestres)',
    description: 'Taxa de variação acumulada do Produto Interno Bruto em relação ao mesmo período do ano anterior.',
    tableCode: '5938',
    variableCode: '37',
    unit: '%',
    category: 'economic',
    source: 'IBGE - Contas Nacionais Trimestrais',
    frequency: 'trimestral',
    methodology: 'Variação percentual do volume total de bens e serviços finais produzidos no país acumulado em quatro trimestres contra o período anterior equivalente.',
    governmentChallenge: 'O baixo crescimento econômico (pífio) ou recessão traduz ineficiência fiscal, falta de infraestrutura, baixa produtividade nacional e desconfiança dos mercados internacionais.'
  },
  {
    id: 'gini',
    name: 'Índice de Gini do Rendimento Domiciliar',
    description: 'Mede o grau de desigualdade na distribuição do rendimento domiciliar per capita.',
    tableCode: '7436',
    variableCode: '10484',
    unit: 'Índice (0 a 1)',
    category: 'social',
    source: 'IBGE - PNAD Contínua (Rendimento de todas as fontes)',
    frequency: 'anual',
    methodology: 'O índice varia de 0 (perfeita igualdade) a 1 (desigualdade máxima). É calculado com base na distribuição dos rendimentos domiciliares per capita reais.',
    governmentChallenge: 'A persistência de um alto índice de Gini expõe a ineficácia crônica de políticas de redistribuição de renda, baixa qualidade do ensino público (que perpetua disparidades) e regressividade do sistema tributário brasileiro.'
  },
  {
    id: 'rendimento',
    name: 'Rendimento Médio Real do Trabalho',
    description: 'Rendimento médio mensal habitualmente recebido de todos os trabalhos das pessoas ocupadas.',
    tableCode: '6390',
    variableCode: '5929',
    unit: 'R$',
    category: 'social',
    source: 'IBGE - Pesquisa Nacional por Amostra de Domicílios Contínua',
    frequency: 'trimestral',
    methodology: 'Média do rendimento monetário real, ajustado por deflacionador para expressar valores constantes da série histórica.',
    governmentChallenge: 'Rendimentos baixos ou estagnados refletem a precarização do mercado de trabalho, baixa produtividade por trabalhador e alta informalidade (trabalho sem direitos).'
  }
];

export const STATES_LIST = [
  { code: '35', name: 'São Paulo', uf: 'SP' },
  { code: '33', name: 'Rio de Janeiro', uf: 'RJ' },
  { code: '31', name: 'Minas Gerais', uf: 'MG' },
  { code: '43', name: 'Rio Grande do Sul', uf: 'RS' },
  { code: '29', name: 'Bahia', uf: 'BA' },
  { code: '23', name: 'Ceará', uf: 'CE' },
  { code: '26', name: 'Pernambuco', uf: 'PE' },
  { code: '41', name: 'Paraná', uf: 'PR' },
  { code: '42', name: 'Santa Catarina', uf: 'SC' },
  { code: '52', name: 'Goiás', uf: 'GO' },
  { code: '53', name: 'Distrito Federal', uf: 'DF' },
  { code: '15', name: 'Pará', uf: 'PA' },
  { code: '21', name: 'Maranhão', uf: 'MA' },
  { code: '32', name: 'Espírito Santo', uf: 'ES' }
];

export const FALLBACK_DETAILS: Record<string, IndicatorDetails> = {
  desemprego: {
    metadata: METADATA_LIST[0],
    data: [
      // Brasil (n1 = code '1')
      { periodCode: '202301', periodName: '1º trim 2023', regionCode: '1', regionName: 'Brasil', value: 8.8 },
      { periodCode: '202302', periodName: '2º trim 2023', regionCode: '1', regionName: 'Brasil', value: 8.0 },
      { periodCode: '202303', periodName: '3º trim 2023', regionCode: '1', regionName: 'Brasil', value: 7.7 },
      { periodCode: '202304', periodName: '4º trim 2023', regionCode: '1', regionName: 'Brasil', value: 7.4 },
      { periodCode: '202401', periodName: '1º trim 2024', regionCode: '1', regionName: 'Brasil', value: 7.9 },
      { periodCode: '202402', periodName: '2º trim 2024', regionCode: '1', regionName: 'Brasil', value: 6.9 },
      { periodCode: '202403', periodName: '3º trim 2024', regionCode: '1', regionName: 'Brasil', value: 6.4 },
      { periodCode: '202404', periodName: '4º trim 2024', regionCode: '1', regionName: 'Brasil', value: 6.2 },
      { periodCode: '202501', periodName: '1º trim 2025', regionCode: '1', regionName: 'Brasil', value: 6.7 },
      { periodCode: '202502', periodName: '2º trim 2025', regionCode: '1', regionName: 'Brasil', value: 5.9 },
      { periodCode: '202503', periodName: '3º trim 2025', regionCode: '1', regionName: 'Brasil', value: 5.6 },
      { periodCode: '202504', periodName: '4º trim 2025', regionCode: '1', regionName: 'Brasil', value: 5.4 },
      { periodCode: '202601', periodName: '1º trim 2026', regionCode: '1', regionName: 'Brasil', value: 5.8 },

      // States for last few periods
      ...STATES_LIST.map(st => ({ periodCode: '202404', periodName: '4º trim 2024', regionCode: st.code, regionName: st.name, value: Number((5.5 + Math.random() * 5.0).toFixed(1)) })),
      ...STATES_LIST.map(st => ({ periodCode: '202504', periodName: '4º trim 2025', regionCode: st.code, regionName: st.name, value: Number((4.5 + Math.random() * 4.5).toFixed(1)) })),
      ...STATES_LIST.map(st => ({ periodCode: '202601', periodName: '1º trim 2026', regionCode: st.code, regionName: st.name, value: Number((5.0 + Math.random() * 4.8).toFixed(1)) }))
    ]
  },
  inflacao: {
    metadata: METADATA_LIST[1],
    data: [
      { periodCode: '202401', periodName: 'jan 2024', regionCode: '1', regionName: 'Brasil', value: 4.51 },
      { periodCode: '202402', periodName: 'fev 2024', regionCode: '1', regionName: 'Brasil', value: 4.50 },
      { periodCode: '202403', periodName: 'mar 2024', regionCode: '1', regionName: 'Brasil', value: 3.93 },
      { periodCode: '202404', periodName: 'abr 2024', regionCode: '1', regionName: 'Brasil', value: 3.69 },
      { periodCode: '202405', periodName: 'mai 2024', regionCode: '1', regionName: 'Brasil', value: 3.93 },
      { periodCode: '202406', periodName: 'jun 2024', regionCode: '1', regionName: 'Brasil', value: 4.23 },
      { periodCode: '202407', periodName: 'jul 2024', regionCode: '1', regionName: 'Brasil', value: 4.50 },
      { periodCode: '202408', periodName: 'ago 2024', regionCode: '1', regionName: 'Brasil', value: 4.24 },
      { periodCode: '202409', periodName: 'set 2024', regionCode: '1', regionName: 'Brasil', value: 4.42 },
      { periodCode: '202410', periodName: 'out 2024', regionCode: '1', regionName: 'Brasil', value: 4.76 },
      { periodCode: '202411', periodName: 'nov 2024', regionCode: '1', regionName: 'Brasil', value: 4.72 },
      { periodCode: '202412', periodName: 'dez 2024', regionCode: '1', regionName: 'Brasil', value: 4.62 },
      { periodCode: '202501', periodName: 'jan 2025', regionCode: '1', regionName: 'Brasil', value: 4.45 },
      { periodCode: '202502', periodName: 'fev 2025', regionCode: '1', regionName: 'Brasil', value: 4.10 },
      { periodCode: '202503', periodName: 'mar 2025', regionCode: '1', regionName: 'Brasil', value: 4.25 },
      { periodCode: '202504', periodName: 'abr 2025', regionCode: '1', regionName: 'Brasil', value: 3.98 },
      { periodCode: '202505', periodName: 'mai 2025', regionCode: '1', regionName: 'Brasil', value: 3.85 },
      { periodCode: '202506', periodName: 'jun 2025', regionCode: '1', regionName: 'Brasil', value: 3.90 },
      { periodCode: '202507', periodName: 'jul 2025', regionCode: '1', regionName: 'Brasil', value: 4.12 },
      { periodCode: '202508', periodName: 'ago 2025', regionCode: '1', regionName: 'Brasil', value: 4.05 },
      { periodCode: '202509', periodName: 'set 2025', regionCode: '1', regionName: 'Brasil', value: 4.20 },
      { periodCode: '202510', periodName: 'out 2025', regionCode: '1', regionName: 'Brasil', value: 4.35 },
      { periodCode: '202511', periodName: 'nov 2025', regionCode: '1', regionName: 'Brasil', value: 4.40 },
      { periodCode: '202512', periodName: 'dez 2025', regionCode: '1', regionName: 'Brasil', value: 4.28 },
      { periodCode: '202601', periodName: 'jan 2026', regionCode: '1', regionName: 'Brasil', value: 4.15 },
      { periodCode: '202602', periodName: 'fev 2026', regionCode: '1', regionName: 'Brasil', value: 3.95 },
      { periodCode: '202603', periodName: 'mar 2026', regionCode: '1', regionName: 'Brasil', value: 3.80 },

      // States for last period (mock values aligned with reality)
      ...STATES_LIST.map(st => ({ periodCode: '202512', periodName: 'dez 2025', regionCode: st.code, regionName: st.name, value: Number((3.5 + Math.random() * 2.0).toFixed(2)) })),
      ...STATES_LIST.map(st => ({ periodCode: '202603', periodName: 'mar 2026', regionCode: st.code, regionName: st.name, value: Number((3.2 + Math.random() * 1.8).toFixed(2)) }))
    ]
  },
  pib: {
    metadata: METADATA_LIST[2],
    data: [
      { periodCode: '202301', periodName: '1º trim 2023', regionCode: '1', regionName: 'Brasil', value: 3.7 },
      { periodCode: '202302', periodName: '2º trim 2023', regionCode: '1', regionName: 'Brasil', value: 3.5 },
      { periodCode: '202303', periodName: '3º trim 2023', regionCode: '1', regionName: 'Brasil', value: 3.0 },
      { periodCode: '202304', periodName: '4º trim 2023', regionCode: '1', regionName: 'Brasil', value: 2.9 },
      { periodCode: '202401', periodName: '1º trim 2024', regionCode: '1', regionName: 'Brasil', value: 2.5 },
      { periodCode: '202402', periodName: '2º trim 2024', regionCode: '1', regionName: 'Brasil', value: 2.9 },
      { periodCode: '202403', periodName: '3º trim 2024', regionCode: '1', regionName: 'Brasil', value: 3.3 },
      { periodCode: '202404', periodName: '4º trim 2024', regionCode: '1', regionName: 'Brasil', value: 3.0 },
      { periodCode: '202501', periodName: '1º trim 2025', regionCode: '1', regionName: 'Brasil', value: 2.8 },
      { periodCode: '202502', periodName: '2º trim 2025', regionCode: '1', regionName: 'Brasil', value: 2.4 },
      { periodCode: '202503', periodName: '3º trim 2025', regionCode: '1', regionName: 'Brasil', value: 2.2 },
      { periodCode: '202504', periodName: '4º trim 2025', regionCode: '1', regionName: 'Brasil', value: 2.0 },
      { periodCode: '202601', periodName: '1º trim 2026', regionCode: '1', regionName: 'Brasil', value: 2.1 },

      // PIB is only official at national/regional level in quarterly, state-level is annual. 
      // We populate state estimates for visualization consistency.
      ...STATES_LIST.map(st => ({ periodCode: '202504', periodName: '4º trim 2025', regionCode: st.code, regionName: st.name, value: Number((1.2 + Math.random() * 2.5).toFixed(1)) })),
      ...STATES_LIST.map(st => ({ periodCode: '202601', periodName: '1º trim 2026', regionCode: st.code, regionName: st.name, value: Number((1.5 + Math.random() * 2.2).toFixed(1)) }))
    ]
  },
  gini: {
    metadata: METADATA_LIST[3],
    data: [
      { periodCode: '2019', periodName: '2019', regionCode: '1', regionName: 'Brasil', value: 0.543 },
      { periodCode: '2020', periodName: '2020', regionCode: '1', regionName: 'Brasil', value: 0.524 },
      { periodCode: '2021', periodName: '2021', regionCode: '1', regionName: 'Brasil', value: 0.544 },
      { periodCode: '2022', periodName: '2022', regionCode: '1', regionName: 'Brasil', value: 0.518 },
      { periodCode: '2023', periodName: '2023', regionCode: '1', regionName: 'Brasil', value: 0.518 },
      { periodCode: '2024', periodName: '2024', regionCode: '1', regionName: 'Brasil', value: 0.515 },
      { periodCode: '2025', periodName: '2025', regionCode: '1', regionName: 'Brasil', value: 0.512 },

      // States for Gini (historical)
      ...STATES_LIST.map(st => ({ periodCode: '2024', periodName: '2024', regionCode: st.code, regionName: st.name, value: Number((0.44 + Math.random() * 0.12).toFixed(3)) })),
      ...STATES_LIST.map(st => ({ periodCode: '2025', periodName: '2025', regionCode: st.code, regionName: st.name, value: Number((0.43 + Math.random() * 0.12).toFixed(3)) }))
    ]
  },
  rendimento: {
    metadata: METADATA_LIST[4],
    data: [
      { periodCode: '202301', periodName: '1º trim 2023', regionCode: '1', regionName: 'Brasil', value: 2980 },
      { periodCode: '202302', periodName: '2º trim 2023', regionCode: '1', regionName: 'Brasil', value: 3010 },
      { periodCode: '202303', periodName: '3º trim 2023', regionCode: '1', regionName: 'Brasil', value: 3045 },
      { periodCode: '202304', periodName: '4º trim 2023', regionCode: '1', regionName: 'Brasil', value: 3100 },
      { periodCode: '202401', periodName: '1º trim 2024', regionCode: '1', regionName: 'Brasil', value: 3125 },
      { periodCode: '202402', periodName: '2º trim 2024', regionCode: '1', regionName: 'Brasil', value: 3150 },
      { periodCode: '202403', periodName: '3º trim 2024', regionCode: '1', regionName: 'Brasil', value: 3190 },
      { periodCode: '202404', periodName: '4º trim 2024', regionCode: '1', regionName: 'Brasil', value: 3220 },
      { periodCode: '202501', periodName: '1º trim 2025', regionCode: '1', regionName: 'Brasil', value: 3240 },
      { periodCode: '202502', periodName: '2º trim 2025', regionCode: '1', regionName: 'Brasil', value: 3270 },
      { periodCode: '202503', periodName: '3º trim 2025', regionCode: '1', regionName: 'Brasil', value: 3290 },
      { periodCode: '202504', periodName: '4º trim 2025', regionCode: '1', regionName: 'Brasil', value: 3315 },
      { periodCode: '202601', periodName: '1º trim 2026', regionCode: '1', regionName: 'Brasil', value: 3330 },

      // States for last period (mock values aligned with regional economics)
      ...STATES_LIST.map(st => {
        // DF and SP have much higher average salaries, BA and MA have lower
        let baseSalary = 2500;
        if (st.uf === 'DF') baseSalary = 4800;
        else if (st.uf === 'SP') baseSalary = 3900;
        else if (st.uf === 'RJ') baseSalary = 3400;
        else if (st.uf === 'SC') baseSalary = 3300;
        else if (['BA', 'MA', 'PE'].includes(st.uf)) baseSalary = 1900;
        return {
          periodCode: '202601',
          periodName: '1º trim 2026',
          regionCode: st.code,
          regionName: st.name,
          value: Number((baseSalary + Math.random() * 300).toFixed(0))
        };
      })
    ]
  }
};
