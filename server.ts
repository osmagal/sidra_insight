/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { METADATA_LIST, STATES_LIST, FALLBACK_DETAILS } from './src/fallbackData';
import { IndicatorDataPoint, IndicatorDetails } from './src/types';

// Create Express app
const app = express();
const PORT = 3000;

app.use(express.json());

// API: Get indicators list
app.get('/api/indicators', (req, res) => {
  res.json(METADATA_LIST);
});

// API: Get states list
app.get('/api/states', (req, res) => {
  res.json(STATES_LIST);
});

// Helper: Normalize SIDRA API JSON structure
function parseSidraResponse(sidraJson: any[]): IndicatorDataPoint[] {
  if (!Array.isArray(sidraJson) || sidraJson.length <= 1) {
    return [];
  }

  const header = sidraJson[0];
  const dataItems = sidraJson.slice(1);

  // Identify which key corresponds to the period (Mês, Trimestre, Ano) in the header
  let periodKeyC = 'D3C'; // Code key
  let periodKeyN = 'D3N'; // Name key

  // Look through the header keys to find "Trimestre", "Mês", or "Ano"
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
      // Parse float, handle "-" or "..." or other missing markers in SIDRA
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
}

// API: Get data for a specific indicator
app.get('/api/data/:indicatorId', async (req, res) => {
  const { indicatorId } = req.params;
  const metadata = METADATA_LIST.find(ind => ind.id === indicatorId);

  if (!metadata) {
    return res.status(404).json({ error: 'Indicador não encontrado' });
  }

  // Determine fallback details
  const fallbackDetails = FALLBACK_DETAILS[indicatorId];

  try {
    console.log(`Buscando dados reais do IBGE SIDRA para: ${metadata.name} (Tabela ${metadata.tableCode})...`);

    // We fetch two levels: National (n1/all) and State (n3/all)
    // Construct the URLs for the SIDRA API
    // format: https://api.sidra.ibge.gov.br/values/t/{table}/n1/all/v/{variable}/p/last%2018
    const nationalUrl = `https://api.sidra.ibge.gov.br/values/t/${metadata.tableCode}/n1/all/v/${metadata.variableCode}/p/last%2018`;
    const stateUrl = `https://api.sidra.ibge.gov.br/values/t/${metadata.tableCode}/n3/all/v/${metadata.variableCode}/p/last%204`;

    // Fetch with a strict timeout of 4 seconds to guarantee speed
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

    // Run fetches in parallel
    const [nationalRaw, stateRaw] = await Promise.all([
      fetchWithTimeout(nationalUrl).catch(() => null),
      fetchWithTimeout(stateUrl).catch(() => null)
    ]);

    let dataPoints: IndicatorDataPoint[] = [];

    if (nationalRaw) {
      dataPoints = [...dataPoints, ...parseSidraResponse(nationalRaw)];
    }
    if (stateRaw) {
      dataPoints = [...dataPoints, ...parseSidraResponse(stateRaw)];
    }

    // If we fetched successfully and got data, return it
    if (dataPoints.length > 0) {
      console.log(`Sucesso ao coletar ${dataPoints.length} registros reais do IBGE.`);
      
      // Sort data chronologically
      dataPoints.sort((a, b) => a.periodCode.localeCompare(b.periodCode));

      return res.json({
        metadata,
        data: dataPoints,
        isRealData: true
      });
    } else {
      throw new Error('Nenhum dado retornado da API do SIDRA.');
    }

  } catch (error: any) {
    console.warn(`[WARN] Falha ao coletar dados do IBGE SIDRA (${error.message}). Usando base de dados local resiliente.`);
    
    // Fallback to our high-fidelity preloaded dataset
    return res.json({
      ...fallbackDetails,
      isRealData: false,
      message: 'Utilizando dados locais (API IBGE temporariamente indisponível).'
    });
  }
});

// Setup Vite or static files serving based on environment
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[SERVER] Painel IBGE rodando na porta ${PORT}`);
  });
}

startServer();
