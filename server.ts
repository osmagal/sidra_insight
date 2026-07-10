/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { METADATA_LIST, STATES_LIST, FALLBACK_DETAILS } from './src/fallbackData';
import { IndicatorDataPoint, IndicatorDetails, Region, IndicatorMetadata } from './src/types';
import { getDbValue, setDbValue } from './src/firebaseServer';

// Create Express app
const app = express();
const PORT = 3000;

app.use(express.json());

// API: Get indicators list
app.get('/api/indicators', async (req, res) => {
  try {
    let indicators = await getDbValue<IndicatorMetadata[]>('indicators');
    if (!indicators || indicators.length === 0) {
      console.log('[FIREBASE] Sem indicadores no banco de dados. Semeando dados padrão...');
      await setDbValue('indicators', METADATA_LIST);
      indicators = METADATA_LIST;
    }
    res.json(indicators);
  } catch (error) {
    console.error('Erro ao buscar indicadores do Firebase:', error);
    res.json(METADATA_LIST);
  }
});

// API: Get states list
app.get('/api/states', async (req, res) => {
  try {
    let states = await getDbValue<Region[]>('states');
    if (!states || states.length === 0) {
      console.log('[FIREBASE] Sem estados no banco de dados. Semeando dados padrão...');
      await setDbValue('states', STATES_LIST);
      states = STATES_LIST;
    }
    res.json(states);
  } catch (error) {
    console.error('Erro ao buscar estados do Firebase:', error);
    res.json(STATES_LIST);
  }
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
      console.log(`Sucesso ao coletar ${dataPoints.length} registros reais do IBGE. Gravando cache no Firebase...`);
      
      // Sort data chronologically
      dataPoints.sort((a, b) => a.periodCode.localeCompare(b.periodCode));

      const payload = {
        metadata,
        data: dataPoints,
        isRealData: true
      };

      // Async write to Firebase Realtime Database
      setDbValue(`data/${indicatorId}`, payload).catch((e) => {
        console.error(`Falha ao salvar cache de dados no Firebase para ${indicatorId}:`, e);
      });

      return res.json(payload);
    } else {
      throw new Error('Nenhum dado retornado da API do SIDRA.');
    }

  } catch (error: any) {
    console.warn(`[WARN] Falha ao coletar dados do IBGE SIDRA (${error.message}). Buscando no Firebase Realtime Database...`);
    
    try {
      // Attempt to retrieve cached/seeded data from Firebase
      const cached = await getDbValue<any>(`data/${indicatorId}`);
      if (cached && cached.data && cached.data.length > 0) {
        console.log(`[FIREBASE] Recuperando dados do indicador ${indicatorId} do Firebase.`);
        return res.json({
          ...cached,
          isRealData: true,
          message: 'Utilizando dados recuperados do Firebase Realtime Database.'
        });
      }
    } catch (dbErr: any) {
      console.error(`[FIREBASE] Falha ao recuperar cache de ${indicatorId}:`, dbErr.message);
    }

    console.log(`[FIREBASE] Semeando dados locais padrão de fallback no Firebase para ${indicatorId}...`);
    // Fallback and auto-seed database
    const payload = {
      ...fallbackDetails,
      isRealData: false,
      message: 'Utilizando dados locais de contingência semeados no Firebase.'
    };

    setDbValue(`data/${indicatorId}`, {
      metadata: fallbackDetails.metadata,
      data: fallbackDetails.data,
      isRealData: false
    }).catch(err => console.error(`Erro ao semear fallback no Firebase:`, err));

    return res.json(payload);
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

// Only start the local server listener if we are not running on Vercel as a Serverless Function
if (!process.env.VERCEL) {
  startServer();
}

export default app;

