import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, X, Send, Sparkles, Loader2, Bot, User } from 'lucide-react';
import { getVisaConsultation } from '@/src/services/aiService';
import { cn } from '@/src/lib/utils';
import Markdown from 'react-markdown';
import { collection, getDocs, query } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { TravelPackage } from '@/src/types';

interface Message {
  role: 'user' | 'model';
  text: string;
}

export default function VisaConsultant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      text: 'As-salam-alaikum! I am your Agility Travels AI Assistant. How can I help you find the right Umrah, Study Abroad, or Expo package today?'
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [packagesContext, setPackagesContext] = useState<string>('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function loadPackages() {
      try {
        const q = query(collection(db, 'packages'));
        const snapshot = await getDocs(q);
        const pkgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as TravelPackage[];

        const context = pkgs
          .map(
            p =>
              `Package: ${p.title} (Type: ${p.type}, Price: ${p.currency} ${p.price}, Duration: ${p.duration})\n` +
              `Description: ${p.description}\n` +
              `Link: /packages/${p.id}\n`
          )
          .join('\n---\n');

        setPackagesContext(context);
      } catch (err) {
        console.error('Failed to load packages for AI context', err);
      }
    }
    loadPackages();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const response = await getVisaConsultation(userMessage, history, packagesContext);
      setMessages(prev => [...prev, { role: 'model', text: response }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [
        ...prev,
        { role: 'model', text: 'Forgive me, my connection is stuttering. Could you repeat that?' }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Neumorphic Dark Medallion Toggle */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle AI Assistant"
        className="fixed bottom-20 right-4 lg:bottom-8 lg:right-8 z-[100] w-14 h-14 bg-[#111827] text-white rounded-full shadow-[8px_8px_20px_rgba(15,23,42,0.35),-4px_-4px_12px_rgba(255,255,255,0.75)] border border-white/20 flex items-center justify-center cursor-pointer"
      >
        {isOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6 text-[#FB923C]" />}
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 80, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 80, scale: 0.9 }}
            className="fixed bottom-36 lg:bottom-24 right-4 lg:right-8 z-[100] w-[420px] max-w-[calc(100vw-2rem)] h-[560px] max-h-[calc(100vh-9rem)] bg-[#E6ECF2] rounded-[2rem] neu-surface-lg overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="p-6 bg-[#111827] text-white shrink-0 flex items-center justify-between">
              <div>
                <div className="flex items-center space-x-2 mb-0.5">
                  <Sparkles size={16} className="text-[#FB923C]" />
                  <h3 className="font-extrabold tracking-tight text-base">Agility AI Assistant</h3>
                </div>
                <p className="text-[10px] text-slate-300 font-bold uppercase tracking-widest">
                  Smart Travel & Visa Consultant
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Close AI Assistant"
              >
                <X size={15} />
              </button>
            </div>

            {/* Messages Area */}
            <div ref={scrollRef} className="flex-grow overflow-y-auto p-5 space-y-4 no-scrollbar bg-[#E6ECF2]">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={cn(
                    'flex items-start space-x-2.5',
                    m.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                  )}
                >
                  <div
                    className={cn(
                      'w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-1 shadow-sm',
                      m.role === 'model' ? 'bg-[#111827] text-white' : 'neu-orange-btn text-white'
                    )}
                  >
                    {m.role === 'model' ? <Bot size={15} /> : <User size={15} />}
                  </div>
                  <div
                    className={cn(
                      'max-w-[82%] p-3.5 rounded-2xl text-xs leading-relaxed',
                      m.role === 'model'
                        ? 'neu-surface-sm text-[#1E293B] rounded-tl-none'
                        : 'neu-inset text-[#111827] rounded-tr-none font-medium'
                    )}
                  >
                    <div className="markdown-body">
                      <Markdown>{m.text}</Markdown>
                    </div>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex items-start space-x-2.5">
                  <div className="w-8 h-8 rounded-xl shrink-0 mt-1 bg-[#111827] text-white flex items-center justify-center">
                    <Bot size={15} />
                  </div>
                  <div className="neu-surface-sm p-3.5 rounded-2xl rounded-tl-none flex items-center space-x-2">
                    <Loader2 size={15} className="animate-spin text-[#F97316]" />
                    <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">Thinking...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Input Area */}
            <div className="p-4 bg-[#E8EEF4] border-t border-white/60 shrink-0">
              <div className="relative">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask about our packages or visa requirements..."
                  className="w-full neu-inset rounded-full py-3 pl-5 pr-12 text-xs font-medium text-[#111827] placeholder:text-slate-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleSend}
                  disabled={!input.trim() || isLoading}
                  className="absolute right-1.5 top-1.5 p-2 neu-orange-btn text-white rounded-full disabled:opacity-45 cursor-pointer"
                >
                  <Send size={14} />
                </button>
              </div>
              <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest text-center mt-2">
                Verify critical visa rules with our travel desk
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
