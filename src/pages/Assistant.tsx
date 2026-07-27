import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Search, 
  Bot, 
  Headphones, 
  Send, 
  Sparkles, 
  MessageSquare 
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  card?: {
    title: string;
    subtitle: string;
    icon: string;
  };
}

export default function Assistant() {
  const navigate = useNavigate();
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'assistant',
      text: "Assalamu Alaikum! I'm your Agility AI Travel Assistant. How can I help make your pilgrimage or travel journey smooth today?",
      timestamp: '10:00 AM'
    },
    {
      id: '2',
      sender: 'user',
      text: "What's the status of my Umrah visa application?",
      timestamp: '10:01 AM'
    },
    {
      id: '3',
      sender: 'assistant',
      text: "Let me check that for you right away.",
      timestamp: '10:01 AM',
      card: {
        title: 'Visa Approved',
        subtitle: 'Application #UM-9921',
        icon: 'check'
      }
    },
    {
      id: '4',
      sender: 'assistant',
      text: "Your Umrah visa has been approved by the Ministry! Would you like me to open the Umrah Ritual Guide or Packing Checklist next?",
      timestamp: '10:01 AM'
    }
  ]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = (textToSend?: string) => {
    const msgText = textToSend || input.trim();
    if (!msgText) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: msgText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setIsTyping(true);

    setTimeout(() => {
      setIsTyping(false);
      let replyText = `I have noted your query regarding "${msgText}". Our 24/7 travel desk and AI engine have synchronized this update to your Portal records.`;

      if (msgText.toLowerCase().includes('visa')) {
        replyText = "Your Umrah eVisa (#UM-9921) is verified & active! You can view or download the digital copy in your Document Wallet.";
      } else if (msgText.toLowerCase().includes('pack')) {
        replyText = "Essential Umrah Packing Items: 2 sets of Ihram (men), comfortable sandals, unscented soap/sanitizer, power bank, and prescription medicine.";
      } else if (msgText.toLowerCase().includes('flight')) {
        replyText = "Outbound Flight SV 123 (Lahore to Jeddah) is confirmed for departure at 10:30 AM from Terminal 2, Gate B4.";
      }

      setMessages(prev => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'assistant',
          text: replyText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-[#f7f9fb] text-[#191c1e] flex flex-col pb-36">
      {/* TopAppBar */}
      <header className="sticky top-0 z-50 flex justify-between items-center px-5 h-14 bg-[#131b2e] text-white shadow-md">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-1 hover:bg-white/10 rounded-full transition-colors">
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#fd761a] text-white flex items-center justify-center relative">
              <Bot className="w-5 h-5" />
              <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-[#131b2e]" />
            </div>
            <div>
              <h1 className="font-bold text-sm text-white font-['Plus_Jakarta_Sans']">Travel Assistant</h1>
              <p className="text-[10px] text-[#6ffbbe] font-semibold">Online • AI Active</p>
            </div>
          </div>
        </div>
        <button onClick={() => navigate('/packages/all')} className="p-2 hover:bg-white/10 rounded-full text-white">
          <Search className="w-5 h-5" />
        </button>
      </header>

      {/* Main Chat Area */}
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 pt-4 space-y-4">
        {/* Human Support Bridge Banner */}
        <div className="bg-emerald-50 border border-emerald-200 shadow-sm rounded-2xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-emerald-900">Need human expert help?</p>
              <p className="text-[10px] text-emerald-700 font-semibold">Direct line to Lahore Travel Consultants</p>
            </div>
          </div>
          <a 
            href="https://wa.me/923154256263"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 bg-emerald-600 text-white font-bold text-xs rounded-xl hover:bg-emerald-700 transition-colors shadow-sm flex items-center gap-1"
          >
            <MessageSquare className="w-3.5 h-3.5" /> WhatsApp
          </a>
        </div>

        {/* Message Feed */}
        {messages.map((msg) => (
          <div 
            key={msg.id}
            className={`flex gap-3 max-w-[88%] ${msg.sender === 'user' ? 'ml-auto justify-end' : ''}`}
          >
            {msg.sender === 'assistant' && (
              <div className="w-8 h-8 rounded-full bg-[#131b2e] text-white flex-shrink-0 flex items-center justify-center mt-1">
                <Bot className="w-4 h-4" />
              </div>
            )}
            <div 
              className={`p-4 rounded-2xl text-xs leading-relaxed shadow-sm space-y-2 ${
                msg.sender === 'user' 
                  ? 'bg-[#131b2e] text-white rounded-tr-none' 
                  : 'bg-white border border-[#e0e3e5] text-[#191c1e] rounded-tl-none'
              }`}
            >
              <p>{msg.text}</p>

              {msg.card && (
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center gap-3 mt-2">
                  <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                    ✓
                  </div>
                  <div>
                    <p className="font-bold text-xs text-[#131b2e]">{msg.card.title}</p>
                    <p className="text-[10px] text-slate-500 font-semibold">{msg.card.subtitle}</p>
                  </div>
                </div>
              )}

              <span className={`block text-[9px] text-right ${msg.sender === 'user' ? 'text-slate-300' : 'text-slate-400'}`}>
                {msg.timestamp}
              </span>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex gap-3 max-w-[85%] items-center">
            <div className="w-8 h-8 rounded-full bg-[#131b2e] text-white flex items-center justify-center">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-white border border-[#e0e3e5] p-3 rounded-2xl flex items-center gap-1.5">
              <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" />
              <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]" />
              <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </main>

      {/* Bottom Sticky Input Area & Chips */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-[#e0e3e5] p-4 z-40 space-y-3">
        <div className="max-w-2xl mx-auto space-y-3">
          {/* Quick Action Chips */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            <button 
              onClick={() => handleSend('Track my Visa')}
              className="shrink-0 px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-[#191c1e] text-xs font-semibold rounded-full border border-slate-300 transition-colors"
            >
              Track my Visa
            </button>
            <button 
              onClick={() => handleSend('Umrah Packing List')}
              className="shrink-0 px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-[#191c1e] text-xs font-semibold rounded-full border border-slate-300 transition-colors"
            >
              Umrah Packing List
            </button>
            <button 
              onClick={() => handleSend('Flight Status')}
              className="shrink-0 px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-[#191c1e] text-xs font-semibold rounded-full border border-slate-300 transition-colors"
            >
              Flight Status
            </button>
            <button 
              onClick={() => navigate('/rituals')}
              className="shrink-0 px-3.5 py-1.5 bg-orange-50 hover:bg-orange-100 text-[#9d4300] text-xs font-bold rounded-full border border-orange-200 transition-colors flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5" /> Ritual Guide
            </button>
          </div>

          {/* Text Input */}
          <div className="flex items-center gap-2 bg-[#f7f9fb] border border-[#c6c6cd] rounded-2xl p-2 shadow-inner focus-within:border-[#9d4300] focus-within:ring-1 focus-within:ring-[#9d4300]">
            <input 
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask about requirements, flights, rituals..."
              className="flex-1 bg-transparent border-none text-xs text-[#191c1e] placeholder:text-slate-400 focus:outline-none px-2"
            />
            <button 
              onClick={() => handleSend()}
              disabled={!input.trim()}
              className="p-2.5 bg-[#fd761a] hover:bg-[#9d4300] disabled:opacity-40 text-white rounded-xl transition-colors shadow-sm"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
