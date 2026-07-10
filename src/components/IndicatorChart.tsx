/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  Cell,
} from 'recharts';
import { IndicatorDataPoint, IndicatorMetadata } from '../types';
import { TrendingDown, TrendingUp, HelpCircle } from 'lucide-react';

interface IndicatorChartProps {
  data: IndicatorDataPoint[];
  metadata: IndicatorMetadata;
  selectedRegion: string;
}

export default function IndicatorChart({ data, metadata, selectedRegion }: IndicatorChartProps) {
  // Filter data for the selected region
  const filteredData = data.filter(pt => pt.regionCode === selectedRegion);

  // If we are looking at states comparison, we gather the latest period's data for all states
  // find the latest period available that has multiple states
  const stateDataPoints = data.filter(pt => pt.regionCode !== '1');
  const periods = Array.from(new Set(stateDataPoints.map(pt => pt.periodCode))).sort();
  const latestPeriod = periods[periods.length - 1];
  
  const comparisonData = stateDataPoints
    .filter(pt => pt.periodCode === latestPeriod)
    .sort((a, b) => b.value - a.value); // Sort highest to lowest

  if (filteredData.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-80 bg-slate-50 border border-slate-100 rounded-2xl p-6 text-center" id="chart-no-data">
        <HelpCircle className="w-12 h-12 text-slate-300 mb-2" />
        <p className="text-slate-500 font-medium">Nenhum dado encontrado para a região selecionada.</p>
        <p className="text-xs text-slate-400 mt-1">Selecione "Brasil" ou outra região com dados históricos disponíveis.</p>
      </div>
    );
  }

  // Calculate some simple stats for the visual cards
  const latestPoint = filteredData[filteredData.length - 1];
  const previousPoint = filteredData.length > 1 ? filteredData[filteredData.length - 2] : null;
  const difference = previousPoint ? latestPoint.value - previousPoint.value : 0;
  const isUp = difference > 0;

  // Render a custom tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl shadow-xl text-xs font-sans text-slate-100" id="custom-tooltip">
          <p className="font-semibold mb-1 text-slate-300">{payload[0].payload.periodName}</p>
          <p className="font-mono text-sm text-[#3b82f6]">
            {metadata.name}: <span className="font-bold">{payload[0].value.toLocaleString('pt-BR')}{metadata.unit}</span>
          </p>
          <p className="text-[10px] text-slate-400 mt-1">Região: {payload[0].payload.regionName}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6" id="indicator-chart-container">
      {/* Mini stats row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5" id="chart-stats-grid">
        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm" id="stat-card-latest">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Último Registro</p>
          <p className="text-2xl font-bold font-sans text-slate-900 mt-2">
            {latestPoint.value.toLocaleString('pt-BR')}
            <span className="text-sm font-medium text-slate-500 ml-1">{metadata.unit}</span>
          </p>
          <p className="text-xs text-slate-400 mt-1 font-medium">{latestPoint.periodName}</p>
        </div>

        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm" id="stat-card-variation">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Variação Imediata</p>
          <div className="flex items-baseline space-x-2 mt-2">
            <span className={`text-2xl font-bold font-sans ${difference === 0 ? 'text-slate-600' : isUp ? 'text-rose-600' : 'text-emerald-600'}`}>
              {difference === 0 ? 'Estável' : `${isUp ? '+' : ''}${difference.toLocaleString('pt-BR')}${metadata.unit}`}
            </span>
            {difference !== 0 && (
              <span>
                {isUp ? (
                  <TrendingUp className="w-5 h-5 text-rose-500 inline" />
                ) : (
                  <TrendingDown className="w-5 h-5 text-emerald-500 inline" />
                )}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-1">
            {previousPoint ? `Comparado a ${previousPoint.periodName}` : 'Sem histórico anterior'}
          </p>
        </div>

        <div className="bg-[#0f172a] border border-slate-800/80 p-5 rounded-2xl shadow-sm text-slate-100" id="stat-card-interpretation">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Metas Saudáveis (Critério Técnico)</p>
          <p className="text-md font-bold text-[#3b82f6] mt-2">
            {metadata.id === 'desemprego' && 'Alvo: ≤ 4.5%'}
            {metadata.id === 'inflacao' && 'Alvo: 3.0% (Centro)'}
            {metadata.id === 'pib' && 'Alvo: ≥ 3.5%'}
            {metadata.id === 'gini' && 'Alvo: ≤ 0.400'}
            {metadata.id === 'rendimento' && 'Alvo: ≥ R$ 4.500'}
          </p>
          <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
            {metadata.id === 'desemprego' && 'Taxas acima do alvo apontam desocupação estrutural e informalidade.'}
            {metadata.id === 'inflacao' && 'Valores distantes da meta corroem o salário real e geram incerteza fiscal.'}
            {metadata.id === 'pib' && 'Crescimento aquém do alvo demonstra ineficiência produtiva crônica.'}
            {metadata.id === 'gini' && 'Valores elevados refletem severa desigualdade na redistribuição nacional.'}
            {metadata.id === 'rendimento' && 'Remuneração abaixo do teto expõe precarização e baixo valor agregado.'}
          </p>
        </div>
      </div>

      {/* Primary Historical Chart */}
      <div className="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-sm" id="historical-chart-panel">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
          <div>
            <h3 className="text-lg font-bold text-slate-900 tracking-tight">Série Temporal Histórica</h3>
            <p className="text-xs text-slate-500">Evolução do indicador ao longo do tempo (Dados Oficiais)</p>
          </div>
          <span className="text-[11px] font-mono font-semibold text-slate-500 bg-slate-50 border border-slate-200/80 px-2.5 py-1 rounded-full mt-2 sm:mt-0">
            Região: {filteredData[0].regionName}
          </span>
        </div>

        <div className="h-72 w-full" id="historical-recharts-container">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={filteredData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis
                dataKey="periodName"
                tickLine={false}
                axisLine={false}
                tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'monospace' }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'monospace' }}
                domain={['auto', 'auto']}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#3b82f6"
                strokeWidth={3}
                dot={{ r: 4, strokeWidth: 1, fill: '#3b82f6' }}
                activeDot={{ r: 6, strokeWidth: 0, fill: '#10b981' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Regional Comparison (State Level) */}
      {selectedRegion === '1' && comparisonData.length > 0 && (
        <div className="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-sm animate-fade-in" id="regional-comparison-panel">
          <div className="mb-6">
            <h3 className="text-lg font-bold text-slate-900 tracking-tight">Disparidade Regional (Unidades da Federação)</h3>
            <p className="text-xs text-slate-500">
              Comparação direta entre estados brasileiros no período mais recente disponível ({latestPeriod ? latestPeriod.replace(/(\d{4})(\d{2})/, '$2/$1') : ''})
            </p>
          </div>

          <div className="h-64 w-full" id="regional-recharts-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis
                  dataKey="regionName"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: '#64748b', fontSize: 10 }}
                  interval={0}
                  tickFormatter={(val) => {
                    // Truncate state names if too long
                    return val.length > 8 ? `${val.substring(0, 6)}..` : val;
                  }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'monospace' }}
                />
                <Tooltip
                  cursor={{ fill: '#f8fafc' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-[#0f172a] text-slate-50 p-2.5 rounded-xl border border-slate-800 shadow-lg text-xs font-sans">
                          <p className="font-semibold text-slate-300">{payload[0].payload.regionName}</p>
                          <p className="font-mono text-[#3b82f6] mt-1 font-bold">
                            {payload[0].value.toLocaleString('pt-BR')}{metadata.unit}
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {comparisonData.map((entry, index) => {
                    // Highlight highest with different color or gradient
                    const isHighest = index === 0;
                    const isLowest = index === comparisonData.length - 1;
                    let barColor = '#475569'; // default slate-600
                    
                    if (metadata.category === 'social') {
                      // For social indicators like unemployment, higher is worse, so red/rose
                      if (metadata.id === 'desemprego' || metadata.id === 'gini') {
                        barColor = isHighest ? '#f43f5e' : isLowest ? '#10b981' : '#64748b';
                      } else { // Rendimento, higher is better, so green
                        barColor = isHighest ? '#10b981' : isLowest ? '#f43f5e' : '#64748b';
                      }
                    } else if (metadata.id === 'inflacao') {
                      // High inflation is bad, lower is better
                      barColor = isHighest ? '#f43f5e' : isLowest ? '#10b981' : '#64748b';
                    } else if (metadata.id === 'pib') {
                      // High PIB is good, lower is bad
                      barColor = isHighest ? '#10b981' : isLowest ? '#f43f5e' : '#64748b';
                    }

                    return <Cell key={`cell-${index}`} fill={barColor} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Inequality insight caption */}
          <div className="mt-4 p-4 bg-slate-50 border border-slate-200/80 rounded-xl flex items-start gap-3 text-xs text-slate-600" id="regional-insight-caption">
            <div className="p-1 bg-white border border-slate-200 rounded-lg text-slate-400 font-mono font-bold mt-0.5">UF</div>
            <div>
              <p className="font-semibold text-slate-800">Assimetria Federativa Detectada</p>
              <p className="mt-0.5 leading-relaxed">
                A disparidade entre {comparisonData[0]?.regionName} ({comparisonData[0]?.value.toLocaleString('pt-BR')}{metadata.unit}) e {comparisonData[comparisonData.length - 1]?.regionName} ({comparisonData[comparisonData.length - 1]?.value.toLocaleString('pt-BR')}{metadata.unit}) evidencia desequilíbrios estruturais profundos na federação brasileira, demandando descentralização e reformas urgentes.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
