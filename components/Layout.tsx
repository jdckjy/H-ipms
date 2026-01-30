
import React from 'react';
import { 
  ShieldCheck,
  LayoutDashboard, 
  Target, 
  Building2, 
  BarChart3,
  Search,
  MessageSquare,
  Bell
} from 'lucide-react';
import { AppView } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeView: AppView;
  setActiveView: (view: AppView) => void;
  onAICall?: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeView, setActiveView, onAICall }) => {
  const menuItems = [
    { id: AppView.DASHBOARD, label: '대시보드', icon: LayoutDashboard },
    { id: AppView.STRATEGY, label: '전략 트래커', icon: Target },
    { id: AppView.SAFETY_ASSET, label: '안전/자산 관제', icon: ShieldCheck },
    { id: AppView.LEASING_INVEST, label: '임대/유치 지원', icon: Building2 },
    { id: AppView.KPI_DETAIL, label: 'KPI 상세', icon: BarChart3 },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-[#FDFCF8]">
      {/* Sidebar - Width 60px, Padding Reduced */}
      <aside className="w-56 p-3 flex flex-col shrink-0">
        <div className="bg-[#1A1C1E] text-white flex flex-col h-full rounded-[24px] shadow-xl overflow-hidden">
          <div className="p-5 border-b border-white/10 flex items-center gap-2">
            <div className="w-7 h-7 bg-[#FF9C64] rounded-lg flex items-center justify-center font-black text-xs text-[#1A1C1E]">S</div>
            <div>
              <h1 className="text-base font-black tracking-tighter italic leading-none">S.A.V.E.</h1>
              <p className="text-[7px] text-white/40 font-bold uppercase tracking-widest mt-1">Intelligence IPMS</p>
            </div>
          </div>

          <nav className="flex-1 mt-3 px-2 space-y-1 overflow-y-auto">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-[16px] transition-all group ${
                  activeView === item.id 
                    ? 'bg-white text-[#1A1C1E] shadow-md' 
                    : 'text-white/40 hover:text-white hover:bg-white/5'
                }`}
              >
                <item.icon size={16} strokeWidth={activeView === item.id ? 2.5 : 2} />
                <span className="font-bold text-[10px] whitespace-nowrap">{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="p-3">
            <div className="bg-white/5 rounded-[16px] p-2.5 flex items-center gap-2 border border-white/5">
              <div className="w-7 h-7 rounded-lg bg-[#72D3CF] overflow-hidden shrink-0">
                <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="Profile" />
              </div>
              <div className="min-w-0">
                <p className="text-[9px] font-black truncate">비전 2026</p>
                <p className="text-[7px] text-white/30 font-bold uppercase">Complex Team</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Header - Compact Height */}
        <header className="h-14 flex items-center justify-between px-6 shrink-0 z-10">
          <div className="flex items-center gap-3 text-[#1A1C1E] bg-white border border-[#1A1C1E] px-4 py-1.5 rounded-full w-full max-w-sm shadow-[2px_2px_0px_0px_#1A1C1E]">
            <Search size={14} strokeWidth={2.5} />
            <input 
              type="text" 
              placeholder="데이터 및 전략 검색..." 
              className="bg-transparent border-none outline-none text-[10px] font-black w-full placeholder:text-slate-400 italic"
            />
          </div>
          <div className="flex items-center gap-3">
            <button className="w-8 h-8 bg-white border border-[#1A1C1E] flex items-center justify-center rounded-xl shadow-[2px_2px_0px_0px_#1A1C1E] relative">
              <Bell size={16} strokeWidth={2.5} />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-[#FF9C64] rounded-full border border-[#1A1C1E]"></span>
            </button>
            <button onClick={onAICall} className="bg-[#72D3CF] text-[#1A1C1E] px-4 py-1.5 rounded-full font-black text-[10px] flex items-center gap-2 border border-[#1A1C1E] shadow-[2px_2px_0px_0px_#1A1C1E] uppercase italic">
              <MessageSquare size={14} strokeWidth={2.5} /> AI
            </button>
          </div>
        </header>

        {/* Content Area - Padding Reduced to 4 */}
        <div className="flex-1 overflow-y-auto p-4 pt-0">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
