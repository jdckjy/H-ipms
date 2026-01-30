
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { 
  Building2, 
  LayoutGrid,
  PieChart as PieChartIcon,
  Sparkles,
  X,
  Plus,
  ArrowRightLeft,
  Trash2,
  Loader2,
  Database,
  SquareDashedMousePointer,
  Move,
  Maximize2,
  Info,
  Calendar,
  Tag,
  Users
} from 'lucide-react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip as RechartsTooltip, Legend
} from 'recharts';
import { LeasingUnit } from '../types';

enum SubTab {
  INFO = 'INFO',
  STATUS = 'STATUS',
  AI = 'AI'
}

interface Props {
  units: LeasingUnit[];
  setUnits: React.Dispatch<React.SetStateAction<LeasingUnit[]>>;
}

const LeasingInvestmentAI: React.FC<Props> = ({ units, setUnits }) => {
  const [activeTab, setActiveTab] = useState<SubTab>(SubTab.INFO);
  const [activeFloor, setActiveFloor] = useState<number>(1);
  const [selectedUnit, setSelectedUnit] = useState<LeasingUnit | null>(null);
  const [formData, setFormData] = useState<Partial<LeasingUnit>>({});

  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState('');

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [resizingId, setResizingId] = useState<string | null>(null);

  const currentFloorUnits = useMemo(() => 
    units.filter(u => u.floor === activeFloor), 
    [units, activeFloor]
  );

  // 입주 현황 분석용 데이터 가공
  const analysisStats = useMemo(() => {
    // 1. 업종별 분포 (면적 기준)
    const sectorMap: Record<string, number> = {};
    // 2. 테넌트별 분포 (면적 기준 상위 5개)
    const tenantMap: Record<string, number> = {};
    
    let totalLeasableArea = 0;
    let totalOccupiedArea = 0;

    units.forEach(u => {
      if (u.status === 'Occupied' || u.status === 'Vacant') {
        totalLeasableArea += u.area;
      }
      
      if (u.status === 'Occupied') {
        totalOccupiedArea += u.area;
        // 업종별
        const s = u.sector || 'Other';
        sectorMap[s] = (sectorMap[s] || 0) + u.area;
        // 테넌트별
        if (u.tenantName && u.tenantName !== '미임대') {
          tenantMap[u.tenantName] = (tenantMap[u.tenantName] || 0) + u.area;
        }
      }
    });

    const sectorData = Object.entries(sectorMap).map(([name, value]) => ({ name, value }));
    const tenantData = Object.entries(tenantMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6); // 상위 6개

    const rate = totalLeasableArea > 0 ? (totalOccupiedArea / totalLeasableArea) * 100 : 0;

    return {
      sectorData,
      tenantData,
      overallRate: parseFloat(rate.toFixed(1)),
      totalOccupiedArea
    };
  }, [units]);

  const floorStats = useMemo(() => {
    const floorLeasable = currentFloorUnits
      .filter(u => u.status === 'Occupied' || u.status === 'Vacant')
      .reduce((sum, u) => sum + u.area, 0);
    const floorLeased = currentFloorUnits
      .filter(u => u.status === 'Occupied')
      .reduce((sum, u) => sum + u.area, 0);
    const rate = floorLeasable > 0 ? (floorLeased / floorLeasable) * 100 : 0;
    
    return {
      leasable: floorLeasable,
      leased: floorLeased,
      rate: parseFloat(rate.toFixed(1))
    };
  }, [currentFloorUnits]);

  const bounds = useMemo(() => {
    if (currentFloorUnits.length === 0) return { minX: 0, maxX: 100, minY: 0, maxY: 100 };
    const xs = currentFloorUnits.map(u => u.x);
    const ys = currentFloorUnits.map(u => u.y);
    const padding = 25; 
    return {
      minX: Math.min(...xs) - padding,
      maxX: Math.max(...xs) + padding,
      minY: Math.min(...ys) - padding,
      maxY: Math.max(...ys) + padding
    };
  }, [currentFloorUnits]);

  const getAutoFitPos = (val: number, isX: boolean) => {
    return isX 
      ? ((val - bounds.minX) / (bounds.maxX - bounds.minX)) * 100 
      : ((val - bounds.minY) / (bounds.maxY - bounds.minY)) * 100;
  };

  const getRawFromPercent = (percent: number, isX: boolean) => {
    return isX 
      ? (percent / 100) * (bounds.maxX - bounds.minX) + bounds.minX
      : (percent / 100) * (bounds.maxY - bounds.minY) + bounds.minY;
  };

  const SECTOR_COLORS = {
    Medical: '#F9D87D',
    Retail: '#FF9C64',
    Office: '#72D3CF',
    Research: '#A5B4FC',
    Education: '#F472B6',
    Other: '#CBD5E1'
  };

  const handleMouseDown = (e: React.MouseEvent, id: string) => {
    if ((e.target as HTMLElement).tagName === 'INPUT' || (e.target as HTMLElement).tagName === 'BUTTON' || (e.target as HTMLElement).tagName === 'SELECT') return;
    setDraggingId(id);
    const unit = units.find(u => u.id === id);
    if (unit) {
      setSelectedUnit(unit);
      setFormData({ ...unit });
    }
    e.stopPropagation();
  };

  const handleResizeStart = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    setResizingId(id);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!mapContainerRef.current) return;
    const rect = mapContainerRef.current.getBoundingClientRect();
    const xPercent = ((e.clientX - rect.left) / rect.width) * 100;
    const yPercent = ((e.clientY - rect.top) / rect.height) * 100;
    const rawX = getRawFromPercent(xPercent, true);
    const rawY = getRawFromPercent(yPercent, false);

    if (draggingId) {
      setUnits(prev => prev.map(u => u.id === draggingId ? { ...u, x: rawX, y: rawY } : u));
      if (selectedUnit?.id === draggingId) setFormData(prev => ({ ...prev, x: rawX, y: rawY }));
    } else if (resizingId) {
      const unit = units.find(u => u.id === resizingId);
      if (unit) {
        const leftEdge = unit.x - unit.width / 2;
        const topEdge = unit.y - unit.height / 2;
        const newWidth = Math.max(3, rawX - leftEdge);
        const newHeight = Math.max(3, rawY - topEdge);
        const newCenterX = leftEdge + newWidth / 2;
        const newCenterY = topEdge + newHeight / 2;
        setUnits(prev => prev.map(u => u.id === resizingId ? { ...u, x: newCenterX, y: newCenterY, width: newWidth, height: newHeight } : u));
        if (selectedUnit?.id === resizingId) setFormData(prev => ({ ...prev, x: newCenterX, y: newCenterY, width: newWidth, height: newHeight }));
      }
    }
  };

  const handleMouseUp = () => {
    setDraggingId(null);
    setResizingId(null);
  };

  useEffect(() => {
    if (draggingId || resizingId) {
      window.addEventListener('mouseup', handleMouseUp);
      return () => window.removeEventListener('mouseup', handleMouseUp);
    }
  }, [draggingId, resizingId]);

  const handleSaveUnit = () => {
    if (selectedUnit) {
      const updatedUnit = { ...selectedUnit, ...formData } as LeasingUnit;
      updatedUnit.isLeased = updatedUnit.status === 'Occupied';
      setUnits(prev => prev.map(u => u.id === selectedUnit.id ? updatedUnit : u));
      setSelectedUnit(updatedUnit);
    }
  };

  const cycleStatus = () => {
    const currentStatus = formData.status;
    let nextStatus: 'Occupied' | 'Separate' | 'NonLeasable' | 'Vacant' = 'Vacant';
    let nextTenant = formData.tenantName;

    if (currentStatus === 'Occupied') {
      nextStatus = 'Separate';
      nextTenant = (formData.tenantName === '미임대' || !formData.tenantName) ? '공용공간' : formData.tenantName;
    } else if (currentStatus === 'Separate') {
      nextStatus = 'NonLeasable';
      nextTenant = (formData.tenantName === '공용공간') ? '비임대시설' : formData.tenantName;
    } else if (currentStatus === 'NonLeasable') {
      nextStatus = 'Vacant';
      nextTenant = '미임대';
    } else {
      nextStatus = 'Occupied';
      nextTenant = (formData.tenantName === '미임대' || formData.tenantName === '비임대시설' || formData.tenantName === '공용공간') ? '' : formData.tenantName;
    }

    setFormData({ ...formData, status: nextStatus, tenantName: nextTenant, isLeased: nextStatus === 'Occupied' });
  };

  const handleCreateNewUnit = () => {
    const newUnit: LeasingUnit = {
      id: `UN-${Math.random().toString(36).substr(2, 4).toUpperCase()}`,
      floor: activeFloor,
      unitName: '신규 구역',
      usage: '의료시설',
      sector: 'Medical',
      area: 100,
      tenantName: '신규 테넌트',
      isLeased: false,
      status: 'Vacant',
      x: (bounds.minX + bounds.maxX) / 2,
      y: (bounds.minY + bounds.maxY) / 2,
      width: 12, height: 10
    };
    setUnits(prev => [...prev, newUnit]);
    setSelectedUnit(newUnit);
    setFormData(newUnit);
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'Occupied': return 'bg-[#F9D87D] border-[#1A1C1E] shadow-[2px_2px_0px_0px_#1A1C1E] z-10';
      case 'Separate': return 'bg-[#E0F2F1] border-[#72D3CF] border-dotted opacity-90';
      case 'NonLeasable': return 'bg-[#334155] border-[#1A1C1E] shadow-[2px_2px_0px_0px_#0F172A] text-white';
      case 'Vacant': return 'bg-red-50 border-[#FF3B30] border-2 border-dashed shadow-[2px_2px_0px_0px_#FF3B30]';
      default: return 'bg-white border-slate-200';
    }
  };

  const handleIntelligenceSearch = async () => {
    if (!query.trim() || loading) return;
    setLoading(true); setAnswer('');
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: query,
        config: { tools: [{ googleSearch: {} }] }
      });
      setAnswer(response.text || '');
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  return (
    <div className="space-y-3 animate-in fade-in duration-500 w-full flex flex-col p-1">
      {/* Sub Tabs */}
      <div className="flex justify-between items-center shrink-0 px-1">
        <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border-2 border-[#1A1C1E] shadow-[2px_2px_0px_0px_#1A1C1E]">
          {[
            { id: SubTab.INFO, label: '층별 임대현황', icon: <LayoutGrid size={12} /> },
            { id: SubTab.STATUS, label: '입주현황 분석', icon: <PieChartIcon size={12} /> },
            { id: SubTab.AI, label: '유치 전략 AI', icon: <Sparkles size={12} /> }
          ].map((tab) => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg font-black text-[10px] uppercase transition-all ${
                activeTab === tab.id ? 'bg-[#1A1C1E] text-white' : 'text-[#1A1C1E]/40 hover:text-[#1A1C1E]'
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>
        
        {activeTab === SubTab.INFO && (
          <div className="flex gap-1.5 animate-in slide-in-from-right-2 duration-300">
            {[1, 2, 3].map(floor => (
              <button 
                key={floor}
                onClick={() => { setActiveFloor(floor); setSelectedUnit(null); }}
                className={`px-6 py-2 rounded-lg border-2 border-[#1A1C1E] font-black text-[11px] transition-all ${
                  activeFloor === floor ? 'bg-[#F9D87D] shadow-[2px_2px_0px_0px_#1A1C1E]' : 'bg-white text-slate-200 hover:text-slate-400'
                }`}
              >
                {floor}F
              </button>
            ))}
          </div>
        )}
      </div>

      {/* INFO TAB */}
      {activeTab === SubTab.INFO && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start h-[600px]">
          <div 
            className={`lg:col-span-7 bg-white rounded-[32px] border-2 border-[#1A1C1E] shadow-[6px_6px_0px_0px_#1A1C1E] flex flex-col relative overflow-hidden h-full ${draggingId ? 'cursor-grabbing' : (resizingId ? 'cursor-se-resize' : '')}`}
            onMouseMove={handleMouseMove}
          >
             <div className="px-5 py-3 border-b-2 border-slate-50 flex justify-between items-center bg-white shrink-0">
                <div className="flex flex-col">
                  <h3 className="text-[12px] font-black italic text-[#1A1C1E] uppercase bg-[#F9D87D] px-3 py-1 rounded-lg border-2 border-black tracking-widest uppercase">ARCHITECTURE PLAN {activeFloor}F</h3>
                  <span className="text-[8px] font-black text-slate-300 mt-1 uppercase tracking-tight flex items-center gap-2">
                    <Move size={10}/> 드래그: 이동 | <Maximize2 size={10}/> 우측 하단 핸들: 크기 조절
                  </span>
                </div>
                <div className="flex gap-3">
                   <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 bg-[#F9D87D] border border-black rounded-sm"></div><span className="text-[9px] font-black uppercase text-slate-500 tracking-tighter">임대</span></div>
                   <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 bg-red-50 border-2 border-red-500 border-dashed rounded-sm"></div><span className="text-[9px] font-black uppercase text-slate-500 tracking-tighter">공실</span></div>
                </div>
             </div>
             
             <div ref={mapContainerRef} className="flex-1 relative bg-[#FDFCF8] overflow-hidden p-10">
                <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'linear-gradient(#1A1C1E 1px, transparent 1px), linear-gradient(90deg, #1A1C1E 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
                
                {currentFloorUnits.map(unit => {
                  const x = getAutoFitPos(unit.x, true);
                  const y = getAutoFitPos(unit.y, false);
                  const w = unit.width * 1.05; 
                  const h = unit.height * 1.05;
                  const isSelected = selectedUnit?.id === unit.id;

                  return (
                    <div
                      key={unit.id}
                      onMouseDown={(e) => handleMouseDown(e, unit.id)}
                      style={{
                        left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%`,
                        transform: 'translate(-50%, -50%)',
                        zIndex: isSelected ? 40 : 10
                      }}
                      className={`absolute flex flex-col items-center justify-center p-1.5 rounded-lg border select-none cursor-grab active:cursor-grabbing ${getStatusStyle(unit.status)} ${isSelected ? 'ring-4 ring-blue-500/40 border-blue-500' : 'hover:scale-[1.01]'}`}
                    >
                      <div className="flex flex-col items-center w-full px-0.5 overflow-hidden text-center pointer-events-none">
                        <span className={`text-[10px] font-black leading-tight mb-0.5 break-all w-full tracking-tighter ${unit.status === 'NonLeasable' ? 'text-white' : 'text-[#1A1C1E]'}`}>
                          {unit.tenantName}
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                           <span className={`text-[7px] font-black uppercase tracking-tighter ${unit.status === 'NonLeasable' ? 'text-slate-300' : 'text-[#1A1C1E]/40'}`}>
                             {unit.area}㎡
                           </span>
                        </div>
                      </div>
                      {isSelected && (
                        <div 
                          onMouseDown={(e) => handleResizeStart(e, unit.id)}
                          className="absolute bottom-0 right-0 w-6 h-6 bg-blue-600 rounded-full cursor-se-resize shadow-xl flex items-center justify-center hover:scale-125 transition-transform z-[100] border-2 border-white"
                          style={{ transform: 'translate(40%, 40%)' }}
                        >
                           <Maximize2 size={10} className="text-white" />
                        </div>
                      )}
                    </div>
                  );
                })}
             </div>
          </div>

          <div className="lg:col-span-5 h-full flex flex-col gap-4">
            <div className="bg-white rounded-[32px] p-6 border-2 border-[#1A1C1E] shadow-[6px_6px_0px_0px_#1A1C1E] flex flex-col justify-between overflow-hidden relative">
               <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center gap-2">
                    <Info size={16} className="text-[#1A1C1E]" />
                    <h4 className="text-[12px] font-black italic uppercase tracking-widest">{activeFloor}F Metrics</h4>
                  </div>
                  <span className="text-[10px] font-black bg-[#F9D87D] px-2 py-0.5 rounded border border-black shadow-[1px_1px_0px_0px_#000]">LIVE</span>
               </div>
               <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="p-4 bg-[#FDFCF8] border-2 border-[#1A1C1E] rounded-2xl shadow-[2px_2px_0px_0px_#1A1C1E]">
                     <span className="text-[8px] font-black text-slate-400 uppercase italic block mb-1">Leasable (임대가능)</span>
                     <span className="text-xl font-black italic text-[#1A1C1E]">{floorStats.leasable.toLocaleString()}㎡</span>
                  </div>
                  <div className="p-4 bg-[#FDFCF8] border-2 border-[#1A1C1E] rounded-2xl shadow-[2px_2px_0px_0px_#1A1C1E]">
                     <span className="text-[8px] font-black text-slate-400 uppercase italic block mb-1">Occupied (점유면적)</span>
                     <span className="text-xl font-black italic text-blue-600">{floorStats.leased.toLocaleString()}㎡</span>
                  </div>
               </div>
               <div>
                  <div className="flex justify-between items-end mb-1.5 px-1">
                     <span className="text-[9px] font-black uppercase text-slate-400 italic">Floor Occupancy</span>
                     <span className="text-[12px] font-black italic text-[#1A1C1E]">{floorStats.rate}%</span>
                  </div>
                  <div className="h-4 bg-[#FDFCF8] border-2 border-[#1A1C1E] rounded-full overflow-hidden shadow-inner">
                     <div className="h-full bg-[#72D3CF] transition-all duration-700 border-r border-[#1A1C1E]" style={{ width: `${floorStats.rate}%` }}></div>
                  </div>
               </div>
            </div>

            <div className="flex-1 min-h-0">
              {selectedUnit ? (
                <div className="bg-white rounded-[32px] p-6 border-2 border-[#1A1C1E] shadow-[6px_6px_0px_0px_#1A1C1E] animate-in slide-in-from-bottom-2 flex flex-col gap-4 h-full overflow-hidden">
                  <div className="flex justify-between items-start shrink-0">
                    <div className="flex flex-col gap-0.5">
                        <div className="bg-[#1A1C1E] text-white px-3 py-1 rounded-lg self-start">
                          <h4 className="text-[10px] font-black italic uppercase tracking-[0.2em]">{formData.id}</h4>
                        </div>
                        <h2 className="text-xl font-black italic text-[#1A1C1E] tracking-tighter mt-1 uppercase">{formData.unitName}</h2>
                    </div>
                    <button onClick={() => setSelectedUnit(null)} className="p-2 border-2 border-[#1A1C1E] rounded-xl hover:bg-slate-50 transition-colors shadow-[2px_2px_0px_0px_#1A1C1E]"><X size={16}/></button>
                  </div>

                  <div className="space-y-4 flex-1 overflow-y-auto pr-2 custom-scrollbar">
                    {/* Status & Sector Row */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-3 bg-[#FDFCF8] rounded-2xl border-2 border-[#1A1C1E] shadow-inner flex justify-between items-center">
                        <div className="flex flex-col">
                            <span className="text-[8px] font-black text-slate-400 uppercase mb-0.5 italic">Status</span>
                            <span className={`text-[11px] font-black italic uppercase ${formData.status === 'Occupied' ? 'text-blue-600' : 'text-red-500'}`}>{formData.status}</span>
                        </div>
                        <button onClick={cycleStatus} className="p-2 bg-white border-2 border-[#1A1C1E] rounded-xl shadow-[2px_2px_0px_0px_#1A1C1E] active:translate-y-0.5 active:shadow-none"><ArrowRightLeft size={14} /></button>
                      </div>
                      <div className="p-3 bg-[#FDFCF8] rounded-2xl border-2 border-[#1A1C1E] shadow-inner">
                         <label className="text-[8px] font-black text-slate-400 uppercase italic flex items-center gap-1 mb-1"><Tag size={8}/> Sector (업종)</label>
                         <select 
                          className="w-full bg-transparent text-[11px] font-black outline-none border-none p-0 cursor-pointer"
                          value={formData.sector || 'Medical'}
                          onChange={e => setFormData({...formData, sector: e.target.value as any})}
                         >
                            <option value="Medical">의료/바이오</option>
                            <option value="Retail">상업/근생</option>
                            <option value="Office">일반업무</option>
                            <option value="Research">연구개발</option>
                            <option value="Education">교육지원</option>
                            <option value="Other">기타시설</option>
                         </select>
                      </div>
                    </div>

                    <div className="p-4 border-2 border-[#1A1C1E] rounded-2xl bg-white shadow-[4px_4px_0px_0px_#1A1C1E]">
                        <label className="text-[9px] font-black text-slate-400 uppercase block mb-1 italic">Tenant Name (기관명)</label>
                        <input className="w-full bg-transparent font-black text-lg italic outline-none text-[#1A1C1E]" value={formData.tenantName} onChange={e => setFormData({...formData, tenantName: e.target.value})} />
                    </div>
                    
                    {/* Lease Period Row */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 border-2 border-[#1A1C1E] rounded-2xl bg-white shadow-[4px_4px_0px_0px_#1A1C1E]">
                          <label className="text-[9px] font-black text-slate-400 uppercase block mb-1 italic flex items-center gap-1"><Calendar size={10}/> Start (입주일)</label>
                          <input type="date" className="w-full bg-transparent font-black text-[12px] outline-none" value={formData.leaseStart || ''} onChange={e => setFormData({...formData, leaseStart: e.target.value})} />
                        </div>
                        <div className="p-4 border-2 border-[#1A1C1E] rounded-2xl bg-white shadow-[4px_4px_0px_0px_#1A1C1E]">
                          <label className="text-[9px] font-black text-slate-400 uppercase block mb-1 italic flex items-center gap-1"><Calendar size={10}/> End (만료일)</label>
                          <input type="date" className="w-full bg-transparent font-black text-[12px] outline-none" value={formData.leaseEnd || ''} onChange={e => setFormData({...formData, leaseEnd: e.target.value})} />
                        </div>
                    </div>

                    <div className="p-4 border-2 border-[#1A1C1E] rounded-2xl bg-white shadow-[4px_4px_0px_0px_#1A1C1E]">
                        <label className="text-[9px] font-black text-slate-400 uppercase block mb-1 italic">Area (㎡)</label>
                        <input type="number" className="w-full bg-transparent font-black text-lg outline-none italic" value={formData.area} onChange={e => setFormData({...formData, area: parseFloat(e.target.value) || 0})} />
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2 mt-auto shrink-0">
                    <button onClick={handleSaveUnit} className="flex-1 py-4 bg-[#1A1C1E] text-white font-black rounded-2xl text-[11px] uppercase shadow-[4px_4px_0px_0px_#72D3CF] active:translate-y-0.5 transition-all tracking-widest italic">SAVE CONFIG</button>
                    <button onClick={() => { if(window.confirm('삭제하시겠습니까?')) { setUnits(prev => prev.filter(u => u.id !== selectedUnit.id)); setSelectedUnit(null); } }} className="p-3 border-2 border-red-500 rounded-2xl text-red-500 hover:bg-red-50 transition-all"><Trash2 size={16}/></button>
                  </div>
                </div>
              ) : (
                <div className="bg-[#1A1C1E] rounded-[32px] p-8 text-white text-center flex flex-col justify-center items-center h-full shadow-[6px_6px_0px_0px_#1A1C1E] border-2 border-white/5 relative overflow-hidden">
                  <SquareDashedMousePointer size={36} className="mb-6 text-[#72D3CF] opacity-80" />
                  <h4 className="text-[11px] font-black italic mb-10 uppercase tracking-[0.4em] text-white/50">Select Area on {activeFloor}F Plan</h4>
                  <button onClick={handleCreateNewUnit} className="bg-[#72D3CF] text-[#1A1C1E] px-8 py-5 rounded-full font-black text-[11px] uppercase flex items-center gap-3 hover:scale-105 active:scale-95 transition-all shadow-xl border-2 border-[#1A1C1E] shrink-0"><Plus size={18} strokeWidth={3} /> NEW FACILITY</button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* STATUS TAB */}
      {activeTab === SubTab.STATUS && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[600px] overflow-hidden">
           {/* Gauge & Rate Card */}
           <div className="lg:col-span-4 bg-[#1A1C1E] rounded-[40px] p-10 text-white shadow-[8px_8px_0px_0px_#72D3CF] flex flex-col justify-center items-center relative overflow-hidden h-full">
              <div className="absolute top-0 right-0 w-40 h-40 bg-[#72D3CF]/10 rounded-full -mr-20 -mt-20 blur-3xl"></div>
              <h4 className="text-[14px] font-black uppercase tracking-[0.3em] text-[#72D3CF] mb-8 italic">Total Occupancy Rate</h4>
              
              <div className="relative flex items-center justify-center">
                 <svg className="w-56 h-56 transform -rotate-90">
                    <circle cx="112" cy="112" r="90" stroke="#FFFFFF10" strokeWidth="24" fill="transparent" />
                    <circle cx="112" cy="112" r="90" stroke="#72D3CF" strokeWidth="24" fill="transparent" strokeDasharray={2 * Math.PI * 90} strokeDashoffset={2 * Math.PI * 90 * (1 - analysisStats.overallRate / 100)} strokeLinecap="round" className="transition-all duration-1000 ease-out" />
                 </svg>
                 <div className="absolute flex flex-col items-center">
                    <span className="text-6xl font-black italic">{analysisStats.overallRate}%</span>
                    <span className="text-[10px] font-black text-white/40 uppercase tracking-widest mt-2">Target 90%</span>
                 </div>
              </div>
              
              <div className="mt-12 grid grid-cols-2 gap-8 w-full">
                 <div className="text-center">
                    <p className="text-[10px] font-black text-white/30 uppercase italic mb-1">Occupied (㎡)</p>
                    <p className="text-xl font-black italic">{analysisStats.totalOccupiedArea.toLocaleString()}</p>
                 </div>
                 <div className="text-center">
                    <p className="text-[10px] font-black text-white/30 uppercase italic mb-1">Active Tenants</p>
                    <p className="text-xl font-black italic">{units.filter(u => u.status === 'Occupied').length}</p>
                 </div>
              </div>
           </div>

           {/* Charts Column */}
           <div className="lg:col-span-8 flex flex-col gap-6 h-full">
              {/* Sector Pie Chart */}
              <div className="flex-1 bg-white rounded-[40px] p-8 border-2 border-[#1A1C1E] shadow-[6px_6px_0px_0px_#1A1C1E] flex flex-col min-h-0">
                 <div className="flex justify-between items-center mb-4">
                    <h3 className="text-[12px] font-black italic uppercase tracking-widest flex items-center gap-2">
                       <Tag size={16} className="text-[#FF9C64]"/> Sector Distribution (업종별 비중)
                    </h3>
                    <span className="text-[9px] font-black text-slate-400">Based on Area (㎡)</span>
                 </div>
                 <div className="flex-1 flex items-center min-h-0">
                    <div className="w-1/2 h-full">
                       <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                             <Pie data={analysisStats.sectorData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                                {analysisStats.sectorData.map((entry, index) => (
                                   <Cell key={`cell-${index}`} fill={SECTOR_COLORS[entry.name as keyof typeof SECTOR_COLORS] || SECTOR_COLORS.Other} />
                                ))}
                             </Pie>
                             <RechartsTooltip contentStyle={{ borderRadius: '12px', border: '2px solid #1A1C1E', fontSize: '10px' }} />
                          </PieChart>
                       </ResponsiveContainer>
                    </div>
                    <div className="w-1/2 grid grid-cols-2 gap-3 pl-8">
                       {analysisStats.sectorData.map((cat, idx) => (
                         <div key={cat.name} className="flex flex-col">
                            <div className="flex items-center gap-2 mb-1">
                               <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: SECTOR_COLORS[cat.name as keyof typeof SECTOR_COLORS] || SECTOR_COLORS.Other }}></div>
                               <span className="text-[10px] font-black text-[#1A1C1E] uppercase truncate">{cat.name}</span>
                            </div>
                            <span className="text-[12px] font-black italic text-slate-400 pl-4">{cat.value.toLocaleString()}㎡</span>
                         </div>
                       ))}
                    </div>
                 </div>
              </div>

              {/* Tenant Bar Chart */}
              <div className="flex-1 bg-white rounded-[40px] p-8 border-2 border-[#1A1C1E] shadow-[6px_6px_0px_0px_#1A1C1E] flex flex-col min-h-0">
                 <div className="flex justify-between items-center mb-4">
                    <h3 className="text-[12px] font-black italic uppercase tracking-widest flex items-center gap-2">
                       <Users size={16} className="text-[#72D3CF]"/> Top Tenants (입주업체별 현황)
                    </h3>
                    <span className="text-[9px] font-black text-slate-400">Top 6 by Area</span>
                 </div>
                 <div className="flex-1 min-h-0">
                    <ResponsiveContainer width="100%" height="100%">
                       <BarChart data={analysisStats.tenantData} layout="vertical" margin={{ left: 20, right: 30 }}>
                          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                          <XAxis type="number" hide />
                          <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900, fill: '#1A1C1E' }} width={100} />
                          <RechartsTooltip contentStyle={{ borderRadius: '12px', border: '2px solid #1A1C1E', fontSize: '10px' }} cursor={{ fill: '#F1F5F9' }} />
                          <Bar dataKey="value" fill="#1A1C1E" radius={[0, 8, 8, 0]} barSize={20} />
                       </BarChart>
                    </ResponsiveContainer>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* AI TAB */}
      {activeTab === SubTab.AI && (
        <div className="flex flex-col gap-4 h-[600px]">
          <div className="bg-[#1A1C1E] rounded-[32px] p-12 text-white text-center border-b-6 border-[#72D3CF] shrink-0 shadow-2xl relative overflow-hidden">
            <h2 className="text-4xl font-black italic mb-8 tracking-tighter uppercase flex items-center justify-center gap-5 relative z-10">
               <span className="text-[#F9D87D] drop-shadow-lg">✨</span> Intelligence Strategist
            </h2>
            <div className="flex gap-4 max-w-2xl mx-auto p-3 bg-white/10 rounded-[28px] border-2 border-white/20 backdrop-blur-md relative z-10">
              <input 
                type="text" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleIntelligenceSearch()}
                placeholder="입주사 유치 전략이나 데이터 분석 제언을 요청하세요..."
                className="flex-1 bg-transparent px-8 text-[16px] font-black text-white outline-none italic placeholder:text-white/20"
              />
              <button onClick={handleIntelligenceSearch} className="bg-[#72D3CF] text-[#1A1C1E] px-12 py-4 rounded-full font-black text-[12px] uppercase shadow-xl hover:scale-105 transition-all border-2 border-[#1A1C1E]">
                {loading ? <Loader2 size={20} className="animate-spin" /> : 'GENERATE'}
              </button>
            </div>
          </div>
          <div className="flex-1 bg-white rounded-[32px] p-12 border-2 border-[#1A1C1E] shadow-[6px_6px_0px_0px_#1A1C1E] overflow-y-auto m-1">
             {answer ? (
               <div className="prose prose-slate max-w-none text-[16px] font-bold italic leading-relaxed text-[#1A1C1E]">
                 {answer}
               </div>
             ) : (
               <div className="flex flex-col items-center justify-center h-full opacity-10 grayscale">
                  <Database size={100} />
                  <p className="font-black text-[14px] mt-8 uppercase tracking-[1em] italic">Strategic Data Standby</p>
               </div>
             )}
          </div>
        </div>
      )}
    </div>
  );
};

export default LeasingInvestmentAI;
