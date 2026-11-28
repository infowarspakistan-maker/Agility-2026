import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Bot,
  Headphones,
  Send,
  Sparkles,
  MessageSquare
} from 'lucide-react';
import { NeumorphicCornerContours } from '@/src/components/ui/NeumorphicDecor';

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
    <div className="min-h-screen bg-[#E6ECF2] text-[#111827] flex flex-col pt-24 md:pt-28 pb-56 lg:pb-40 relative overflow-hidden">
      <NeumorphicCornerContours />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 space-y-5 relative z-10">
        {/* Header Bar */}
        <div className="neu-surface p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="w-9 h-9 neu-btn flex items-center justify-center text-[#1E293B] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="w-10 h-10 rounded-2xl bg-[#111827] text-white flex items-center justify-center relative">
              <Bot className="w-5 h-5 text-orange-400" />
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#E6ECF2]" />
            </div>
            <div>
              <h1 className="font-extrabold text-sm text-[#111827]">Travel Assistant</h1>
              <p className="text-[11px] text-emerald-700 font-bold">Online • AI Active</p>
            </div>
          </div>
          <span className="neu-inset-sm px-3 py-1 text-[10px] font-extrabold uppercase tracking-widest text-orange-600 rounded-full">
            Concierge
          </span>
        </div>

        {/* Human Support Bridge Banner */}
        <div className="neu-dark-panel rounded-3xl p-4 flex items-center justify-between text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl neu-dark-card flex items-center justify-center text-emerald-400">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-white">Need human expert help?</p>
              <p className="text-[11px] text-slate-300 font-medium">Direct line to Lahore Travel Consultants</p>
            </div>
          </div>
          <a
            href="https://wa.me/923154256263"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 bg-[#10B981] hover:bg-emerald-600 text-white font-extrabold text-xs rounded-full transition-colors flex items-center gap-1.5 shrink-0"
          >
            <MessageSquare className="w-3.5 h-3.5" /> WhatsApp
          </a>
        </div>

        {/* Message Feed */}
        <div className="space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 max-w-[88%] ${msg.sender === 'user' ? 'ml-auto justify-end' : ''}`}
            >
              {msg.sender === 'assistant' && (
                <div className="w-9 h-9 rounded-2xl bg-[#111827] text-white flex-shrink-0 flex items-center justify-center mt-1 shadow-sm">
                  <Bot className="w-4 h-4 text-orange-400" />
                </div>
              )}
              <div
                className={`p-4 text-xs leading-relaxed space-y-2 ${
                  msg.sender === 'user'
                    ? 'neu-dark-panel text-white rounded-3xl rounded-tr-sm'
                    : 'neu-surface text-[#111827] rounded-3xl rounded-tl-sm'
                }`}
              >
                <p className="font-medium">{msg.text}</p>

                {msg.card && (
                  <div className="neu-inset-sm p-3 flex items-center gap-3 mt-2 text-[#111827]">
                    <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-extrabold">
                      ✓
                    </div>
                    <div>
                      <p className="font-extrabold text-xs text-[#111827]">{msg.card.title}</p>
                      <p className="text-[10px] text-slate-500 font-bold">{msg.card.subtitle}</p>
                    </div>
                  </div>
                )}

                <span className={`block text-[10px] text-right font-semibold ${msg.sender === 'user' ? 'text-slate-400' : 'text-slate-500'}`}>
                  {msg.timestamp}
                </span>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex gap-3 max-w-[85%] items-center">
              <div className="w-9 h-9 rounded-2xl bg-[#111827] text-white flex items-center justify-center">
                <Bot className="w-4 h-4 text-orange-400" />
              </div>
              <div className="neu-surface p-3.5 rounded-2xl flex items-center gap-1.5">
                <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>
      </main>

      {/* Bottom Sticky Input Area & Chips */}
      <div className="fixed bottom-20 lg:bottom-0 left-0 right-0 bg-[#E6ECF2]/95 backdrop-blur-md border-t border-white/60 p-4 z-40">
        <div className="max-w-2xl mx-auto space-y-3">
          <div className="flex flex-wrap gap-2 pb-1">
            <button
              type="button"
              onClick={() => handleSend('Track my Visa')}
              className="px-3.5 py-1.5 rounded-full neu-btn text-[#1E293B] text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              Track my Visa
            </button>
            <button
              type="button"
              onClick={() => handleSend('Umrah Packing List')}
              className="px-3.5 py-1.5 rounded-full neu-btn text-[#1E293B] text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              Umrah Packing List
            </button>
            <button
              type="button"
              onClick={() => handleSend('Flight Status')}
              className="px-3.5 py-1.5 rounded-full neu-btn text-[#1E293B] text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              Flight Status
            </button>
            <button
              type="button"
              onClick={() => navigate('/rituals')}
              className="px-3.5 py-1.5 rounded-full neu-orange-btn text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" /> Ritual Guide
            </button>
          </div>

          <div className="flex items-center gap-2 neu-inset p-2 rounded-full">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask about requirements, flights, rituals..."
              className="flex-1 bg-transparent border-none text-xs font-semibold text-[#111827] placeholder:text-slate-500 focus:outline-none px-3"
            />
            <button
              type="button"
              onClick={() => handleSend()}
              disabled={!input.trim()}
              className="w-10 h-10 neu-orange-btn disabled:opacity-40 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
