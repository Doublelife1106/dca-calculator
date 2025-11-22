export interface FundOption {
  name: string;
  code: string;
}

export interface SimulationDataPoint {
  date: string;
  price: number;
}

export interface CalculationResult {
  totalInvested: number; // 投入本金
  finalValue: number; // 期末总资产
  totalReturn: number; // 期末总收益 (Value - Invested)
  returnRate: number; // 定投收益率 (TotalReturn / Invested)
  cagr: number; // 年复合收益率
  totalFees: number; // 手续费
  chartData: {
    date: string;
    invested: number;
    value: number;
  }[];
}

export enum FrequencyType {
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  MONTHLY = 'MONTHLY'
}

export interface FormState {
  fundName: string;
  amount: number;
  frequencyType: FrequencyType;
  frequencyDay: number; // For Monthly (1-28), for Weekly (1=Mon, 5=Fri)
  startDate: string;
  endDate: string;
}