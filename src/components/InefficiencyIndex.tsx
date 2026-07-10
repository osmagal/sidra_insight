/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { IndicatorDataPoint, CustomIndexFormula } from '../types';
import { Sliders, RefreshCw, AlertTriangle, ShieldCheck, HelpCircle } from 'lucide-react';

interface InefficiencyIndexProps {
  allData: Record<string, IndicatorDataPoint[]>;
}

export default function InefficiencyIndex({ allData }: InefficiencyIndexProps) {
  // Weights state
  const [weights, setWeights] = useState({
    desemprego: 0.3,
    inflacao: 0.2,
    gini: 0.3,
    pib: 0.2,
  });

  const [activeTab, setActiveTab] = useState<'calculator' | 'methodology'>('calculator');

  // Helper to extract the latest value for Brazil (regionCode === '1')
  const getLatestValue = (indicatorId: string): number => {
    const series = allData[indicatorId];
    if (!series) return 0;
    const brSeries = series.filter(pt => pt.regionCode === '1');
    if (brSeries.length === 0) return 0;
    return brSeries[brSeries.length - 1].value;
  };

  const getLatestPeriodName = (indicatorId: string): string => {
    const series = allData[indicatorId];
    if (!series) return '';
    const brSeries = series.filter(pt => pt.regionCode === '1');
    if (brSeries.length === 0) return '';
    return brSeries[brSeries.length - 1].periodName;
  };

  // Get current raw values
  const rawU = getLatestValue('desemprego'); // %
  const rawI = getLatestValue('inflacao'); // %
  const rawG = getLatestValue('gini'); // Index
  const rawP = getLatestValue('pib'); // %

  // Calculate scores (0 to 100, where 0 is excellent and 100 is critical ineffiency)
  // 1. Unemployment: target <= 4.5% (0 score), crisis >= 15% (100 score)
  const scoreU = Math.max(0, Math.min(100, ((rawU - 4.5) / (15 - 4.5)) * 100));

  // 2. Inflation: target 3.0% (0 score), crisis >= 12% (100 score)
  const scoreI = Math.max(0, Math.min(100, (Math.abs(rawI - 3.0) / (12 - 3.0)) * 100));

  // 3. Gini: target <= 0.400 (0 score), crisis >= 0.560 (100 score)
  const scoreG = Math.max(0, Math.min(100, ((rawG - 0.400) / (0.560 - 0.400)) * 100));

  // 4. GDP Growth: target >= 3.5% (0 score), crisis <= -2.0% (100 score)
  const scoreP = Math.max(0, Math.min(100, ((3.5 - rawP) / (3.5 - (-2.0))) * 100));

  // Weighted sum
  const ivig = (
    scoreU * weights.desemprego +
    scoreI * weights.inflacao +
    scoreG * weights.gini +
    scoreP * weights.pib
  );

  const handleWeightChange = (key: keyof typeof weights, value: number) => {
    type WeightKey = 'desemprego' | 'inflacao' | 'gini' | 'pib';
    const otherKeys = (Object.keys(weights) as WeightKey[]).filter(k => k !== key);
    const difference = value - weights[key];
    
    // Distribute the difference proportionally among the other weights
    const sumOthers = otherKeys.reduce((acc, k) => acc + weights[k], 0);
    
    if (sumOthers === 0) {
      // If others are zero, distribute remaining weight equally
      const share = (1 - value) / otherKeys.length;
      const newWeights = { ...weights };
      newWeights[key] = value;
      otherKeys.forEach(k => {
        newWeights[k] = Math.max(0, Math.min(1, share));
      });
      setWeights(newWeights);
      return;
    }

    const newWeights = { ...weights };
    newWeights[key] = value;
    
    let distributedSum = 0;
    otherKeys.forEach((k, idx) => {
      // Proportional decrease/increase
      const proportion = weights[k] / sumOthers;
      const change = difference * proportion;
      const newVal = Math.max(0, weights[k] - change);
      newWeights[k] = Number(newVal.toFixed(2));
      distributedSum += newWeights[k];
    });

    // Adjust any small floating point rounding to sum up precisely to 1.0
    const total = newWeights.desemprego + newWeights.inflacao + newWeights.gini + newWeights.pib;
    if (total !== 1.0) {
      const adjustment = Number((1.0 - total).toFixed(2));
      // Add small adjustment to the first available other key
      newWeights[otherKeys[0]] = Number((newWeights[otherKeys[0]] + adjustment).toFixed(2));
    }

    setWeights(newWeights);
  };

  const resetWeights = () => {
    setWeights({
      desemprego: 0.3,
      inflacao: 0.2,
      gini: 0.3,
      pib: 0.2,
    });
  };

  const getStatusLabel = (score: number) => {
    if (score < 30) return { label: 'Baixa Vulnerabilidade (Meta Técnica)', color: 'text-emerald-600 bg-emerald-50 border-emerald-200' };
    if (score < 50) return { label: 'Alerta Moderado', color: 'text-amber-600 bg-amber-50 border-amber-200' };
    if (score < 70) return { label: 'Vulnerabilidade Crítica', color: 'text-orange-600 bg-orange-50 border-orange-200' };
    return { label: 'Ineficiência Estrutural Severa', color: 'text-rose-600 bg-rose-50 border-rose-200' };
  };

  const ivigStatus = getStatusLabel(ivig);

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-6" id="ivig-panel">
      {/* Panel header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-100 pb-5" id="ivig-header">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-[#0f172a] text-slate-100 text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-md">Índice Exclusivo</span>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">Calculadora de Vulnerabilidade e Ineficiência (IVIG)</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">Auditador estatístico cruzando indicadores do IBGE para expor os maiores desafios de gestão pública.</p>
        </div>

        <div className="flex gap-2 mt-4 sm:mt-0 font-medium text-xs" id="ivig-tabs">
          <button
            onClick={() => setActiveTab('calculator')}
            className={`px-3 py-1.5 rounded-xl border transition-all duration-150 ${activeTab === 'calculator' ? 'bg-[#0f172a] border-[#0f172a] text-white font-semibold' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'}`}
          >
            Auditar Índice
          </button>
          <button
            onClick={() => setActiveTab('methodology')}
            className={`px-3 py-1.5 rounded-xl border transition-all duration-150 ${activeTab === 'methodology' ? 'bg-[#0f172a] border-[#0f172a] text-white font-semibold' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'}`}
          >
            Fórmula & Variáveis
          </button>
        </div>
      </div>

      {activeTab === 'calculator' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="ivig-calculator-container">
          {/* Left Column: Interactive weights audit */}
          <div className="lg:col-span-7 space-y-5" id="ivig-sliders-column">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-[#3b82f6]" /> Ajuste de Pesos Políticos / Sociais
              </span>
              <button
                onClick={resetWeights}
                className="text-[11px] text-slate-600 hover:text-slate-950 font-semibold flex items-center gap-1 bg-white border border-slate-200 px-2.5 py-1.5 rounded-xl transition shadow-sm"
              >
                <RefreshCw className="w-3 h-3 text-slate-500" /> Restaurar Padrão (30/20/30/20)
              </button>
            </div>

            {/* Slide: Unemployment */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2" id="slider-desemprego">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-700">Pilar Trabalho: Desemprego</span>
                <span className="font-mono text-slate-500 bg-white border border-slate-200/60 px-2 py-0.5 rounded-md font-semibold">{(weights.desemprego * 100).toFixed(0)}% de relevância</span>
              </div>
              <input
                type="range"
                min="0"
                max="0.8"
                step="0.05"
                value={weights.desemprego}
                onChange={(e) => handleWeightChange('desemprego', parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#3b82f6]"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>Dado real atual: {rawU.toLocaleString('pt-BR')}% ({getLatestPeriodName('desemprego')})</span>
                <span>Vulnerabilidade do Pilar: {scoreU.toFixed(0)}/100</span>
              </div>
            </div>

            {/* Slide: Gini */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2" id="slider-gini">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-700">Pilar Concentração Social: Desigualdade</span>
                <span className="font-mono text-slate-500 bg-white border border-slate-200/60 px-2 py-0.5 rounded-md font-semibold">{(weights.gini * 100).toFixed(0)}% de relevância</span>
              </div>
              <input
                type="range"
                min="0"
                max="0.8"
                step="0.05"
                value={weights.gini}
                onChange={(e) => handleWeightChange('gini', parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#3b82f6]"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>Dado real atual: {rawG.toLocaleString('pt-BR')} ({getLatestPeriodName('gini')})</span>
                <span>Vulnerabilidade do Pilar: {scoreG.toFixed(0)}/100</span>
              </div>
            </div>

            {/* Slide: Inflation */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2" id="slider-inflacao">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-700">Pilar Moeda: Inflação (IPCA)</span>
                <span className="font-mono text-slate-500 bg-white border border-slate-200/60 px-2 py-0.5 rounded-md font-semibold">{(weights.inflacao * 100).toFixed(0)}% de relevância</span>
              </div>
              <input
                type="range"
                min="0"
                max="0.8"
                step="0.05"
                value={weights.inflacao}
                onChange={(e) => handleWeightChange('inflacao', parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#3b82f6]"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>Dado real atual: {rawI.toLocaleString('pt-BR')}% ({getLatestPeriodName('inflacao')})</span>
                <span>Vulnerabilidade do Pilar: {scoreI.toFixed(0)}/100</span>
              </div>
            </div>

            {/* Slide: GDP */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2" id="slider-pib">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-700">Pilar Desenvolvimento: Crescimento PIB</span>
                <span className="font-mono text-slate-500 bg-white border border-slate-200/60 px-2 py-0.5 rounded-md font-semibold">{(weights.pib * 100).toFixed(0)}% de relevância</span>
              </div>
              <input
                type="range"
                min="0"
                max="0.8"
                step="0.05"
                value={weights.pib}
                onChange={(e) => handleWeightChange('pib', parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#3b82f6]"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>Dado real atual: {rawP.toLocaleString('pt-BR')}% ({getLatestPeriodName('pib')})</span>
                <span>Vulnerabilidade do Pilar: {scoreP.toFixed(0)}/100</span>
              </div>
            </div>
          </div>

          {/* Right Column: Score Display and Audit Verdict */}
          <div className="lg:col-span-5 flex flex-col justify-between border border-slate-200/80 p-6 rounded-2xl bg-slate-50 space-y-6" id="ivig-verdict-column">
            <div className="text-center space-y-3" id="ivig-score-gauge">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pontuação IVIG Geral</p>
              <div className="relative inline-flex items-center justify-center">
                <span className="text-5xl font-black font-mono text-slate-900 tracking-tight">{ivig.toFixed(1)}</span>
                <span className="text-xs font-semibold text-slate-400 ml-1">/ 100</span>
              </div>
              <div className={`text-xs font-semibold border px-3 py-1.5 rounded-full inline-block ${ivigStatus.color}`} id="ivig-status-pill">
                {ivigStatus.label}
              </div>
            </div>

            <div className="bg-white border border-slate-200/80 p-4 rounded-xl text-xs space-y-2.5 text-slate-600" id="ivig-pilar-breakdown">
              <p className="font-bold text-slate-800 uppercase tracking-wide text-[10px] border-b border-slate-100 pb-1">Composição Proporcional</p>
              <div className="flex justify-between items-center">
                <span>Pilar Trabalho</span>
                <span className="font-mono font-bold text-slate-800">{(scoreU * weights.desemprego).toFixed(1)} pts</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Pilar Concentração Social</span>
                <span className="font-mono font-bold text-slate-800">{(scoreG * weights.gini).toFixed(1)} pts</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Pilar Moeda</span>
                <span className="font-mono font-bold text-slate-800">{(scoreI * weights.inflacao).toFixed(1)} pts</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Pilar Desenvolvimento</span>
                <span className="font-mono font-bold text-slate-800">{(scoreP * weights.pib).toFixed(1)} pts</span>
              </div>
            </div>

            <div className="p-4 bg-[#0f172a] text-slate-100 text-xs rounded-xl flex items-start gap-2.5 shadow-sm" id="ivig-audit-verdict">
              <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#3b82f6]">Veredicto Técnico do Auditor</p>
                <p className="mt-1 text-slate-400 leading-normal text-[11px]">
                  {ivig > 60 
                    ? 'A combinação dos indicadores oficiais do IBGE aponta uma ineficiência estrutural severa de gestão pública. Há gargalos sérios na distribuição de renda concomitantes a um mercado de trabalho com sinais de subemprego e desocupação mascarada.'
                    : 'Os indicadores demonstram vulnerabilidade moderada. Embora haja estabilidade monetária parcial, a desigualdade nacional (Índice de Gini) e o pífio crescimento produtivo mantêm a vulnerabilidade social cronicamente elevada.'
                  }
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6 text-slate-600 text-xs leading-relaxed" id="ivig-methodology-container">
          <div className="bg-slate-50 border border-slate-200/80 p-5 rounded-2xl" id="methodology-formula">
            <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" /> Metodologia Estatística do IVIG
            </h3>
            <p className="mb-4 text-slate-600 leading-normal">
              O <strong>Índice de Vulnerabilidade e Ineficiência de Gestão (IVIG)</strong> é um indicador composto que varia de <strong>0 a 100</strong>, projetado para mensurar falhas de governança, crises de produtividade e assimetrias de riqueza. Cada indicador de base é normalizado linearmente contra limites técnicos ideais e catastróficos estabelecidos pela literatura macroeconômica.
            </p>

            <div className="bg-white border border-slate-200/80 p-4 rounded-xl font-mono text-center overflow-x-auto text-sm text-slate-800 mb-4 font-bold" id="formula-latex">
              IVIG = Σ (Score<sub>i</sub> × Peso<sub>i</sub>)
            </div>

            <p className="mb-3 text-slate-700 font-semibold">Os componentes individuais (Score<sub>i</sub>) são normalizados com as seguintes equações:</p>
            
            <ul className="space-y-3 pl-4 list-disc text-slate-600" id="normalization-equations">
              <li>
                <strong>Trabalho (Desemprego - U):</strong> Normalizado de 4,5% (score 0, pleno emprego técnico) a 15% (score 100, recessão profunda). 
                <span className="block font-mono bg-white px-2 py-0.5 border border-slate-200/60 rounded inline-block mt-1 font-semibold text-[#3b82f6]">Score = max(0, min(100, ((U - 4.5) / 10.5) * 100))</span>
              </li>
              <li>
                <strong>Desigualdade (Gini - G):</strong> Normalizado de 0,400 (score 0, patamar europeu/médio) a 0.560 (score 100, extrema concentração).
                <span className="block font-mono bg-white px-2 py-0.5 border border-slate-200/60 rounded inline-block mt-1 font-semibold text-[#3b82f6]">Score = max(0, min(100, ((G - 0.400) / 0.160) * 100))</span>
              </li>
              <li>
                <strong>Moeda (Inflação - I):</strong> Desvio absoluto do centro da meta técnica (3,0%). Desvios iguais ou superiores a 12,0% recebem pontuação máxima de ineficiência.
                <span className="block font-mono bg-white px-2 py-0.5 border border-slate-200/60 rounded inline-block mt-1 font-semibold text-[#3b82f6]">Score = max(0, min(100, (|I - 3.0| / 9.0) * 100))</span>
              </li>
              <li>
                <strong>PIB (Crescimento - P):</strong> Normalizado de 3,5% ao ano (score 0, ritmo saudável) a -2,0% (score 100, recessão severa).
                <span className="block font-mono bg-white px-2 py-0.5 border border-slate-200/60 rounded inline-block mt-1 font-semibold text-[#3b82f6]">Score = max(0, min(100, ((3.5 - P) / 5.5) * 100))</span>
              </li>
            </ul>
          </div>

          <div className="flex gap-3 text-slate-500 leading-normal" id="methodology-transparency-note">
            <HelpCircle className="w-5 h-5 shrink-0 text-slate-400 mt-0.5" />
            <p className="text-[11px] leading-relaxed">
              <strong>Auditoria e Transparência:</strong> Este índice não possui finalidade partidária ou eleitoral, configurando-se estritamente como modelo estatístico sintético de auditoria pública. O código-fonte realiza cálculos lineares em TypeScript baseados estritamente na API oficial do IBGE SIDRA. Qualquer alteração nos pesos altera o índice em tempo real, permitindo simulações customizadas de impacto.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
