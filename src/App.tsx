/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  TrendingUp,
  AlertTriangle,
  BookOpen,
  Info,
  Server,
  Activity,
  Globe,
  Sliders,
  ChevronRight,
  Database,
  BarChart3,
  HelpCircle,
} from 'lucide-react';
import { IndicatorDataPoint, IndicatorMetadata, Region } from './types';
import IndicatorChart from './components/IndicatorChart';
import InefficiencyIndex from './components/InefficiencyIndex';
import MethodologyPanel from './components/MethodologyPanel';
import { METADATA_LIST, STATES_LIST, FALLBACK_DETAILS } from './fallbackData';
// @ts-ignore
import brazilFlag from './assets/images/brazil_flag_1783648003367.jpg';

export default function App() {
  const [indicators, setIndicators] = useState<IndicatorMetadata[]>([]);
  const [states, setStates] = useState<Region[]>([]);
  const [selectedIndicatorId, setSelectedIndicatorId] = useState<string>('desemprego');
  const [selectedRegion, setSelectedRegion] = useState<string>('1'); // '1' is Brasil
  const [allData, setAllData] = useState<Record<string, IndicatorDataPoint[]>>({});
  const [isRealData, setIsRealData] = useState<Record<string, boolean>>({});
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'charts' | 'calculator' | 'methodology'>('charts');

  useEffect(() => {
    async function loadInitialData() {
      try {
        setIsLoading(true);
        setError(null);

        let indList: IndicatorMetadata[] = [];
        let stList: Region[] = [];
        let dataMap: Record<string, IndicatorDataPoint[]> = {};
        let realMap: Record<string, boolean> = {};

        // Detect environment or try fetching indicators/states metadata from Express backend
        let useClientSideFallback = false;
        try {
          const [indResponse, statesResponse] = await Promise.all([
            fetch('/api/indicators'),
            fetch('/api/states'),
          ]);

          if (indResponse.ok && statesResponse.ok) {
            indList = await indResponse.json();
            stList = await statesResponse.json();
          } else {
            useClientSideFallback = true;
          }
        } catch (e) {
          console.warn('Servidor local não respondendo, alternando para integração direta client-side:', e);
          useClientSideFallback = true;
        }

        if (useClientSideFallback) {
          indList = METADATA_LIST;
          stList = STATES_LIST;
        }

        setIndicators(indList);
        setStates(stList);

        // Fetch each indicator's data
        const dataPromises = indList.map(async (ind) => {
          if (!useClientSideFallback) {
            // Try backend API first
            try {
              const res = await fetch(`/api/data/${ind.id}`);
              if (res.ok) {
                const result = await res.json();
                return {
                  id: ind.id,
                  data: result.data || [],
                  isReal: result.isRealData ?? false,
                };
              }
            } catch (e) {
              console.warn(`Falha na API para ${ind.id}, tentando direto na API SIDRA ou base local:`, e);
            }
          }

          // Client-side fallback: fetch directly from SIDRA API from the browser
          try {
            console.log(`[CLIENT-SIDE] Buscando dados do IBGE SIDRA para: ${ind.name} (Tabela ${ind.tableCode})...`);
            const nationalUrl = `https://api.sidra.ibge.gov.br/values/t/${ind.tableCode}/n1/all/v/${ind.variableCode}/p/last%2018`;
            const stateUrl = `https://api.sidra.ibge.gov.br/values/t/${ind.tableCode}/n3/all/v/${ind.variableCode}/p/last%204`;

            const fetchWithTimeout = async (url: string) => {
              const controller = new AbortController();
              const id = setTimeout(() => controller.abort(), 4000);
              try {
                const response = await fetch(url, { signal: controller.signal });
                clearTimeout(id);
                if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
                return await response.json();
              } catch (err) {
                clearTimeout(id);
                throw err;
              }
            };

            const [nationalRaw, stateRaw] = await Promise.all([
              fetchWithTimeout(nationalUrl).catch(() => null),
              fetchWithTimeout(stateUrl).catch(() => null)
            ]);

            const parseSidraResponse = (sidraJson: any[]): IndicatorDataPoint[] => {
              if (!Array.isArray(sidraJson) || sidraJson.length <= 1) return [];
              const header = sidraJson[0];
              const dataItems = sidraJson.slice(1);
              let periodKeyC = 'D3C';
              let periodKeyN = 'D3N';

              for (const [key, value] of Object.entries(header)) {
                if (typeof value === 'string' && (value.includes('Trimestre') || value.includes('Mês') || value.includes('Ano') || value.includes('Período'))) {
                  periodKeyN = key;
                  periodKeyC = key.replace('N', 'C');
                  break;
                }
              }

              return dataItems
                .map((item: any) => {
                  const valStr = item.V;
                  const value = (valStr === '-' || valStr === '...' || valStr === '..' || !valStr) ? 0 : parseFloat(valStr);
                  return {
                    periodCode: item[periodKeyC] || item.D3C || '',
                    periodName: item[periodKeyN] || item.D3N || '',
                    regionCode: item.D1C || '1',
                    regionName: item.D1N || 'Brasil',
                    value: isNaN(value) ? 0 : value,
                  };
                })
                .filter(pt => pt.periodCode !== '');
            };

            let dataPoints: IndicatorDataPoint[] = [];
            if (nationalRaw) dataPoints = [...dataPoints, ...parseSidraResponse(nationalRaw)];
            if (stateRaw) dataPoints = [...dataPoints, ...parseSidraResponse(stateRaw)];

            if (dataPoints.length > 0) {
              dataPoints.sort((a, b) => a.periodCode.localeCompare(b.periodCode));
              console.log(`[CLIENT-SIDE] Sucesso ao obter ${dataPoints.length} registros reais para ${ind.id}.`);
              return { id: ind.id, data: dataPoints, isReal: true };
            }
          } catch (e: any) {
            console.warn(`[CLIENT-SIDE] Falha na integração direta com o SIDRA para ${ind.id}:`, e.message);
          }

          // Absolute fallback: Local static high-fidelity database
          const localDetails = FALLBACK_DETAILS[ind.id];
          return {
            id: ind.id,
            data: localDetails ? localDetails.data : [],
            isReal: false,
          };
        });

        const results = await Promise.all(dataPromises);
        results.forEach((res) => {
          dataMap[res.id] = res.data;
          realMap[res.id] = res.isReal;
        });

        setAllData(dataMap);
        setIsRealData(realMap);
        setIsLoading(false);
      } catch (err: any) {
        console.error('Erro de inicialização', err);
        setError(err.message || 'Erro inesperado ao carregar o painel.');
        setIsLoading(false);
      }
    }

    loadInitialData();
  }, []);

  const selectedIndicator = indicators.find((ind) => ind.id === selectedIndicatorId);
  const activeSeries = allData[selectedIndicatorId] || [];
  const activeIsReal = isRealData[selectedIndicatorId] ?? false;

  // Filter state list to only show states that actually have data points in the active series
  const activeStates = states.filter((st) =>
    activeSeries.some((pt) => pt.regionCode === st.code)
  );

  return (
    <div className="flex h-screen bg-[#f8fafc] text-slate-800 overflow-hidden font-sans" id="app-root">
      {/* Left Sidebar (aside) from Sleek Interface Theme */}
      <aside className="hidden md:flex flex-col w-60 bg-[#0f172a] text-slate-300 p-6 shrink-0 border-r border-slate-800/60 justify-between select-none" id="app-sidebar">
        <div className="space-y-8">
          {/* Logo with blue icon */}
          <div className="flex items-center gap-3 font-bold text-lg text-white" id="sidebar-logo">
            <div className="w-8 h-8 bg-[#3b82f6] rounded-lg flex items-center justify-center text-white font-bold shrink-0">
              <Activity className="w-4 h-4 text-white" />
            </div>
            <span className="tracking-tight text-[17px]">SIDRA Insight</span>
          </div>

          {/* Navigation block */}
          <nav className="flex flex-col gap-1.5" id="sidebar-nav">
            <button
              onClick={() => setActiveTab('charts')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[13px] font-semibold transition-all duration-200 ${
                activeTab === 'charts'
                  ? 'bg-white/10 text-white shadow-sm'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
              }`}
              id="nav-item-charts"
            >
              <BarChart3 className="w-4 h-4 shrink-0" />
              <span>Painel Geral</span>
            </button>
            <button
              onClick={() => setActiveTab('calculator')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[13px] font-semibold transition-all duration-200 ${
                activeTab === 'calculator'
                  ? 'bg-white/10 text-white shadow-sm'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
              }`}
              id="nav-item-calculator"
            >
              <Sliders className="w-4 h-4 shrink-0" />
              <span>Calculadora IVIG</span>
            </button>
            <button
              onClick={() => setActiveTab('methodology')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[13px] font-semibold transition-all duration-200 ${
                activeTab === 'methodology'
                  ? 'bg-white/10 text-white shadow-sm'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
              }`}
              id="nav-item-methodology"
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Auditoria & Fontes</span>
            </button>
          </nav>

          {/* Brazilian Flag Showcase */}
          <div className="pt-2 border-t border-slate-800/40" id="sidebar-flag-showcase">
            <div className="bg-slate-900/40 border border-slate-800/50 p-3 rounded-2xl flex flex-col items-center justify-center gap-2 text-center" id="flag-container">
              <img 
                src={brazilFlag} 
                alt="Bandeira do Brasil"
                className="w-28 h-auto rounded-lg shadow-md border border-slate-700/40 object-cover"
                id="brazil-flag-image"
                referrerPolicy="no-referrer"
              />
              <div className="text-[10px] text-slate-400 font-semibold font-sans tracking-wide uppercase">
                Território Nacional
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Status / API Badge */}
        <div className="bg-slate-900/60 border border-slate-800/60 p-4 rounded-xl space-y-1.5" id="sidebar-api-badge">
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-400">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></span>
            <span>Servidor SIDRA</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-normal">
            {isLoading
              ? 'Sincronizando...'
              : Object.values(isRealData).some(v => v)
              ? 'Status: Conectado ao SIDRA'
              : 'Modo Resiliência Ativo'}
          </p>
          <p className="text-[9px] text-slate-500 font-mono">Sincronização: Agora</p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden" id="main-scroll-container">
        {/* Top bar indicating connection status */}
        <div className="bg-white border-b border-slate-200/60 py-3 px-6 flex justify-between items-center text-xs font-medium shrink-0" id="top-status-bar">
          <div className="flex items-center gap-2">
            <Server className="w-4 h-4 text-blue-500" />
            <span className="text-slate-600 hidden sm:inline">Servidor Integrado à API do SIDRA (IBGE)</span>
            <span className="text-slate-600 inline sm:hidden">API SIDRA (IBGE)</span>
          </div>
          <div className="flex items-center gap-3">
            {isLoading ? (
              <span className="text-slate-400">Sincronizando...</span>
            ) : Object.values(isRealData).some(v => v) ? (
              <span className="text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100 inline-flex items-center gap-1 font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 inline-block"></span>
                API Conectada
              </span>
            ) : (
              <span className="text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-100 inline-flex items-center gap-1 font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block"></span>
                Base Local Ativa
              </span>
            )}
            <span className="text-slate-400 font-mono text-[10px]">V1.2.0</span>
          </div>
        </div>

        {/* Scrollable content container */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6" id="scrollable-inner-content">
          {/* Mobile Top Navigation (visible only on mobile) */}
          <div className="md:hidden flex flex-col gap-3 pb-4 border-b border-slate-200" id="mobile-top-nav">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
                <div className="w-6 h-6 bg-[#3b82f6] rounded flex items-center justify-center text-white font-bold shrink-0">
                  <Activity className="w-3.5 h-3.5" />
                </div>
                <span className="tracking-tight text-slate-900">SIDRA Insight</span>
              </div>
              <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">Observatório</span>
            </div>
            
            {/* Mobile navigation tab buttons */}
            <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl text-center font-medium text-[11px]" id="mobile-nav-tabs">
              <button
                onClick={() => setActiveTab('charts')}
                className={`py-1.5 rounded-lg transition-all duration-150 ${activeTab === 'charts' ? 'bg-white shadow-sm text-slate-900 font-semibold' : 'text-slate-500'}`}
              >
                Painel Geral
              </button>
              <button
                onClick={() => setActiveTab('calculator')}
                className={`py-1.5 rounded-lg transition-all duration-150 ${activeTab === 'calculator' ? 'bg-white shadow-sm text-slate-900 font-semibold' : 'text-slate-500'}`}
              >
                Vulnerabilidade
              </button>
              <button
                onClick={() => setActiveTab('methodology')}
                className={`py-1.5 rounded-lg transition-all duration-150 ${activeTab === 'methodology' ? 'bg-white shadow-sm text-slate-900 font-semibold' : 'text-slate-500'}`}
              >
                Auditoria
              </button>
            </div>
          </div>

          {/* Page Header matching Sleek Interface Theme */}
          <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-200/60 pb-5 gap-4" id="page-header-title">
            <div className="space-y-1">
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900" id="dashboard-title">
                {activeTab === 'charts' && 'Observatório de Eficiência Nacional'}
                {activeTab === 'calculator' && 'Simulador de Ineficiência & Vulnerabilidade'}
                {activeTab === 'methodology' && 'Auditoria de Metodologia e Fontes'}
              </h1>
              <p className="text-sm text-slate-500" id="dashboard-subtitle">
                {activeTab === 'charts' && 'Monitoramento de indicadores sociais e econômicos via API IBGE (SIDRA)'}
                {activeTab === 'calculator' && 'Calculadora e auditor de indicadores sintéticos com base no IBGE'}
                {activeTab === 'methodology' && 'Rigor técnico, tabelas oficiais e metodologia científica para verificação pública'}
              </p>
            </div>
            
            {/* Top Right Action buttons matching template */}
            <div className="flex gap-2.5" id="header-action-buttons">
              <button 
                onClick={() => window.print()}
                className="px-4 py-2 bg-white border border-slate-200 text-slate-700 font-semibold text-xs rounded-xl hover:bg-slate-50 transition shadow-sm inline-flex items-center gap-1.5"
              >
                Exportar Relatório
              </button>
              <button 
                onClick={() => {
                  setIsLoading(true);
                  const indId = selectedIndicatorId;
                  fetch(`/api/data/${indId}`)
                    .then(res => res.json())
                    .then(result => {
                      setAllData(prev => ({ ...prev, [indId]: result.data || [] }));
                      setIsRealData(prev => ({ ...prev, [indId]: result.isRealData ?? false }));
                      setIsLoading(false);
                    })
                    .catch(() => setIsLoading(false));
                }}
                className="px-4 py-2 bg-[#3b82f6] text-white font-semibold text-xs rounded-xl hover:bg-blue-600 transition shadow-sm inline-flex items-center gap-1.5"
              >
                Nova Consulta SIDRA
              </button>
            </div>
          </header>

          {/* Loading and Error States */}
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-20 space-y-3" id="loading-spinner">
              <div className="relative w-12 h-12">
                <div className="absolute inset-0 rounded-full border-4 border-slate-200"></div>
                <div className="absolute inset-0 rounded-full border-4 border-slate-900 border-t-transparent animate-spin"></div>
              </div>
              <p className="text-sm text-slate-500 font-medium">Sincronizando tabelas com o IBGE SIDRA...</p>
              <p className="text-xs text-slate-400">Normalizando dados brutos e estruturando os pilares</p>
            </div>
          )}

          {error && (
            <div className="bg-rose-50 border border-rose-100 p-6 rounded-3xl flex items-start gap-4 text-rose-800" id="error-banner">
              <AlertTriangle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-lg">Falha de Comunicação</p>
                <p className="text-sm text-rose-700/90 mt-1">{error}</p>
                <button
                  onClick={() => window.location.reload()}
                  className="mt-3 bg-rose-600 text-white font-semibold text-xs px-4 py-2 rounded-xl hover:bg-rose-700 transition"
                >
                  Tentar Novamente
                </button>
              </div>
            </div>
          )}

          {/* Main Dashboard Panel */}
          {!isLoading && !error && (
            <AnimatePresence mode="wait">
              {activeTab === 'charts' && (
                <motion.div
                  key="charts-tab"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.2 }}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-8"
                  id="charts-grid-layout"
                >
                  {/* Left Controls Column (Sidebar) */}
                  <div className="lg:col-span-4 space-y-6" id="sidebar-controls">
                    
                    {/* Selector card */}
                    <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-5" id="control-panel-card">
                      <div className="space-y-1">
                        <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                          <Sliders className="w-4 h-4 text-blue-500" /> Seleção de Indicadores
                        </h2>
                        <p className="text-[11px] text-slate-500">Selecione uma série para auditar as metas de governança.</p>
                      </div>

                      {/* Indicator Buttons */}
                      <div className="space-y-2" id="indicators-list-selectors">
                        {indicators.map((ind) => {
                          const isSelected = ind.id === selectedIndicatorId;
                          return (
                            <button
                              key={ind.id}
                              onClick={() => {
                                setSelectedIndicatorId(ind.id);
                                // Reset region if activeSeries doesn't contain this region
                                const series = allData[ind.id] || [];
                                if (!series.some((pt) => pt.regionCode === selectedRegion)) {
                                  setSelectedRegion('1');
                                }
                              }}
                              className={`w-full text-left p-3.5 rounded-xl border text-xs transition-all duration-200 flex justify-between items-center group ${
                                isSelected
                                  ? 'bg-[#0f172a] border-[#0f172a] text-white font-semibold shadow-sm'
                                  : 'bg-white border-slate-200/80 hover:bg-slate-50 hover:border-slate-300 text-slate-700'
                              }`}
                              id={`btn-indicator-${ind.id}`}
                            >
                              <div className="space-y-0.5">
                                <span className="block font-semibold tracking-tight text-[13px]">{ind.name}</span>
                                <span className={`block text-[10px] font-mono font-medium ${isSelected ? 'text-blue-300' : 'text-slate-400'}`}>
                                  Tabela SIDRA {ind.tableCode} • {ind.frequency}
                                </span>
                              </div>
                              <ChevronRight className={`w-4 h-4 transition-transform duration-200 ${isSelected ? 'text-blue-300 translate-x-0.5' : 'text-slate-300 group-hover:text-slate-500'}`} />
                            </button>
                          );
                        })}
                      </div>

                      {/* Region Selector (conditional based on selected indicator data) */}
                      {activeStates.length > 0 && (
                        <div className="pt-4 border-t border-slate-100 space-y-2" id="region-selector-block">
                          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                            <Globe className="w-3.5 h-3.5 text-blue-500" /> Escopo Territorial
                          </span>
                          <div className="grid grid-cols-2 gap-2" id="region-grid-selectors">
                            <button
                              onClick={() => setSelectedRegion('1')}
                              className={`px-3 py-2 rounded-xl text-xs font-semibold border transition text-center ${
                                selectedRegion === '1'
                                  ? 'bg-[#0f172a] border-[#0f172a] text-white shadow-sm'
                                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                              }`}
                              id="btn-region-brasil"
                            >
                              Brasil (Geral)
                            </button>
                            <select
                              value={selectedRegion === '1' ? '' : selectedRegion}
                              onChange={(e) => setSelectedRegion(e.target.value || '1')}
                              className={`px-2 py-2 rounded-xl text-xs font-medium border bg-white cursor-pointer transition ${
                                selectedRegion !== '1'
                                  ? 'border-blue-500 text-blue-600 font-semibold'
                                  : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                              }`}
                              id="select-region-state"
                            >
                              <option value="">Estados (UF)</option>
                              {activeStates.map((st) => (
                                <option key={st.code} value={st.code}>
                                  {st.uf} - {st.name}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Deep analytical card detailing the Governance Challenge */}
                    {selectedIndicator && (
                      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4" id="governance-challenge-card">
                        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                          <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                          <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">O Gargalo de Gestão Pública</span>
                        </div>
                        
                        <p className="text-xs text-slate-600 leading-relaxed font-sans">
                          {selectedIndicator.governmentChallenge}
                        </p>

                        <div className="p-3 bg-rose-50/50 border border-rose-100/60 rounded-xl flex items-start gap-2.5 text-[11px] text-rose-900" id="challenge-caution">
                          <Info className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                          <div>
                            <p className="font-semibold text-rose-800">Nota da Auditoria Técnica</p>
                            <p className="mt-0.5 text-rose-700/90 leading-normal">
                              Estes dados revelam que o maior gargalo nacional não é a falta de recursos federais, mas sim a ineficiência alocativa estrutural de despesas e a lentidão em reformas tributárias fundamentais.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Dynamic Index Quick Glance Widget */}
                    <div className="bg-[#0f172a] border border-slate-800 rounded-2xl p-5 text-slate-100 flex items-center justify-between shadow-md" id="ivig-shortcut-card">
                      <div className="space-y-1">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Índice Sintético de Ineficiência</span>
                        <p className="text-sm font-bold text-[#3b82f6]">Auditar Equações do IVIG</p>
                      </div>
                      <button
                        onClick={() => setActiveTab('calculator')}
                        className="bg-white text-slate-900 font-bold text-xs px-3 py-2 rounded-xl shadow hover:bg-slate-50 transition-all"
                      >
                        Acessar
                      </button>
                    </div>
                  </div>

                  {/* Right Interactive Visualizer Column */}
                  <div className="lg:col-span-8 space-y-6" id="visualizer-content">
                    {selectedIndicator && (
                      <IndicatorChart
                        data={activeSeries}
                        metadata={selectedIndicator}
                        selectedRegion={selectedRegion}
                      />
                    )}
                  </div>
                </motion.div>
              )}

              {activeTab === 'calculator' && (
                <motion.div
                  key="calculator-tab"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.2 }}
                  id="calculator-tab-panel"
                >
                  <InefficiencyIndex allData={allData} />
                </motion.div>
              )}

              {activeTab === 'methodology' && (
                <motion.div
                  key="methodology-tab"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.2 }}
                  id="methodology-tab-panel"
                >
                  <MethodologyPanel />
                </motion.div>
              )}
            </AnimatePresence>
          )}

          {/* Footer */}
          <footer className="border-t border-slate-200/60 pt-6 text-center text-xs text-slate-400 flex flex-col sm:flex-row justify-between items-center gap-4" id="app-footer">
            <p>© 2026 Auditoria Independente de Indicadores Sociais (IBGE SIDRA). Desenvolvido por Oséias Magalhães. Todos os direitos reservados.</p>
            <div className="flex gap-4" id="footer-links">
              <a
                href="https://sidra.ibge.gov.br"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-slate-600 transition flex items-center gap-1 inline-flex font-semibold text-slate-500"
              >
                Portal SIDRA IBGE <ChevronRight className="w-3 h-3 inline" />
              </a>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
