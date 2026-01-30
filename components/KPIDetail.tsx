
import React, { useState, useMemo } from 'react';
import { UnitTaskKPI, OrgPart, MonthlyPerformance } from '../types';
import { 
  Target, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle2, 
  ChevronRight, 
  User, 
  Zap, 
  ShieldCheck, 
  MessageSquareShare,
  Info,
  Edit3,
  Trash2,
  Plus,
  X,
  Save,
  Calendar,
  Layers,
  Calculator
} from 'lucide-react';

interface Props {
  kpiData: UnitTaskKPI[];
  onUpdateKPI: (updated: UnitTaskKPI) => void;
  onAddKPI: (newKPI: UnitTaskKPI) => void;
  onDeleteKPI: (id: string) => void;
}

const KPIDetail: React.FC<Props> = ({ kpiData, onUpdateKPI, onAddKPI, onDeleteKPI }) => {
  const [selectedPart, setSelectedPart] = useState<OrgPart | 'ALL'>('ALL');
  
  // 모달 상태
  const [editingKPI, setEditingKPI] = useState<UnitTaskKPI | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState<Partial<UnitTaskKPI>>({});

  const filteredData = useMemo(() => {
    if (selectedPart === 'ALL') return kpiData;
    return kpiData.filter(d => d.part === selectedPart);
  }, [kpiData, selectedPart]);

  const partSummaries = useMemo(() => {
    const parts: OrgPart[] = ['FutureGrowth', 'AssetEfficiency', 'FieldResponse'];
    return parts.map(p => {
      const tasks = kpiData.filter(t => t.part === p);
      const avgProgress = tasks.length > 0 
        ? tasks.reduce((sum, t) => {
            const totalPlan = t.monthlyData.reduce((s, m) => s + m.plan, 0) || t.target || 1;
            const totalActual = t.monthlyData.reduce((s, m) => s + m.actual, 0) || t.actual;
            return sum + Math.min(100, (totalActual / totalPlan) * 100);
          }, 0) / tasks.length
        : 0;
      return { id: p, name: p === 'FutureGrowth' ? '미래성장·안전' : p === 'AssetEfficiency' ? '자산효율·활성화' : '현장대응·협력', progress: Math.round(avgProgress) };
    });
  }, [kpiData]);

  const getStatus = (target: number, actual: number) => {
    if (target === 0) return { label: '대기', color: 'text-slate-400', bg: 'bg-slate-50', icon: <Info size={14}/> };
    const rate = (actual / target) * 100;
    if (rate >= 90) return { label: '정상', color: 'text-emerald-500', bg: 'bg-emerald-50', icon: <CheckCircle2 size={14}/> };
    if (rate >= 70) return { label: '주의', color: 'text-amber-500', bg: 'bg-amber-50', icon: <AlertCircle size={14}/> };
    return { label: '지연', color: 'text-red-500', bg: 'bg-red-50', icon: <Zap size={14}/> };
  };

  const handleOpenEdit = (kpi: UnitTaskKPI) => {
    setEditingKPI(kpi);
    setFormData({ ...kpi });
  };

  const handleOpenAdd = () => {
    setIsAdding(true);
    const emptyMonthly: MonthlyPerformance[] = Array.from({ length: 12 }, (_, i) => ({ month: i + 1, plan: 0, actual: 0 }));
    setFormData({
      id: `KPI-${Math.random().toString(36).substr(2, 4).toUpperCase()}`,
      part: selectedPart === 'ALL' ? 'AssetEfficiency' : selectedPart as OrgPart,
      category: '단지관리',
      subCategory: '일반행정',
      taskName: '',
      kpiName: '',
      formula: '',
      cycle: '월',
      manager: '',
      target: 0,
      actual: 0,
      unit: '건',
      monthlyData: emptyMonthly
    });
  };

  const handleSave = () => {
    // 월별 데이터 합계 계산
    const currentMonthly = formData.monthlyData || [];
    const totalPlan = currentMonthly.reduce((s, m) => s + m.plan, 0);
    const totalActual = currentMonthly.reduce((s, m) => s + m.actual, 0);

    const finalKPI = { 
      ...formData, 
      target: totalPlan || formData.target || 0,
      actual: totalActual || formData.actual || 0
    } as UnitTaskKPI;

    if (isAdding) {
      onAddKPI(finalKPI);
    } else {
      onUpdateKPI(finalKPI);
    }
    closeModal();
  };

  const closeModal = () => {
    setEditingKPI(null);
    setIsAdding(false);
    setFormData({});
  };

  const updateMonthlyValue = (month: number, field: 'plan' | 'actual', value: number) => {
    const updated = (formData.monthlyData || []).map(m => 
      m.month === month ? { ...m, [field]: value } : m
    );
    setFormData({ ...formData, monthlyData: updated });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700 max-w-[1400px] mx-auto pb-20">
      {/* Top Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {partSummaries.map(p => (
          <button 
            key={p.id}
            onClick={() => setSelectedPart(p.id)}
            className={`p-6 rounded-[32px] border-2 border-[#1A1C1E] transition-all text-left relative overflow-hidden group ${
              selectedPart === p.id ? 'bg-[#1A1C1E] text-white shadow-[8px_8px_0px_0px_#72D3CF]' : 'bg-white text-[#1A1C1E] shadow-[4px_4px_0px_0px_#1A1C1E] hover:translate-y-[-2px]'
            }`}
          >
            <div className={`absolute top-0 right-0 w-24 h-24 opacity-10 -mr-8 -mt-8 rounded-full ${p.progress >= 90 ? 'bg-emerald-500' : 'bg-[#72D3CF]'}`}></div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
              {p.id === 'FutureGrowth' ? <ShieldCheck size={14}/> : p.id === 'AssetEfficiency' ? <Zap size={14}/> : <MessageSquareShare size={14}/>}
              {p.id} PART
            </p>
            <h4 className="text-xl font-black italic mb-6 tracking-tight">{p.name}</h4>
            <div className="flex items-end justify-between">
              <span className="text-4xl font-black italic underline decoration-4 underline-offset-4">{p.progress}%</span>
              <ChevronRight size={20} className={selectedPart === p.id ? 'text-[#72D3CF]' : 'text-slate-300'} />
            </div>
          </button>
        ))}
      </div>

      {/* Main Table Section */}
      <div className="bg-white rounded-[48px] border-2 border-[#1A1C1E] shadow-[10px_10px_0px_0px_#1A1C1E] overflow-hidden">
        <div className="px-10 py-8 border-b-2 border-[#1A1C1E] bg-[#FDFCF8] flex justify-between items-center flex-wrap gap-4">
          <div>
            <h3 className="text-2xl font-black text-[#1A1C1E] italic uppercase flex items-center gap-4 underline decoration-[#F9D87D] decoration-8 underline-offset-[-2px]">
              <Target size={28} /> Performance Tracking System
            </h3>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.3em] mt-3 italic">"Vision to Reality" : 월별 계획 대비 실적 통합 관리</p>
          </div>
          <button onClick={handleOpenAdd} className="bg-[#1A1C1E] text-white px-6 py-3 rounded-2xl font-black text-xs uppercase flex items-center gap-3 shadow-[4px_4px_0px_0px_#72D3CF] hover:translate-y-[-2px] active:translate-y-0 transition-all border-2 border-[#1A1C1E]">
            <Plus size={18} strokeWidth={3} /> 신규 KPI 등록
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-[#FDFCF8] border-b-2 border-[#1A1C1E]">
              <tr>
                <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest italic">Category / Task</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest italic">KPI Details</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest italic text-center">Plan (Sum)</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest italic text-center">Actual (Sum)</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest italic text-center">Progress</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest italic text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredData.map(kpi => {
                const totalPlan = kpi.monthlyData.reduce((s, m) => s + m.plan, 0) || kpi.target || 0;
                const totalActual = kpi.monthlyData.reduce((s, m) => s + m.actual, 0) || kpi.actual;
                const progress = totalPlan > 0 ? Math.min(100, Math.round((totalActual / totalPlan) * 100)) : 0;
                const status = getStatus(totalPlan, totalActual);
                
                return (
                  <tr key={kpi.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-8 py-6">
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-[8px] font-black bg-[#1A1C1E] text-white px-2 py-0.5 rounded italic uppercase">{kpi.part}</span>
                          <span className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">{kpi.category}</span>
                        </div>
                        <p className="text-sm font-black text-[#1A1C1E] italic leading-tight group-hover:text-blue-600 transition-all">{kpi.taskName}</p>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                       <div className="flex flex-col gap-1">
                          <p className="text-[11px] font-black text-[#1A1C1E] flex items-center gap-2"><TrendingUp size={12} className="text-[#FF9C64]"/> {kpi.kpiName}</p>
                          <p className="text-[9px] font-bold text-slate-400 italic">산식: {kpi.formula}</p>
                       </div>
                    </td>
                    <td className="px-8 py-6 text-center font-black text-slate-400 italic tabular-nums">{totalPlan}{kpi.unit}</td>
                    <td className="px-8 py-6 text-center font-black text-blue-600 italic tabular-nums">{totalActual}{kpi.unit}</td>
                    <td className="px-8 py-6 min-w-[150px]">
                      <div className="flex flex-col gap-2">
                        <div className="flex justify-between items-end">
                           <span className={`text-[11px] font-black italic ${status.color}`}>{progress}%</span>
                           <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded border-2 border-[#1A1C1E] ${status.bg} ${status.color}`}>{status.label}</span>
                        </div>
                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden border border-[#1A1C1E]">
                           <div className={`h-full transition-all duration-700 ${progress >= 90 ? 'bg-emerald-500' : progress >= 70 ? 'bg-amber-400' : 'bg-red-500'}`} style={{ width: `${progress}%` }}></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-center">
                       <div className="flex items-center justify-center gap-2">
                          <button onClick={() => handleOpenEdit(kpi)} className="p-3 bg-white border-2 border-[#1A1C1E] text-[#1A1C1E] rounded-xl hover:bg-[#F9D87D] transition-all shadow-[2px_2px_0px_0px_#1A1C1E]"><Edit3 size={16} /></button>
                          <button onClick={() => { if(window.confirm('삭제하시겠습니까?')) onDeleteKPI(kpi.id); }} className="p-3 bg-white border-2 border-[#1A1C1E] text-red-500 rounded-xl hover:bg-red-50 transition-all shadow-[2px_2px_0px_0px_#1A1C1E]"><Trash2 size={16} /></button>
                       </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* CRUD & Monthly Modal */}
      {(editingKPI || isAdding) && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-[#1A1C1E]/60 backdrop-blur-md animate-in fade-in duration-300">
           <div className="bg-white w-full max-w-4xl rounded-[60px] border-2 border-[#1A1C1E] shadow-[20px_20px_0px_0px_#1A1C1E] overflow-hidden animate-in zoom-in-95 flex flex-col max-h-[90vh]">
              <div className="p-10 border-b-2 border-[#1A1C1E] flex justify-between items-center bg-[#FDFCF8] shrink-0">
                <div className="flex items-center gap-6">
                   <div className="w-16 h-16 bg-[#1A1C1E] rounded-[24px] flex items-center justify-center text-white shadow-[4px_4px_0px_0px_#72D3CF]">
                      {isAdding ? <Plus size={32}/> : <Calculator size={32}/>}
                   </div>
                   <div>
                      <h3 className="text-3xl font-black text-[#1A1C1E] italic tracking-tight">{isAdding ? '신규 성과지표 등록' : '월별 성과 관리'}</h3>
                      <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.3em] mt-2 italic">Performance Integrity Management</p>
                   </div>
                </div>
                <button onClick={closeModal} className="w-14 h-14 bg-white border-2 border-[#1A1C1E] rounded-2xl flex items-center justify-center shadow-[4px_4px_0px_0px_#1A1C1E] hover:rotate-90 transition-all">
                   <X size={28} strokeWidth={3} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-10 space-y-10 custom-scrollbar">
                 {/* Basic Info */}
                 <div className="grid grid-cols-2 gap-8">
                    <div className="space-y-3">
                       <label className="text-[10px] font-black text-slate-400 uppercase italic flex items-center gap-2"><Layers size={12}/> Task Name (업무명)</label>
                       <input className="w-full bg-[#FDFCF8] border-2 border-[#1A1C1E] rounded-2xl px-6 py-4 text-base font-black italic outline-none focus:bg-white" value={formData.taskName} onChange={e => setFormData({...formData, taskName: e.target.value})} placeholder="업무 명칭 입력" />
                    </div>
                    <div className="space-y-3">
                       <label className="text-[10px] font-black text-slate-400 uppercase italic flex items-center gap-2"><Target size={12}/> KPI Name (지표명)</label>
                       <input className="w-full bg-[#FDFCF8] border-2 border-[#1A1C1E] rounded-2xl px-6 py-4 text-base font-black italic outline-none focus:bg-white" value={formData.kpiName} onChange={e => setFormData({...formData, kpiName: e.target.value})} placeholder="핵심성과지표 명칭" />
                    </div>
                 </div>

                 <div className="grid grid-cols-4 gap-6">
                    <div className="space-y-2">
                       <label className="text-[9px] font-black text-slate-400 uppercase italic">Part</label>
                       <select className="w-full bg-[#FDFCF8] border-2 border-[#1A1C1E] rounded-xl px-4 py-3 text-xs font-black outline-none" value={formData.part} onChange={e => setFormData({...formData, part: e.target.value as any})}>
                          <option value="FutureGrowth">미래성장·안전</option>
                          <option value="AssetEfficiency">자산효율·활성화</option>
                          <option value="FieldResponse">현장대응·협력</option>
                       </select>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[9px] font-black text-slate-400 uppercase italic">Unit</label>
                       <input className="w-full bg-[#FDFCF8] border-2 border-[#1A1C1E] rounded-xl px-4 py-3 text-xs font-black outline-none" value={formData.unit} onChange={e => setFormData({...formData, unit: e.target.value})} placeholder="단위 (건, %, 명 등)" />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[9px] font-black text-slate-400 uppercase italic">Manager</label>
                       <input className="w-full bg-[#FDFCF8] border-2 border-[#1A1C1E] rounded-xl px-4 py-3 text-xs font-black outline-none" value={formData.manager} onChange={e => setFormData({...formData, manager: e.target.value})} placeholder="담당자" />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[9px] font-black text-slate-400 uppercase italic">Cycle</label>
                       <select className="w-full bg-[#FDFCF8] border-2 border-[#1A1C1E] rounded-xl px-4 py-3 text-xs font-black outline-none" value={formData.cycle} onChange={e => setFormData({...formData, cycle: e.target.value as any})}>
                          <option value="월">월간</option><option value="분기">분기</option><option value="발생 시">발생 시</option>
                       </select>
                    </div>
                 </div>

                 {/* Monthly Grid */}
                 <div className="space-y-6">
                    <div className="flex items-center justify-between border-b-2 border-slate-100 pb-4">
                       <h4 className="text-lg font-black italic flex items-center gap-3"><Calendar size={20}/> Monthly Performance Plan & Actual</h4>
                       <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-3 py-1 rounded-full uppercase tracking-widest italic">자동 합산 모드 활성화</span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                       {(formData.monthlyData || []).map(m => (
                         <div key={m.month} className="bg-[#FDFCF8] border-2 border-[#1A1C1E] p-4 rounded-[24px] shadow-[4px_4px_0px_0px_#1A1C1E] group hover:bg-white transition-all">
                            <div className="flex justify-between items-center mb-4">
                               <span className="text-xs font-black italic bg-[#1A1C1E] text-white px-3 py-1 rounded-lg">{m.month}월</span>
                               <span className="text-[8px] font-black text-slate-300 uppercase italic">Performance</span>
                            </div>
                            <div className="space-y-3">
                               <div className="flex items-center justify-between gap-3">
                                  <span className="text-[9px] font-black text-slate-400 uppercase italic w-8">Plan</span>
                                  <input 
                                    type="number" 
                                    className="flex-1 bg-white border-2 border-slate-100 rounded-lg px-3 py-1.5 text-xs font-black outline-none focus:border-[#F9D87D]" 
                                    value={m.plan} 
                                    onChange={e => updateMonthlyValue(m.month, 'plan', parseFloat(e.target.value) || 0)}
                                  />
                               </div>
                               <div className="flex items-center justify-between gap-3">
                                  <span className="text-[9px] font-black text-blue-500 uppercase italic w-8">Act</span>
                                  <input 
                                    type="number" 
                                    className="flex-1 bg-white border-2 border-slate-100 rounded-lg px-3 py-1.5 text-xs font-black outline-none focus:border-blue-400" 
                                    value={m.actual} 
                                    onChange={e => updateMonthlyValue(m.month, 'actual', parseFloat(e.target.value) || 0)}
                                  />
                               </div>
                            </div>
                         </div>
                       ))}
                    </div>
                 </div>
              </div>

              <div className="p-10 bg-[#FDFCF8] border-t-2 border-[#1A1C1E] flex gap-6 shrink-0">
                 <button onClick={closeModal} className="flex-1 py-6 bg-white border-2 border-[#1A1C1E] text-[#1A1C1E] font-black rounded-[32px] shadow-[6px_6px_0px_0px_#E2E8F0] uppercase tracking-widest text-xs">취소</button>
                 <button onClick={handleSave} className="flex-[2] py-6 bg-[#1A1C1E] text-white font-black rounded-[32px] shadow-[6px_6px_0px_0px_#72D3CF] flex items-center justify-center gap-3 uppercase tracking-widest text-xs italic">
                    <Save size={20} strokeWidth={3} /> {isAdding ? 'KPI 데이터 신규 생성' : '성과 데이터 업데이트'}
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default KPIDetail;
