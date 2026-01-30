
import React, { useMemo } from 'react';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area
} from 'recharts';
import { STATUS_ICONS } from '../constants';
import { Task } from '../types';
import { ArrowUpRight, Shield, Zap, TrendingUp } from 'lucide-react';

interface Props {
  tasks: Task[];
  leasingRate: number;
  onAnalyzeClick?: () => void;
}

const progressData = [
  { name: '1월', progress: 12 }, { name: '2월', progress: 25 }, { name: '3월', progress: 42 }, 
  { name: '4월', progress: 58 }, { name: '5월', progress: 75 }, { name: '6월', progress: 88 },
];

const Dashboard: React.FC<Props> = ({ tasks, leasingRate, onAnalyzeClick }) => {
  const accidentFreeDays = useMemo(() => {
    const startDate = new Date('2026-01-01');
    const today = new Date();
    const diffTime = today.getTime() - startDate.getTime();
    return Math.max(0, Math.floor(diffTime / (1000 * 60 * 60 * 24)));
  }, []);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* KPI Card 1 */}
        <div className="bg-white rounded-[32px] p-6 border border-[#1A1C1E] shadow-[6px_6px_0px_0px_#1A1C1E]">
          <div className="flex justify-between items-start mb-6">
            <div className="bg-[#FF9C64] p-3 rounded-xl border border-[#1A1C1E]">
              <Shield size={20} strokeWidth={2.5} />
            </div>
            <span className="text-[8px] font-black uppercase bg-[#FDFCF8] border border-[#1A1C1E] px-2 py-1 rounded-full">LIVE</span>
          </div>
          <p className="text-lg font-black italic tracking-tighter mb-4 uppercase">Safety Status</p>
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-black italic underline decoration-[#FF9C64] decoration-4">{accidentFreeDays}</span>
            <span className="text-sm font-bold">일 무재해</span>
          </div>
        </div>

        {/* KPI Card 2 */}
        <div className="bg-white rounded-[32px] p-6 border border-[#1A1C1E] shadow-[6px_6px_0px_0px_#1A1C1E]">
          <div className="flex justify-between items-start mb-6">
            <div className="bg-[#72D3CF] p-3 rounded-xl border border-[#1A1C1E]">
              <Zap size={20} strokeWidth={2.5} />
            </div>
            <ArrowUpRight size={16} className="text-emerald-500" />
          </div>
          <p className="text-lg font-black italic tracking-tighter mb-4 uppercase">Active Index</p>
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-black italic underline decoration-[#72D3CF] decoration-4">32.4k</span>
            <span className="text-sm font-bold">Monthly Visitors</span>
          </div>
        </div>

        {/* KPI Card 3 - Leasing Rate */}
        <div className="bg-white rounded-[32px] p-6 border border-[#1A1C1E] shadow-[6px_6px_0px_0px_#1A1C1E]">
          <div className="flex justify-between items-start mb-6">
            <div className="bg-[#F9D87D] p-3 rounded-xl border border-[#1A1C1E]">
              <TrendingUp size={20} strokeWidth={2.5} />
            </div>
            <span className="text-[8px] font-black uppercase">Goal 90%</span>
          </div>
          <p className="text-lg font-black italic tracking-tighter mb-4 uppercase">Leasing Rate</p>
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-black italic underline decoration-[#F9D87D] decoration-4 transition-all duration-500">{leasingRate}</span>
            <span className="text-sm font-bold">% Occupied</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[40px] p-8 border border-[#1A1C1E] shadow-[8px_8px_0px_0px_#1A1C1E]">
        <h2 className="text-xl font-black italic tracking-tighter uppercase underline decoration-[#72D3CF] decoration-4 underline-offset-2 mb-8">Performance Trend</h2>
        <div className="h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={progressData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
              <XAxis dataKey="name" axisLine={false} tick={{fill: '#1A1C1E', fontSize: 10, fontWeight: 700}} />
              <YAxis axisLine={false} tick={{fill: '#1A1C1E', fontSize: 10, fontWeight: 700}} />
              <Tooltip contentStyle={{borderRadius: '12px', border: '1px solid #1A1C1E', fontSize: '10px'}} />
              <Area type="monotone" dataKey="progress" stroke="#1A1C1E" strokeWidth={3} fill="#72D3CF" fillOpacity={0.2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
