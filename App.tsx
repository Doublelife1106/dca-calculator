import React, { useState } from 'react';
import { FundSelector } from './components/FundSelector';
import { ResultChart } from './components/Chart';
import { fetchMarketSimulation } from './services/geminiService';
import { DEFAULT_START_DATE, DEFAULT_END_DATE } from './constants';
import { FormState, FrequencyType, CalculationResult, SimulationDataPoint } from './types';
import { Calendar, TrendingUp, Wallet, ArrowRight, RotateCcw } from 'lucide-react';

const App: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [hasRun, setHasRun] = useState(false);
  const [simulationData, setSimulationData] = useState<SimulationDataPoint[]>([]);
  
  const [formState, setFormState] = useState<FormState>({
    fundName: '标普 500 (S&P 500)',
    amount: 1000,
    frequencyType: FrequencyType.DAILY, // Default to Daily as per request
    frequencyDay: 1, // Monday
    startDate: '2015-01-01', 
    endDate: DEFAULT_END_DATE
  });

  const [result, setResult] = useState<CalculationResult | null>(null);

  const calculateResult = (data: SimulationDataPoint[], currentForm: FormState): CalculationResult => {
    let totalInvested = 0;
    let totalShares = 0;
    
    const chartData = [];
    const start = new Date(currentForm.startDate);
    const end = new Date(currentForm.endDate);

    for (const point of simulationData.length > 0 ? simulationData : data) {
      const currentDate = new Date(point.date);
      if (currentDate < start || currentDate > end) continue;

      let shouldInvest = false;

      if (currentForm.frequencyType === FrequencyType.DAILY) {
          shouldInvest = true;
      } else if (currentForm.frequencyType === FrequencyType.WEEKLY) {
        if (currentDate.getDay() === currentForm.frequencyDay) shouldInvest = true;
      } else if (currentForm.frequencyType === FrequencyType.MONTHLY) {
          if (currentDate.getDate() === currentForm.frequencyDay) shouldInvest = true;
          // Simple fallback for months shorter than the selected day
          if (currentForm.frequencyDay > 28 && currentDate.getDate() === 1 && currentDate.getMonth() !== new Date(point.date).getMonth()) {
             // Logic to handle end of month could be improved, but skipping for simplicity in this demo
          }
      }

      if (shouldInvest) {
        totalInvested += currentForm.amount;
        totalShares += currentForm.amount / point.price;
      }

      const currentAssetValue = totalShares * point.price;
      chartData.push({
        date: point.date,
        invested: Number(totalInvested.toFixed(0)),
        value: Number(currentAssetValue.toFixed(0))
      });
    }

    // Handle case with no data
    if (chartData.length === 0) {
        return {
            totalInvested: 0,
            finalValue: 0,
            totalReturn: 0,
            returnRate: 0,
            cagr: 0,
            totalFees: 0,
            chartData: []
        };
    }

    const finalPrice = data.length > 0 ? data[data.length - 1].price : 0;
    const finalValue = totalShares * finalPrice;
    const totalReturn = finalValue - totalInvested;
    const returnRate = totalInvested > 0 ? (totalReturn / totalInvested) : 0;

    // CAGR calculation
    const years = Math.max((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 365), 0.1);
    const cagr = totalInvested > 0 ? (Math.pow(finalValue / totalInvested, 1 / years) - 1) : 0;

    return {
      totalInvested,
      finalValue,
      totalReturn,
      returnRate,
      cagr,
      totalFees: 0,
      chartData
    };
  };

  const handleCalculate = async () => {
    setLoading(true);
    
    // 1. Fetch Data
    // We fetch every time button is clicked to ensure data matches the selected fund/dates.
    // Optimization: could cache based on fund+dates.
    const data = await fetchMarketSimulation(formState.fundName, formState.startDate, formState.endDate);
    setSimulationData(data);

    // 2. Calculate
    // Pass 'data' directly because state update 'setSimulationData' is async and won't be ready immediately
    const res = calculateResult(data, formState);
    setResult(res);

    setHasRun(true);
    setLoading(false);
  };

  const handleFundChange = (val: string) => setFormState(prev => ({ ...prev, fundName: val }));
  
  return (
    <div className={`min-h-screen px-4 py-8 md:p-12 mx-auto transition-all duration-500 ease-in-out ${hasRun ? 'max-w-7xl' : 'max-w-lg flex flex-col justify-center'}`}>
      
      {/* Header */}
      <header className={`mb-8 flex items-center space-x-3 transition-all duration-500 ${hasRun ? '' : 'justify-center scale-110 mb-12'}`}>
        <div className="bg-blue-600 p-2.5 rounded-2xl shadow-lg shadow-blue-500/20">
          <TrendingUp className="text-white w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-[#1D1D1F]">
          定投收益计算器
        </h1>
      </header>

      <main className={`grid gap-8 items-start transition-all duration-500 ${hasRun ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1'}`}>
        {/* Left Column: Configuration */}
        <div className={`space-y-6 transition-all duration-500 ${hasRun ? 'lg:col-span-5' : 'w-full'}`}>
          
          {/* Main Config Card */}
          <div className="glass-card rounded-[32px] p-6 space-y-8">
            {/* Fund Selection */}
            <div className="space-y-3">
               <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest ml-1">定投目标</label>
               <FundSelector value={formState.fundName} onChange={handleFundChange} />
            </div>

            {/* Amount Slider */}
            <div className="space-y-4">
              <div className="flex justify-between items-end px-1">
                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">每期金额</label>
                <div className="text-2xl font-semibold text-[#1D1D1F] flex items-center">
                    <span className="text-lg mr-0.5 text-gray-400">¥</span>
                    {formState.amount.toLocaleString()}
                </div>
              </div>
              <input 
                type="range" 
                min="100" 
                max="10000" 
                step="100" 
                value={formState.amount}
                onChange={(e) => setFormState(prev => ({...prev, amount: Number(e.target.value)}))}
              />
              <div className="flex justify-between text-xs font-medium text-gray-400 px-1">
                <span>¥100</span>
                <span>¥10,000</span>
              </div>
            </div>

            {/* Frequency Selector */}
            <div className="space-y-3">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest ml-1">定投频率</label>
              <div className="bg-white/50 p-1 rounded-2xl flex relative">
                 {[
                    { label: '每日', value: FrequencyType.DAILY },
                    { label: '每周', value: FrequencyType.WEEKLY },
                    { label: '每月', value: FrequencyType.MONTHLY }
                 ].map((opt) => (
                    <button
                        key={opt.value}
                        onClick={() => setFormState(prev => ({ ...prev, frequencyType: opt.value }))}
                        className={`
                            flex-1 py-2.5 text-sm font-semibold rounded-xl transition-all duration-300 z-10
                            ${formState.frequencyType === opt.value 
                                ? 'bg-white text-blue-600 shadow-[0_2px_8px_rgba(0,0,0,0.08)]' 
                                : 'text-gray-400 hover:text-gray-600'}
                        `}
                    >
                        {opt.label}
                    </button>
                 ))}
              </div>
            </div>
          </div>

          {/* Date Range Card */}
          <div className="bg-white rounded-[32px] p-6 shadow-[0_20px_40px_-12px_rgba(0,0,0,0.05)] border border-white space-y-5">
             <div className="flex items-center space-x-2 mb-2">
                <Calendar className="w-4 h-4 text-blue-500" />
                <span className="text-sm font-bold text-gray-800">定投时间段</span>
             </div>
             
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider pl-1">开始日期</label>
                    <input 
                        type="date" 
                        value={formState.startDate}
                        onChange={(e) => setFormState(prev => ({...prev, startDate: e.target.value}))}
                        className="w-full bg-gray-50 border border-gray-100 rounded-xl px-3 py-3 text-sm font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                    />
                </div>
                <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider pl-1">结束日期</label>
                    <input 
                        type="date" 
                        value={formState.endDate}
                        onChange={(e) => setFormState(prev => ({...prev, endDate: e.target.value}))}
                        className="w-full bg-gray-50 border border-gray-100 rounded-xl px-3 py-3 text-sm font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                    />
                </div>
             </div>
          </div>

          {/* Action Button - Shows always now, but adapts style/text */}
          <button
            onClick={handleCalculate}
            disabled={loading}
            className={`
                w-full py-4 rounded-[24px] font-bold text-lg shadow-[0_20px_40px_-12px_rgba(0,122,255,0.4)]
                flex items-center justify-center space-x-2 transition-all duration-300 active:scale-95
                ${loading ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-gradient-to-r from-[#007AFF] to-[#0055FF] text-white hover:shadow-[0_25px_50px_-12px_rgba(0,122,255,0.5)]'}
            `}
          >
             {loading ? (
                 <>
                   <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                   <span>正在测算...</span>
                 </>
             ) : hasRun ? (
                 <>
                    <RotateCcw className="w-5 h-5" />
                    <span>重新测算</span>
                 </>
             ) : (
                 <>
                    <span>回顾历史, 测算一下</span>
                    <ArrowRight className="w-5 h-5 opacity-80" />
                 </>
             )}
          </button>

        </div>

        {/* Right Column: Results & Chart (Only visible after calculation) */}
        {hasRun && (
            <div className="lg:col-span-7 animate-in fade-in slide-in-from-bottom-8 duration-700">
                {/* Result Card */}
                <div className="bg-white/80 backdrop-blur-xl rounded-[40px] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1)] border border-white/60 p-8 h-full flex flex-col">
                    
                    {/* Hero Header */}
                    <div className="flex justify-between items-start mb-8">
                        <div>
                            <div className="text-sm font-semibold text-gray-500 mb-2 flex items-center">
                                <Wallet className="w-4 h-4 mr-1.5 opacity-70" />
                                总资产预估
                            </div>
                            <div className="text-5xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-900 to-gray-700 tracking-tight">
                                {result ? `¥${(result.finalValue / 1000).toFixed(1)}k` : '---'}
                                <span className="text-2xl text-gray-400 font-normal ml-1">.{(result?.finalValue % 1000).toFixed(0).padStart(3, '0')}</span>
                            </div>
                        </div>

                        <div className="flex flex-col items-end">
                            <div className={`
                                px-4 py-1.5 rounded-full text-sm font-bold flex items-center mb-2
                                ${(result?.returnRate || 0) >= 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}
                            `}>
                                {(result?.returnRate || 0) >= 0 ? '+' : ''}
                                {result ? (result.returnRate * 100).toFixed(2) : 0}%
                            </div>
                            <div className="text-xs text-gray-400 font-medium">收益率</div>
                        </div>
                    </div>

                    {/* Secondary Stats */}
                    <div className="grid grid-cols-2 gap-4 mb-10">
                        <div className="bg-gray-50/80 rounded-2xl p-4 border border-gray-100">
                            <div className="text-xs font-medium text-gray-400 mb-1">投入本金</div>
                            <div className="text-xl font-bold text-gray-800">
                                ¥{result ? result.totalInvested.toLocaleString() : '-'}
                            </div>
                        </div>
                        <div className="bg-gray-50/80 rounded-2xl p-4 border border-gray-100">
                            <div className="text-xs font-medium text-gray-400 mb-1">定投收益</div>
                            <div className={`text-xl font-bold ${(result?.totalReturn || 0) >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                                {result ? (result.totalReturn > 0 ? '+' : '') : ''}
                                {result ? result.totalReturn.toLocaleString(undefined, { maximumFractionDigits: 0 }) : '-'}
                            </div>
                        </div>
                    </div>

                    <div className="flex-grow flex flex-col min-h-[350px]">
                        <ResultChart data={result?.chartData || []} />
                    </div>

                </div>
            </div>
        )}
      </main>
    </div>
  );
};

export default App;