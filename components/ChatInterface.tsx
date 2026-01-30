
import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, RefreshCcw, Sparkles, X } from 'lucide-react';
import { geminiService } from '../services/geminiService';

const ChatInterface: React.FC = () => {
  const [messages, setMessages] = useState<{ role: 'ai' | 'user'; text: string }[]>([
    { role: 'ai', text: '반갑습니다! S.A.V.E. AI IPMS 전략 어시스턴트입니다. 추진 중인 과제의 리스크 분석이나 임대 유치 전략에 대해 무엇이든 물어보세요.' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);
    try {
      const response = await geminiService.chat(userMsg);
      setMessages(prev => [...prev, { role: 'ai', text: response }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', text: '죄송합니다. AI 응답 생성 중 오류가 발생했습니다.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#FDFCF8] border-l-2 border-[#1A1C1E]">
      <div className="bg-[#1A1C1E] p-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#72D3CF] border-2 border-white flex items-center justify-center shadow-[4px_4px_0px_0px_#FFFFFF]">
            <Sparkles className="text-[#1A1C1E]" size={28} strokeWidth={2.5} />
          </div>
          <div>
            <h3 className="text-white font-black text-lg tracking-tighter italic uppercase">AI Intelligence</h3>
            <p className="text-[#72D3CF] text-[10px] font-black uppercase tracking-widest flex items-center gap-2 mt-1">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span> Gemini 3 Active
            </p>
          </div>
        </div>
        <button 
          onClick={() => setMessages([{ role: 'ai', text: '대화가 초기화되었습니다. 새로운 질문을 입력해주세요.' }])} 
          className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-white/40 hover:text-white hover:bg-white/20 transition-all border border-white/10"
          title="대화 초기화"
        >
          <RefreshCcw size={20} />
        </button>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-8 bg-[#FDFCF8]">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-6 rounded-[32px] text-sm font-bold border-2 ${
              msg.role === 'user' 
                ? 'bg-[#1A1C1E] text-white border-[#1A1C1E] shadow-[6px_6px_0px_0px_#FF9C64] rounded-tr-none' 
                : 'bg-white text-[#1A1C1E] border-[#1A1C1E] shadow-[6px_6px_0px_0px_#72D3CF] rounded-tl-none'
            }`}>
              {msg.role === 'ai' && <div className="text-[9px] uppercase font-black text-[#72D3CF] mb-2 tracking-[0.2em]">Assistant Intelligence</div>}
              <div className="leading-relaxed whitespace-pre-wrap">{msg.text}</div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start animate-pulse">
            <div className="bg-white border-2 border-[#1A1C1E] p-6 rounded-[32px] shadow-[6px_6px_0px_0px_#E2E8F0] flex items-center gap-3">
              <Loader2 className="animate-spin text-[#72D3CF]" size={18} strokeWidth={2.5} />
              <span className="text-[10px] text-[#1A1C1E] font-black uppercase tracking-widest italic">Generating Insight...</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-8 bg-[#FDFCF8] border-t-2 border-[#1A1C1E] flex gap-4">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="메시지를 입력하세요..."
          className="flex-1 bg-white border-2 border-[#1A1C1E] rounded-full px-8 py-5 text-sm font-bold focus:shadow-[4px_4px_0px_0px_#72D3CF] outline-none transition-all placeholder:italic"
        />
        <button 
          onClick={handleSend}
          disabled={loading || !input.trim()}
          className="bg-[#1A1C1E] text-white p-5 rounded-full hover:scale-105 active:scale-95 transition-all shadow-[4px_4px_0px_0px_#FF9C64] disabled:opacity-50 disabled:shadow-none"
        >
          <Send size={24} strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
};

export default ChatInterface;
