import { FundOption } from './types';

export const POPULAR_FUNDS: FundOption[] = [
  { name: '标普 500 (S&P 500)', code: 'SPX' },
  { name: '纳斯达克 100 (Nasdaq 100)', code: 'NDX' },
  { name: '沪深 300 (CSI 300)', code: '000300' },
  { name: '全球股票 (Total World Stock)', code: 'VT' },
  { name: '黄金信托 (Gold Trust)', code: 'GLD' },
  { name: '比特币 (Bitcoin)', code: 'BTC' },
];

export const DEFAULT_START_DATE = '2020-01-01';
export const DEFAULT_END_DATE = new Date().toISOString().split('T')[0];

export const MOCK_CHART_DATA = [
  { date: '2023-01', invested: 1000, value: 1000 },
  { date: '2023-02', invested: 2000, value: 2100 },
  { date: '2023-03', invested: 3000, value: 2900 },
  { date: '2023-04', invested: 4000, value: 4200 },
  { date: '2023-05', invested: 5000, value: 5500 },
];