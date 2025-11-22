import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

interface ChartProps {
  data: { date: string; invested: number; value: number }[];
}

export const ResultChart: React.FC<ChartProps> = ({ data }) => {
  if (!data || data.length === 0) return null;

  return (
    <div className="w-full h-full flex flex-col">
      {/* Legend Header */}
      <div className="flex items-center justify-between mb-6 px-2">
         <h3 className="text-lg font-bold text-gray-800">资产走势</h3>
         <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1.5">
                <span className="w-3 h-3 rounded-full bg-[#007AFF]"></span>
                <span className="text-xs font-bold text-gray-500">投入本金</span>
            </div>
            <div className="flex items-center space-x-1.5">
                <span className="w-3 h-3 rounded-full bg-[#FF3B30]"></span>
                <span className="text-xs font-bold text-gray-500">账户市值</span>
            </div>
         </div>
      </div>

      <div className="flex-grow min-h-[300px] relative">
        <ResponsiveContainer width="100%" height="100%">
            <AreaChart
            data={data}
            margin={{
                top: 10,
                right: 0,
                left: -20,
                bottom: 0,
            }}
            >
            <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#FF3B30" stopOpacity={0.15}/>
                <stop offset="95%" stopColor="#FF3B30" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorInvested" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#007AFF" stopOpacity={0.1}/>
                <stop offset="95%" stopColor="#007AFF" stopOpacity={0}/>
                </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.03)" />
            
            <XAxis 
                dataKey="date" 
                tick={{ fontSize: 10, fill: '#8E8E93', fontWeight: 600 }} 
                tickLine={false}
                axisLine={false}
                minTickGap={50}
                tickMargin={10}
                tickFormatter={(val) => val.substring(2, 7)} 
            />
            <YAxis 
                tick={{ fontSize: 10, fill: '#8E8E93', fontWeight: 600 }} 
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
            />
            <Tooltip 
                cursor={{ stroke: '#8E8E93', strokeWidth: 1, strokeDasharray: '4 4' }}
                contentStyle={{ 
                    borderRadius: '16px', 
                    border: 'none', 
                    boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                    backdropFilter: 'blur(12px)',
                    padding: '12px 16px',
                    color: '#1D1D1F'
                }}
                itemStyle={{ fontSize: '13px', fontWeight: 600, padding: 0 }}
                formatter={(value: number) => [`¥${value.toLocaleString(undefined, {maximumFractionDigits: 0})}`, '']}
                labelStyle={{ color: '#8E8E93', fontSize: '11px', fontWeight: 600, marginBottom: '6px' }}
            />
            <Area 
                type="monotone" 
                dataKey="invested" 
                name="投入本金"
                stroke="#007AFF" 
                fillOpacity={1} 
                fill="url(#colorInvested)" 
                strokeWidth={3}
                animationDuration={1500}
            />
            <Area 
                type="monotone" 
                dataKey="value" 
                name="账户市值"
                stroke="#FF3B30" 
                fillOpacity={1} 
                fill="url(#colorValue)" 
                strokeWidth={3}
                animationDuration={1500}
            />
            </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};