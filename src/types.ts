/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface IndicatorMetadata {
  id: string;
  name: string;
  description: string;
  tableCode: string;
  variableCode: string;
  unit: string;
  category: 'social' | 'economic' | 'demographic';
  source: string;
  frequency: 'mensal' | 'trimestral' | 'anual';
  methodology: string;
  governmentChallenge: string;
}

export interface IndicatorDataPoint {
  periodCode: string; // e.g. "202304", "2024"
  periodName: string; // e.g. "4º trimestre 2023", "2024"
  regionCode: string; // e.g. "1" (Brasil), "35" (SP)
  regionName: string; // e.g. "Brasil", "São Paulo"
  value: number;
}

export interface IndicatorDetails {
  metadata: IndicatorMetadata;
  data: IndicatorDataPoint[];
}

export interface Region {
  code: string;
  name: string;
  uf: string;
}

export interface CustomIndexFormula {
  name: string;
  description: string;
  formula: string;
  indicatorsUsed: string[];
  explanation: string;
}
