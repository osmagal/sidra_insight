/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BookOpen, Table, ExternalLink, ShieldCheck, CornerDownRight } from 'lucide-react';
import { METADATA_LIST } from '../fallbackData';

export default function MethodologyPanel() {
  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm text-xs text-slate-600 space-y-6" id="methodology-panel">
      {/* Title */}
      <div className="flex items-center gap-2 border-b border-slate-100 pb-4" id="methodology-panel-title">
        <BookOpen className="w-5 h-5 text-[#0f172a]" />
        <div>
          <h3 className="text-sm font-bold text-slate-900">Transparência & Fontes de Dados (Auditoria IBGE)</h3>
          <p className="text-[11px] text-slate-500">Documentação completa dos endpoints, tabelas e metodologias oficiais para verificação pública.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="methodology-panel-grid">
        {/* Left Column: Direct API tables */}
        <div className="space-y-4" id="methodology-tables-col">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <Table className="w-4 h-4 text-[#3b82f6]" /> Tabelas Utilizadas (SIDRA API)
          </h4>
          
          <div className="space-y-3.5" id="tables-list">
            {METADATA_LIST.map((meta) => (
              <div key={meta.id} className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-2" id={`methodology-meta-${meta.id}`}>
                <div className="flex justify-between items-start gap-2">
                  <span className="font-bold text-slate-900 text-xs tracking-tight">{meta.name}</span>
                  <span className="bg-white border border-slate-200 text-slate-700 text-[10px] font-mono font-bold px-2 py-0.5 rounded-md shrink-0 shadow-sm">
                    Tabela {meta.tableCode}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">{meta.description}</p>
                
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/60 text-[10px] font-mono text-slate-400">
                  <div>
                    <span className="text-slate-600 font-bold">Variável:</span> {meta.variableCode}
                  </div>
                  <div>
                    <span className="text-slate-600 font-bold">Frequência:</span> {meta.frequency}
                  </div>
                </div>

                <div className="text-[11px] leading-relaxed text-slate-600 pt-1 border-t border-dashed border-slate-200/60" id={`meta-methodology-${meta.id}`}>
                  <strong className="text-[#0f172a]">Metodologia Oficial:</strong> {meta.methodology}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Historical context & guidelines */}
        <div className="space-y-4" id="methodology-context-col">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" /> Rigor Técnico e Contexto Macroeconômico
          </h4>

          <div className="bg-slate-50 border border-slate-200/80 p-4 rounded-2xl space-y-3" id="rigor-explanation">
            <p className="font-bold text-slate-900 text-[13px] tracking-tight">Como interpretar as séries de forma neutra?</p>
            
            <div className="space-y-3.5 text-slate-600 leading-relaxed text-[11px]" id="rigor-points">
              <div className="flex items-start gap-2">
                <CornerDownRight className="w-4 h-4 text-[#3b82f6] shrink-0 mt-0.5" />
                <p>
                  <strong>Sazonalidade Contornada:</strong> Indicadores como desemprego (PNAD) e PIB apresentam flutuações sazonais intrínsecas (ex: contratações temporárias no fim do ano reduzem o desemprego no 4º trimestre). Para análises seguras, este painel utiliza médias trimestrais móveis ou bases comparativas homólogas (comparar 1º trimestre de um ano com 1º trimestre do ano anterior).
                </p>
              </div>

              <div className="flex items-start gap-2">
                <CornerDownRight className="w-4 h-4 text-[#3b82f6] shrink-0 mt-0.5" />
                <p>
                  <strong>Deflacionamento Real:</strong> O Rendimento Médio do Trabalho é indexado a valores reais constantes. Isso impede falsas leituras de crescimento salarial causadas meramente por reajustes nominais que seriam corroídos pela inflação.
                </p>
              </div>

              <div className="flex items-start gap-2">
                <CornerDownRight className="w-4 h-4 text-[#3b82f6] shrink-0 mt-0.5" />
                <p>
                  <strong>Políticas de Governo vs. Estado:</strong> O painel diferencia problemas de curto prazo (como picos inflacionários sazonais) de ineficiências históricas de longo prazo (como o Índice de Gini cronicamente acima de 0.500, o que reflete a regressividade da nossa estrutura tributária federativa).
                </p>
              </div>
            </div>
          </div>

          {/* Quick link guide */}
          <div className="p-5 bg-[#0f172a] text-slate-100 rounded-2xl space-y-3.5 shadow-sm" id="sidra-direct-instructions">
            <p className="font-bold text-[#3b82f6] text-xs uppercase tracking-wide">Quer verificar os dados manualmente?</p>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              1. Acesse o portal oficial do SIDRA em <a href="https://sidra.ibge.gov.br" target="_blank" rel="noopener noreferrer" className="underline text-[#3b82f6] hover:text-[#3b82f6]/80 inline-flex items-center gap-0.5 font-bold transition">sidra.ibge.gov.br <ExternalLink className="w-3 h-3 inline" /></a>.<br />
              2. No campo de busca rápida, digite o número da tabela (ex: <code className="bg-slate-800 text-slate-200 px-1.5 py-0.5 rounded font-mono">6381</code>).<br />
              3. Selecione as variáveis, períodos e regiões desejadas e clique em "Visualizar" para checar o valor correspondente na base do governo.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
