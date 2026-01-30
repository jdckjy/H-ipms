
import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import StrategyTracker from './components/StrategyTracker';
import LeasingInvestmentAI from './components/LeasingInvestmentAI';
import SafetyAssetDashboard from './components/SafetyAssetDashboard';
import ChatInterface from './components/ChatInterface';
import KPIDetail from './components/KPIDetail'; 
import { AppView, Task, Facility, RiskEvent, LeasingUnit, UnitTaskKPI } from './types';
import { MOCK_TASKS, MOCK_FACILITIES, MOCK_RISK_EVENTS, MOCK_LEASING_UNITS, KPI_MASTER_DATA } from './constants';
import { DBService, AppSnapshot } from './services/dbService';
import { 
  MessageSquare, 
  X, 
  Database,
  Download,
  Upload,
  CheckCircle2,
  RefreshCw,
  AlertCircle,
  Save,
  HardDrive,
  RotateCcw
} from 'lucide-react';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<AppView>(AppView.DASHBOARD);
  const [showAIChat, setShowAIChat] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isInitialized, setIsInitialized] = useState(false);
  const [dataSource, setDataSource] = useState<'LOCAL_STORAGE' | 'MOCK_DEFAULT'>('MOCK_DEFAULT');
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSync, setLastSync] = useState('');

  const [tasks, setTasks] = useState<Task[]>(MOCK_TASKS);
  const [facilities, setFacilities] = useState<Facility[]>(MOCK_FACILITIES);
  const [riskEvents, setRiskEvents] = useState<RiskEvent[]>(MOCK_RISK_EVENTS);
  const [leasingUnits, setLeasingUnits] = useState<LeasingUnit[]>(MOCK_LEASING_UNITS);
  const [kpiEntries, setKpiEntries] = useState<UnitTaskKPI[]>(KPI_MASTER_DATA);

  useEffect(() => {
    const snapshot = DBService.loadSnapshot();
    if (snapshot) {
      setTasks(snapshot.tasks || MOCK_TASKS);
      setFacilities(snapshot.facilities || MOCK_FACILITIES);
      setRiskEvents(snapshot.risks || MOCK_RISK_EVENTS);
      setLeasingUnits(snapshot.leasingUnits || MOCK_LEASING_UNITS);
      const savedKPIs = (snapshot as any).kpis;
      if (savedKPIs) setKpiEntries(savedKPIs);
      
      setDataSource('LOCAL_STORAGE');
    } else {
      setDataSource('MOCK_DEFAULT');
    }
    setLastSync(DBService.getLastSyncTime());
    setIsInitialized(true); 
  }, []);

  useEffect(() => {
    if (!isInitialized) return;

    const timer = setTimeout(() => {
      const snapshot = {
        tasks,
        facilities,
        risks: riskEvents,
        leasingUnits,
        kpis: kpiEntries,
        version: '1.2'
      };
      DBService.saveSnapshot(snapshot as any);
      setIsSyncing(true);
      setLastSync(DBService.getLastSyncTime());
      setTimeout(() => setIsSyncing(false), 1000);
    }, 500);

    return () => clearTimeout(timer);
  }, [tasks, facilities, riskEvents, leasingUnits, kpiEntries, isInitialized]);

  const handleUpdateTask = (updated: Task) => setTasks(prev => prev.map(t => t.id === updated.id ? updated : t));
  const handleDeleteTask = (id: string) => setTasks(prev => prev.filter(t => String(t.id) !== String(id)));
  const handleAddTask = (newTask: Task) => setTasks(prev => [newTask, ...prev]);

  const handleUpdateFacility = (updated: Facility) => setFacilities(prev => prev.map(f => f.id === updated.id ? updated : f));
  const handleDeleteFacility = (id: string) => setFacilities(prev => prev.filter(f => String(f.id) !== String(id)));
  const handleAddFacility = (newFac: Facility) => setFacilities(prev => [newFac, ...prev]);

  const handleUpdateRisk = (updated: RiskEvent) => setRiskEvents(prev => prev.map(r => r.id === updated.id ? updated : r));
  const handleDeleteRisk = (id: string) => setRiskEvents(prev => prev.filter(f => String(f.id) !== String(id)));
  const handleAddRisk = (newRisk: RiskEvent) => setRiskEvents(prev => [newRisk, ...prev]);

  const handleUpdateKPI = (updated: UnitTaskKPI) => setKpiEntries(prev => prev.map(k => k.id === updated.id ? updated : k));
  const handleAddKPI = (newKPI: UnitTaskKPI) => setKpiEntries(prev => [newKPI, ...prev]);
  const handleDeleteKPI = (id: string) => setKpiEntries(prev => prev.filter(k => k.id !== id));

  const manualSave = () => {
    const snapshot = { tasks, facilities, risks: riskEvents, leasingUnits, kpis: kpiEntries, version: '1.2' };
    DBService.saveSnapshot(snapshot as any);
    setLastSync(DBService.getLastSyncTime());
    alert('현재 데이터가 브라우저 DB에 즉시 기록되었습니다.');
  };

  const handleExport = () => {
    const snapshot = { tasks, facilities, risks: riskEvents, leasingUnits, kpis: kpiEntries, version: '1.2' };
    DBService.exportToFile(snapshot as any);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const success = await DBService.importBackup(file);
      if (success) {
        alert('백업 파일 로드 완료! 페이지를 새로고침하여 적용합니다.');
        window.location.reload();
      }
    }
  };

  const resetDB = () => {
    if (window.confirm('⚠️ 모든 사용자 데이터를 지우고 공장 초기화하시겠습니까?')) {
      DBService.clearDatabase();
      window.location.reload();
    }
  };

  const leasingRate = useMemo(() => {
    const occupied = leasingUnits.filter(u => u.status === 'Occupied').reduce((s, u) => s + u.area, 0);
    const total = leasingUnits.filter(u => u.status === 'Occupied' || u.status === 'Vacant').reduce((s, u) => s + u.area, 0);
    return total > 0 ? parseFloat(((occupied / total) * 100).toFixed(1)) : 0;
  }, [leasingUnits]);

  if (!isInitialized) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#FDFCF8] text-[#1A1C1E]">
        <RefreshCw size={48} className="animate-spin mb-4 text-[#72D3CF]" />
        <p className="font-black text-xs uppercase tracking-[0.3em] italic">Secure Data Hydrating...</p>
      </div>
    );
  }

  const renderView = () => {
    switch (activeView) {
      case AppView.DASHBOARD: return <Dashboard tasks={tasks} leasingRate={leasingRate} onAnalyzeClick={() => setShowAIChat(true)} />;
      case AppView.STRATEGY: return <StrategyTracker tasks={tasks} onUpdate={handleUpdateTask} onDelete={handleDeleteTask} onAdd={handleAddTask} />;
      case AppView.SAFETY_ASSET: return <SafetyAssetDashboard facilities={facilities} riskEvents={riskEvents} onUpdateFacility={handleUpdateFacility} onDeleteFacility={handleDeleteFacility} onAddFacility={handleAddFacility} onUpdateRisk={handleUpdateRisk} onDeleteRisk={handleDeleteRisk} onAddRisk={handleAddRisk} />;
      case AppView.LEASING_INVEST: return <LeasingInvestmentAI units={leasingUnits} setUnits={setLeasingUnits} />;
      case AppView.KPI_DETAIL: return <KPIDetail kpiData={kpiEntries} onUpdateKPI={handleUpdateKPI} onAddKPI={handleAddKPI} onDeleteKPI={handleDeleteKPI} />;
      default: return null;
    }
  };

  return (
    <div className="relative h-screen overflow-hidden bg-[#FDFCF8]">
      <Layout activeView={activeView} setActiveView={setActiveView} onAICall={() => setShowAIChat(true)}>
        
        {/* Persistent Data Toolbar */}
        <div className="mb-6 flex flex-wrap gap-4 items-center bg-white border-4 border-[#1A1C1E] p-4 rounded-[32px] shadow-[8px_8px_0px_0px_#1A1C1E] animate-in slide-in-from-top-4">
           <div className="flex items-center gap-4 px-4 border-r-4 border-[#1A1C1E]">
              <div className={`w-12 h-12 rounded-2xl border-2 border-[#1A1C1E] flex items-center justify-center transition-all ${isSyncing ? 'bg-[#72D3CF] scale-110' : 'bg-[#FDFCF8]'}`}>
                <HardDrive size={24} />
              </div>
              <div>
                 <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Data Integrity Status</p>
                 <div className="flex items-center gap-2">
                    <span className={`text-[11px] font-black uppercase ${dataSource === 'LOCAL_STORAGE' ? 'text-blue-600' : 'text-amber-500'}`}>
                      {dataSource === 'LOCAL_STORAGE' ? '● Persistent DB Active' : '● Using Default Mock'}
                    </span>
                    {isSyncing && <span className="text-[9px] font-black text-emerald-500 animate-pulse">SYNCING...</span>}
                 </div>
              </div>
           </div>

           <div className="flex gap-2">
              <button onClick={manualSave} className="bg-[#1A1C1E] text-white px-5 py-3 rounded-xl font-black text-[10px] uppercase flex items-center gap-2 hover:bg-blue-600 transition-all">
                <Save size={16}/> 즉시 저장
              </button>
              <button onClick={handleExport} className="bg-white border-2 border-[#1A1C1E] px-5 py-3 rounded-xl font-black text-[10px] uppercase flex items-center gap-2 hover:bg-slate-50 shadow-[3px_3px_0px_0px_#1A1C1E] active:translate-y-0.5 active:shadow-none transition-all">
                <Download size={16}/> 파일 백업
              </button>
              <button onClick={() => fileInputRef.current?.click()} className="bg-white border-2 border-[#1A1C1E] px-5 py-3 rounded-xl font-black text-[10px] uppercase flex items-center gap-2 hover:bg-slate-50 shadow-[3px_3px_0px_0px_#1A1C1E] active:translate-y-0.5 active:shadow-none transition-all">
                <Upload size={16}/> 복원
              </button>
              <input type="file" ref={fileInputRef} className="hidden" accept=".json" onChange={handleImport} />
           </div>

           <div className="flex-1 flex justify-end gap-6 items-center pr-4">
              <div className="text-right">
                 <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Last Sync Time</p>
                 <p className="text-sm font-black text-[#1A1C1E] tabular-nums">{lastSync || 'Connecting...'}</p>
              </div>
              <button onClick={resetDB} className="text-slate-300 hover:text-red-500 transition-colors" title="Factory Reset">
                <RotateCcw size={20}/>
              </button>
           </div>
        </div>

        {renderView()}
      </Layout>

      <button onClick={() => setShowAIChat(!showAIChat)} className={`fixed bottom-10 right-10 w-20 h-20 rounded-[28px] flex items-center justify-center shadow-2xl transition-all duration-500 z-50 border-4 border-[#1A1C1E] ${showAIChat ? 'bg-[#FF9C64] rotate-90' : 'bg-[#1A1C1E] hover:scale-110'}`}>
        {showAIChat ? <X className="text-white" size={32} strokeWidth={3} /> : <MessageSquare className="text-white" size={32} strokeWidth={3} />}
      </button>

      <div className={`fixed top-0 right-0 h-full w-[500px] max-w-[90vw] z-40 transform transition-transform duration-700 shadow-[-40px_0_100px_-20px_rgba(0,0,0,0.3)] bg-[#FDFCF8] ${showAIChat ? 'translate-x-0' : 'translate-x-full'}`}>
        <ChatInterface />
      </div>
    </div>
  );
};

export default App;
