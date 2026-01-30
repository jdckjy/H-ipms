
import React, { useState } from 'react';
import { STATUS_ICONS } from '../constants';
import { Task } from '../types';
import { 
  User2, 
  Calendar, 
  FileCheck, 
  Edit2, 
  Trash2, 
  Plus, 
  X, 
  AlertCircle, 
  Save, 
  BarChart,
  ShieldAlert,
  Search
} from 'lucide-react';

interface Props {
  tasks: Task[];
  onUpdate: (task: Task) => void;
  onDelete: (id: string) => void;
  onAdd: (task: Task) => void;
}

const StrategyTracker: React.FC<Props> = ({ tasks, onUpdate, onDelete, onAdd }) => {
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState<Partial<Task>>({});

  const handleSave = () => {
    if (editingTask) onUpdate({ ...editingTask, ...formData } as Task);
    else if (isAdding) onAdd({ ...formData, id: `2026-${Math.random().toString(36).substr(2, 4).toUpperCase()}` } as Task);
    setEditingTask(null); setIsAdding(false);
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-700 max-w-[1500px] mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <h2 className="text-5xl font-black text-[#1A1C1E] tracking-tighter italic uppercase underline decoration-[#F9D87D] decoration-8 underline-offset-[-2px]">
            핵심 전략 모니터링
          </h2>
          <p className="text-[11px] text-slate-400 font-black uppercase tracking-[0.3em] mt-4">
            공공기관 경영목표 및 정책 정합성 통합 관리
          </p>
        </div>
        <button 
          onClick={() => { setIsAdding(true); setFormData({ title: '', owner: '', progress: 0, status: 'on-track', category: 'Safety' }); }}
          className="bg-[#1A1C1E] text-white px-10 py-5 rounded-full font-black text-xs uppercase tracking-widest shadow-[8px_8px_0px_0px_#72D3CF] hover:translate-y-[-4px] transition-all flex items-center gap-3 border-2 border-[#1A1C1E]"
        >
          <Plus size={20} strokeWidth={3} /> 신규 과제 등록
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8">
        {tasks.map((task) => (
          <div key={task.id} className="bg-white rounded-[50px] p-10 border-2 border-[#1A1C1E] shadow-[10px_10px_0px_0px_#1A1C1E] hover:shadow-[14px_14px_0px_0px_#1A1C1E] transition-all group overflow-hidden relative">
            <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-10">
              
              <div className="flex items-center gap-8 flex-1">
                <div className={`w-16 h-16 rounded-[24px] border-2 border-[#1A1C1E] flex items-center justify-center shadow-[4px_4px_0px_0px_#1A1C1E] ${
                  task.category === 'Safety' ? 'bg-[#FF9C64]' : 
                  task.category === 'Active' ? 'bg-[#72D3CF]' : 'bg-[#F9D87D]'
                }`}>
                  <BarChart size={28} strokeWidth={2.5} className="text-[#1A1C1E]" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="bg-[#1A1C1E] text-white px-4 py-1 rounded-full text-[9px] font-black uppercase tracking-widest italic">{task.id}</span>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">/ {task.category} 영역</span>
                  </div>
                  <h3 className="text-2xl font-black text-[#1A1C1E] tracking-tight group-hover:text-blue-600 transition-colors leading-tight italic underline decoration-slate-100 decoration-4 underline-offset-4">{task.title}</h3>
                  <div className="flex flex-wrap items-center gap-6 mt-5">
                    <div className="flex items-center gap-2 bg-[#FDFCF8] border-2 border-[#1A1C1E] px-4 py-2 rounded-2xl">
                      <User2 size={16} className="text-[#1A1C1E]" />
                      <span className="text-[11px] font-black">{task.owner} 담당</span>
                    </div>
                    <div className="flex items-center gap-2 bg-[#FDFCF8] border-2 border-[#1A1C1E] px-4 py-2 rounded-2xl">
                      <ShieldAlert size={16} className="text-[#FF9C64]" />
                      <span className="text-[11px] font-black uppercase tracking-widest">정책 정합성: {task.policyAlignment}%</span>
                    </div>
                    <div className={`flex items-center gap-2 px-4 py-2 rounded-2xl border-2 border-[#1A1C1E] ${
                      task.evidenceStatus === 'verified' ? 'bg-[#72D3CF]/20' : 'bg-red-50'
                    }`}>
                      <FileCheck size={16} className={task.evidenceStatus === 'verified' ? 'text-[#72D3CF]' : 'text-red-500'} />
                      <span className="text-[11px] font-black uppercase tracking-widest">감사 증빙: {task.evidenceStatus === 'verified' ? '구비 완료' : (task.evidenceStatus === 'pending' ? '검토 중' : '미구비')}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col md:flex-row items-center gap-10 min-w-[400px]">
                <div className="flex-1 w-full max-w-[250px]">
                  <div className="flex justify-between items-center text-[11px] font-black mb-3">
                    <span className="text-slate-400 uppercase tracking-widest italic">추진 실적</span>
                    <span className="text-[#1A1C1E]">{task.progress}%</span>
                  </div>
                  <div className="h-4 bg-[#FDFCF8] border-2 border-[#1A1C1E] rounded-full overflow-hidden shadow-inner">
                    <div 
                      className={`h-full rounded-full transition-all duration-1000 ${
                        task.status === 'delayed' ? 'bg-[#FF9C64]' : 'bg-[#72D3CF]'
                      }`}
                      style={{ width: `${task.progress}%` }}
                    ></div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="bg-[#FDFCF8] border-2 border-[#1A1C1E] px-6 py-4 rounded-[28px] shadow-[4px_4px_0px_0px_#1A1C1E] flex items-center gap-3">
                    {STATUS_ICONS[task.status]}
                    <span className="text-[10px] font-black uppercase tracking-widest text-[#1A1C1E]">
                      {task.status === 'on-track' ? '정상' : (task.status === 'at-risk' ? '위험' : '지연')}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all scale-95 group-hover:scale-100">
                    <button onClick={() => { setEditingTask(task); setFormData(task); }} className="w-14 h-14 bg-white border-2 border-[#1A1C1E] rounded-2xl flex items-center justify-center hover:bg-[#72D3CF] transition-all shadow-[4px_4px_0px_0px_#1A1C1E]"><Edit2 size={20} strokeWidth={2.5}/></button>
                    <button onClick={() => onDelete(task.id)} className="w-14 h-14 bg-white border-2 border-[#1A1C1E] rounded-2xl flex items-center justify-center hover:bg-[#FF9C64] transition-all shadow-[4px_4px_0px_0px_#1A1C1E]"><Trash2 size={20} strokeWidth={2.5}/></button>
                  </div>
                </div>
              </div>
            </div>
            
            {task.status !== 'on-track' && (
              <div className="mt-8 p-6 bg-[#FF9C64]/5 border-2 border-dashed border-[#FF9C64] rounded-[32px] flex items-start gap-4">
                <AlertCircle className="text-[#FF9C64] shrink-0" size={24} strokeWidth={3} />
                <div className="space-y-1">
                  <p className="text-[11px] font-black text-[#FF9C64] uppercase tracking-[0.2em]">AI 성과 리스크 분석</p>
                  <p className="text-sm text-[#1A1C1E] font-bold italic leading-relaxed">
                    본 과제는 인허가 협의 지연으로 인해 경영목표 미달 위험이 감지되었습니다. <span className="underline decoration-[#FF9C64] decoration-2">부서 간 합동 TF 긴급 구성</span> 및 인허가 패스트트랙 적용이 필요합니다.
                  </p>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Modal */}
      {(editingTask || isAdding) && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-[#1A1C1E]/60 backdrop-blur-md animate-in fade-in duration-300">
           <div className="bg-white w-full max-w-2xl rounded-[60px] border-2 border-[#1A1C1E] shadow-[20px_20px_0px_0px_#1A1C1E] overflow-hidden animate-in zoom-in-95">
              <div className="p-12 border-b-2 border-[#1A1C1E] flex justify-between items-center bg-[#FDFCF8]">
                <div>
                  <h3 className="text-3xl font-black text-[#1A1C1E] italic tracking-tight">{editingTask ? '과제 정보 고도화' : '신규 경영 과제 등록'}</h3>
                  <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.3em] mt-2">Strategic Performance Management</p>
                </div>
                <button onClick={() => { setEditingTask(null); setIsAdding(false); }} className="w-14 h-14 bg-white border-2 border-[#1A1C1E] rounded-2xl flex items-center justify-center shadow-[4px_4px_0px_0px_#1A1C1E] hover:rotate-90 transition-all">
                   <X size={28} strokeWidth={3} />
                </button>
              </div>
              <div className="p-12 space-y-8 bg-white">
                 <div className="space-y-3">
                    <label className="text-[11px] font-black text-[#1A1C1E] uppercase tracking-widest italic ml-2">과제 명칭</label>
                    <input className="w-full bg-[#FDFCF8] border-2 border-[#1A1C1E] rounded-[32px] px-8 py-5 text-base font-bold outline-none focus:shadow-[6px_6px_0px_0px_#72D3CF] transition-all" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
                 </div>
                 <div className="grid grid-cols-2 gap-8">
                    <div className="space-y-3">
                        <label className="text-[11px] font-black text-[#1A1C1E] uppercase tracking-widest italic ml-2">주관 부서</label>
                        <input className="w-full bg-[#FDFCF8] border-2 border-[#1A1C1E] rounded-[32px] px-8 py-5 text-base font-bold outline-none focus:shadow-[6px_6px_0px_0px_#72D3CF] transition-all" value={formData.owner} onChange={e => setFormData({...formData, owner: e.target.value})} />
                    </div>
                    <div className="space-y-3">
                        <label className="text-[11px] font-black text-[#1A1C1E] uppercase tracking-widest italic ml-2">목표 달성률 (%)</label>
                        <input type="number" className="w-full bg-[#FDFCF8] border-2 border-[#1A1C1E] rounded-[32px] px-8 py-5 text-base font-bold outline-none focus:shadow-[6px_6px_0px_0px_#72D3CF] transition-all" value={formData.progress} onChange={e => setFormData({...formData, progress: parseInt(e.target.value)})} />
                    </div>
                 </div>
              </div>
              <div className="p-12 bg-[#FDFCF8] border-t-2 border-[#1A1C1E] flex gap-6">
                 <button onClick={() => { setEditingTask(null); setIsAdding(false); }} className="flex-1 py-6 bg-white border-2 border-[#1A1C1E] text-[#1A1C1E] font-black rounded-[32px] shadow-[6px_6px_0px_0px_#E2E8F0] uppercase tracking-widest text-xs">취소</button>
                 <button onClick={handleSave} className="flex-[2] py-6 bg-[#1A1C1E] text-white font-black rounded-[32px] shadow-[6px_6px_0px_0px_#72D3CF] flex items-center justify-center gap-3 uppercase tracking-widest text-xs">
                    <Save size={20} strokeWidth={3} /> 데이터 업데이트
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default StrategyTracker;
