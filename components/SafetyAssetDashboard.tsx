
import React, { useMemo, useState, useRef, useEffect } from 'react';
import { InspectionItem, Facility, RiskEvent } from '../types';
import { 
  ShieldCheck, 
  TrendingUp,
  Plus,
  Activity,
  Maximize2,
  Navigation,
  Edit2,
  Trash2,
  CheckCircle,
  X,
  Save,
  AlertTriangle
} from 'lucide-react';

declare var L: any;

interface Props {
  facilities: Facility[];
  riskEvents: RiskEvent[];
  onUpdateFacility: (f: Facility) => void;
  onDeleteFacility: (id: string) => void;
  onAddFacility: (f: Facility) => void;
  onUpdateRisk: (r: RiskEvent) => void;
  onDeleteRisk: (id: string) => void;
  onAddRisk: (r: RiskEvent) => void;
}

const SafetyAssetDashboard: React.FC<Props> = ({ 
  facilities, riskEvents, 
  onUpdateFacility, onDeleteFacility, onAddFacility,
  onUpdateRisk, onDeleteRisk, onAddRisk 
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const tempMarkerRef = useRef<any>(null);

  const [editingFac, setEditingFac] = useState<Facility | null>(null);
  const [isAddingFac, setIsAddingFac] = useState(false);
  const [isAddingRisk, setIsAddingRisk] = useState(false);
  const [formData, setFormData] = useState<any>({});

  useEffect(() => {
    if (mapContainerRef.current && !mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [33.2842, 126.5651],
        zoom: 16,
        zoomControl: false,
        attributionControl: false
      });
      
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19 }).addTo(map);
      L.tileLayer('https://{s}.basemaps.cartocdn.com/light_only_labels/{z}/{x}/{y}{r}.png', { pane: 'shadowPane' }).addTo(map);
      
      map.on('click', (e: any) => {
        const { lat, lng } = e.latlng;
        if (tempMarkerRef.current) tempMarkerRef.current.remove();
        tempMarkerRef.current = L.circleMarker([lat, lng], { radius: 10, fillColor: "#3b82f6", color: "#fff", weight: 3, opacity: 1, fillOpacity: 0.8 }).addTo(map);
        setFormData({ lat, lng, name: '', location: `지점 (${lat.toFixed(4)}, ${lng.toFixed(4)})`, cycleMonths: 6, category: 'Fire', lastInspectionDate: new Date().toISOString().split('T')[0] });
        setIsAddingFac(true);
      });

      mapInstanceRef.current = map;
    }

    if (mapInstanceRef.current) {
      markersRef.current.forEach(m => m.remove());
      markersRef.current = [];

      riskEvents.forEach(r => {
        if (r.status === 'Open') {
          const riskIcon = L.divIcon({
            className: 'custom-marker',
            html: `<div class="relative flex items-center justify-center">
                    <div class="absolute w-10 h-10 bg-red-500 rounded-full animate-ping opacity-40"></div>
                    <div class="relative w-5 h-5 bg-red-600 rounded-full border-2 border-white shadow-2xl"></div>
                  </div>`
          });
          
          // 팝업 컨텐츠를 DOM 엘리먼트로 직접 생성 (이벤트 바인딩 보장)
          const container = L.DomUtil.create('div', 'p-4 min-w-[220px]');
          container.innerHTML = `
            <div class="mb-4">
              <div class="text-[10px] font-black text-red-600 uppercase tracking-widest mb-1">Risk Alert #${r.id}</div>
              <div class="font-black text-slate-900 text-base leading-tight">⚠ ${r.type}</div>
              <div class="text-[11px] text-slate-500 font-medium mt-1">${r.location}</div>
            </div>
          `;

          const resBtn = L.DomUtil.create('button', 'w-full bg-emerald-600 text-white text-[11px] font-black py-3 rounded-xl hover:bg-emerald-700 shadow-lg shadow-emerald-100 transition-all mb-2', container);
          resBtn.innerHTML = '조치 완료';
          resBtn.onclick = () => {
            onUpdateRisk({ ...r, status: 'Resolved', resolveTime: new Date().toLocaleString() });
            mapInstanceRef.current.closePopup();
          };

          const delBtn = L.DomUtil.create('button', 'w-full bg-red-50 text-red-600 text-[11px] font-black py-3 rounded-xl hover:bg-red-100 border border-red-100 transition-all', container);
          delBtn.innerHTML = '기록 삭제';
          delBtn.onclick = () => {
            if (window.confirm('이 리스크 기록을 삭제하시겠습니까?')) {
              onDeleteRisk(r.id);
              mapInstanceRef.current.closePopup();
            }
          };

          const m = L.marker([r.lat, r.lng], { icon: riskIcon }).addTo(mapInstanceRef.current)
            .bindPopup(container, { className: 'custom-leaflet-popup', closeButton: false, offset: [0, -10] });

          markersRef.current.push(m);
        }
      });
      setTimeout(() => mapInstanceRef.current.invalidateSize(), 300);
    }
  }, [riskEvents, onDeleteRisk, onUpdateRisk]);

  const inspectionList = useMemo((): InspectionItem[] => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return facilities.map(f => {
      const lastDate = new Date(f.lastInspectionDate);
      const nextDate = new Date(lastDate);
      nextDate.setMonth(nextDate.getMonth() + f.cycleMonths);
      const diffDays = Math.ceil((nextDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      let status: any = 'Safe';
      if (diffDays < 0) status = 'Overdue';
      else if (diffDays <= 7) status = 'Urgent';
      else if (diffDays <= 30) status = 'Warning';
      return { ...f, dDay: diffDays, nextInspectionDate: nextDate.toISOString().split('T')[0], status };
    }).sort((a, b) => a.dDay - b.dDay);
  }, [facilities]);

  const handleFacSave = () => {
    if (editingFac) onUpdateFacility({ ...editingFac, ...formData });
    else onAddFacility({ ...formData, id: 'F' + Date.now(), coordinates: { x: 50, y: 50 } });
    closeModal();
  };

  const closeModal = () => {
    setEditingFac(null);
    setIsAddingFac(false);
    setIsAddingRisk(false);
    if (tempMarkerRef.current) tempMarkerRef.current.remove();
  };

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-500 max-w-[1600px] mx-auto pb-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 shrink-0 px-2">
        <div>
          <h2 className="text-4xl font-black text-slate-900 flex items-center gap-4 italic tracking-tighter uppercase">SSID <span className="text-slate-200 font-light not-italic">/</span> Risk Control</h2>
          <p className="text-slate-500 text-sm mt-2 font-semibold flex items-center gap-2">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div> 지도는 <span className="text-red-600 font-black">미결 위험 요소</span>만 표시합니다.
          </p>
        </div>
        <div className="flex gap-3">
           <button onClick={() => { setIsAddingFac(true); setFormData({ name: '', location: '', cycleMonths: 6, category: 'Fire', lastInspectionDate: '2025-01-01', lat: 33.2842, lng: 126.5651 }); }} className="bg-white border-2 border-slate-100 text-slate-700 px-6 py-4 rounded-[24px] font-black text-xs shadow-xl shadow-slate-200/50 hover:bg-slate-50 flex items-center gap-2 transition-all">
             <Plus size={18} /> 자산 등록
           </button>
           <button onClick={() => { setIsAddingRisk(true); setFormData({ location: '', type: '', intensity: 5, activityType: 'Reactive', lat: 33.2842, lng: 126.5651 }); }} className="bg-red-600 text-white px-7 py-4 rounded-[24px] font-black text-xs shadow-2xl shadow-red-200 hover:bg-red-700 flex items-center gap-2 transition-all">
             <AlertTriangle size={18} /> 리스크 보고
           </button>
        </div>
      </div>

      <div className="bg-white rounded-[48px] border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[600px] relative shrink-0">
          <div className="p-6 bg-white/90 backdrop-blur-xl z-[1000] flex justify-between items-center absolute top-4 left-4 right-4 rounded-[32px] shadow-2xl border border-white/20">
             <div className="flex items-center gap-4">
               <div className="w-12 h-12 bg-red-600 rounded-2xl flex items-center justify-center text-white shadow-xl">
                 <Activity size={24} />
               </div>
               <div>
                  <h3 className="font-black text-slate-900 text-base tracking-tight italic uppercase">Active Risk Monitoring</h3>
                  <div className="flex items-center gap-2">
                     <span className="text-[10px] font-black text-red-500 uppercase tracking-widest">Live Alerts</span>
                  </div>
               </div>
             </div>
             <button className="bg-slate-50 p-3 rounded-2xl text-slate-500 hover:bg-slate-100 border border-slate-100"><Maximize2 size={20} /></button>
          </div>
          <div ref={mapContainerRef} className="flex-1 z-0 bg-slate-900" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 px-2">
        <div className="lg:col-span-8 bg-white rounded-[40px] border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="p-8 border-b border-slate-100 bg-slate-50/30 flex justify-between items-center">
            <h3 className="font-black text-slate-800 text-lg flex items-center gap-3"><ShieldCheck size={24} className="text-blue-600" /> 자산 통합 관리 리스트</h3>
            <span className="bg-white px-4 py-1.5 rounded-full border border-slate-200 text-[10px] font-black text-slate-400 uppercase tracking-widest">{facilities.length} Assets</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/50 text-slate-400 font-black uppercase text-[10px] tracking-[0.2em] border-b border-slate-100">
                <tr><th className="px-10 py-6">Asset Intelligence</th><th className="px-10 py-6">Next Inspection</th><th className="px-10 py-6 text-center">Status</th><th className="px-10 py-6">Action</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {inspectionList.map(item => (
                  <tr key={item.id} className="hover:bg-blue-50/10 transition-all group">
                    <td className="px-10 py-8">
                       <div className="font-black text-slate-900 text-base group-hover:text-blue-600 transition-colors">{item.name}</div>
                       <div className="text-[10px] text-slate-400 font-bold mt-2 uppercase tracking-tight italic">{item.location}</div>
                    </td>
                    <td className="px-10 py-8 text-xs font-black text-slate-500 italic">{item.nextInspectionDate}</td>
                    <td className="px-10 py-8 text-center">
                      <div className={`mx-auto w-28 py-2 rounded-2xl font-black text-[11px] border shadow-sm ${
                        item.status === 'Overdue' ? 'bg-slate-900 text-white border-slate-900' : item.status === 'Urgent' ? 'bg-red-50 text-red-600 border-red-200 animate-pulse' : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      }`}>D-{item.dDay}</div>
                    </td>
                    <td className="px-10 py-8">
                       <div className="flex items-center gap-2">
                          <button onClick={() => { setEditingFac(item); setFormData(item); }} className="p-3 bg-slate-50 text-slate-400 hover:text-blue-600 hover:bg-white hover:shadow-md rounded-xl transition-all border border-transparent hover:border-blue-100"><Edit2 size={18} /></button>
                          <button onClick={(e) => { e.preventDefault(); if(window.confirm('이 자산을 삭제하시겠습니까?')) onDeleteFacility(item.id); }} className="p-3 bg-slate-50 text-slate-400 hover:text-red-600 hover:bg-white hover:shadow-md rounded-xl transition-all border border-transparent hover:border-red-100"><Trash2 size={18} /></button>
                       </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-8">
          <div className="bg-white rounded-[40px] border border-slate-200 shadow-sm overflow-hidden flex-1 flex flex-col">
            <div className="p-8 border-b border-slate-100 bg-red-50/30 flex justify-between items-center">
               <h3 className="font-black text-red-900 text-lg flex items-center gap-3"><Activity size={22} /> 미결 리스크</h3>
               <span className="bg-red-600 text-white px-3 py-1 rounded-full text-[11px] font-black">{riskEvents.filter(r => r.status === 'Open').length}</span>
            </div>
            <div className="divide-y divide-slate-100 overflow-y-auto max-h-[550px] flex-1">
               {riskEvents.filter(r => r.status === 'Open').map(r => (
                 <div key={r.id} className="p-8 hover:bg-slate-50 transition-all group relative">
                    <div className="flex justify-between items-start mb-3">
                       <span className="text-[10px] font-black uppercase text-red-600 tracking-[0.2em] bg-red-100/50 px-3 py-1 rounded-full border border-red-200">{r.type}</span>
                       <div className="flex items-center gap-2">
                          <button onClick={() => onUpdateRisk({ ...r, status: 'Resolved', resolveTime: new Date().toLocaleString() })} className="p-3 text-emerald-600 bg-emerald-50 rounded-2xl hover:bg-emerald-600 hover:text-white border border-emerald-200 shadow-sm transition-all"><CheckCircle size={18} /></button>
                          <button onClick={() => { if(window.confirm('기록을 삭제하시겠습니까?')) onDeleteRisk(r.id); }} className="p-3 text-red-600 bg-red-50 rounded-2xl hover:bg-red-600 hover:text-white border border-red-200 shadow-sm transition-all"><Trash2 size={18} /></button>
                       </div>
                    </div>
                    <p className="text-sm font-black text-slate-900 leading-snug">{r.location}</p>
                    <div className="flex items-center justify-between mt-5">
                       <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.1em]">{r.discoveryTime}</p>
                       <span className="text-[10px] font-black text-slate-200 italic">#{r.id}</span>
                    </div>
                 </div>
               ))}
               {riskEvents.filter(r => r.status === 'Open').length === 0 && (
                 <div className="p-10 text-center text-slate-400 italic font-bold">미결 리스크 없음</div>
               )}
            </div>
          </div>
          
          <div className="bg-slate-900 rounded-[40px] p-10 text-white shadow-2xl flex items-center gap-8 relative overflow-hidden group">
             <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 rounded-full -mr-16 -mt-16 blur-3xl"></div>
             <div className="w-20 h-20 bg-blue-600 rounded-[28px] flex items-center justify-center shrink-0 shadow-2xl shadow-blue-500/40 group-hover:scale-110 transition-transform"><TrendingUp size={36} /></div>
             <div>
                <p className="text-[11px] font-black text-blue-400 uppercase tracking-[0.3em] mb-2">Security Score</p>
                <p className="text-5xl font-black italic tracking-tighter">98.2%</p>
             </div>
          </div>
        </div>
      </div>

      {(editingFac || isAddingFac || isAddingRisk) && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-6 bg-slate-900/70 backdrop-blur-md animate-in fade-in duration-500">
           <div className="bg-white w-full max-w-lg rounded-[48px] shadow-2xl overflow-hidden animate-in zoom-in-95">
              <div className="p-10 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div>
                   <h3 className="text-2xl font-black text-slate-900 tracking-tight">{isAddingRisk ? '리스크 신규 보고' : (editingFac ? '자산 정보 수정' : '신규 자산 등록')}</h3>
                   <p className="text-[11px] text-slate-400 font-black uppercase tracking-widest mt-2 tracking-[0.2em]">Intelligence Portal</p>
                </div>
                <button onClick={closeModal} className="p-4 text-slate-400 hover:text-slate-900 transition-all bg-white rounded-3xl shadow-xl hover:rotate-90"><X size={28} /></button>
              </div>
              <div className="p-10 space-y-6">
                 {isAddingRisk ? (
                   <>
                     <div>
                        <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-2">리스크 유형</label>
                        <input className="w-full bg-slate-100 border-2 border-transparent rounded-[24px] px-6 py-5 text-sm font-black text-slate-900 focus:bg-white focus:border-red-100 outline-none transition-all shadow-inner" placeholder="예: 천장 누수, 균열 등" value={formData.type || ''} onChange={e => setFormData({...formData, type: e.target.value})} />
                     </div>
                     <div>
                        <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-2">상세 위치</label>
                        <input className="w-full bg-slate-100 border-2 border-transparent rounded-[24px] px-6 py-5 text-sm font-black text-slate-900 focus:bg-white focus:border-red-100 outline-none transition-all shadow-inner" placeholder="관리 구역 정보" value={formData.location || ''} onChange={e => setFormData({...formData, location: e.target.value})} />
                     </div>
                   </>
                 ) : (
                   <>
                     <div>
                        <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-2">자산 명칭</label>
                        <input className="w-full bg-slate-100 border-2 border-transparent rounded-[24px] px-6 py-5 text-sm font-black text-slate-900 focus:bg-white focus:border-blue-100 outline-none transition-all shadow-inner" placeholder="시설물 이름을 입력하세요" value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} />
                     </div>
                     <div>
                        <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-2">관리 구역</label>
                        <input className="w-full bg-slate-100 border-2 border-transparent rounded-[24px] px-6 py-5 text-sm font-black text-slate-900 focus:bg-white focus:border-blue-100 outline-none transition-all shadow-inner" placeholder="상세 위치" value={formData.location || ''} onChange={e => setFormData({...formData, location: e.target.value})} />
                     </div>
                     <div className="grid grid-cols-2 gap-6">
                       <div>
                          <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-2">점검주기(월)</label>
                          <input type="number" className="w-full bg-slate-100 border-2 border-transparent rounded-[24px] px-6 py-5 text-sm font-black text-slate-900 focus:bg-white focus:border-blue-100 outline-none transition-all shadow-inner" value={formData.cycleMonths || 6} onChange={e => setFormData({...formData, cycleMonths: parseInt(e.target.value)})} />
                       </div>
                       <div>
                          <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-2">카테고리</label>
                          <select className="w-full bg-slate-100 border-2 border-transparent rounded-[24px] px-6 py-5 text-sm font-black text-slate-900 appearance-none outline-none focus:bg-white focus:border-blue-100 shadow-inner" value={formData.category || 'Fire'} onChange={e => setFormData({...formData, category: e.target.value as any})}>
                            <option value="Fire">소방 안전</option><option value="Electrical">전기 설비</option><option value="Structure">토목/구조</option><option value="Elevator">승강설비</option>
                          </select>
                       </div>
                     </div>
                   </>
                 )}
              </div>
              <div className="p-10 bg-slate-50 flex gap-4">
                 <button onClick={closeModal} className="flex-1 py-5 bg-white text-slate-500 font-black rounded-[24px] border-2 border-slate-100 hover:bg-slate-50 transition-all">취소</button>
                 <button onClick={isAddingRisk ? () => { onAddRisk({ ...formData, id: 'R' + Date.now(), coordinates: { x: 50, y: 50 }, discoveryTime: new Date().toLocaleString(), status: 'Open', lat: formData.lat || 33.2842, lng: formData.lng || 126.5651 }); closeModal(); } : handleFacSave} className="flex-[2] py-5 bg-slate-900 text-white font-black rounded-[24px] shadow-2xl shadow-slate-400 hover:bg-slate-800 transition-all flex items-center justify-center gap-3">
                    <Save size={20} /> 저장 완료
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default SafetyAssetDashboard;
