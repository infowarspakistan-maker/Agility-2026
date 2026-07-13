import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageCircle, X, Send, Headset, ArrowRight, ExternalLink } from 'lucide-react';

const WHATSAPP_NUMBER = "923154256263";

const INQUIRY_TEMPLATES = [
  {
    icon: "🕋",
    title: "Umrah Package Inquiry",
    subtitle: "Inquire about 3/4/5-Star custom plans",
    text: "As-salam-alaikum Agility Travels! I would like to get details and pricing for your Umrah packages."
  },
  {
    icon: "✈️",
    title: "Haj & Flights Query",
    subtitle: "Inquire about upcoming schedules",
    text: "As-salam-alaikum Agility Travels! I want to check flight availability and schedules for upcoming travels."
  },
  {
    icon: "📋",
    title: "Visa & Passport Help",
    subtitle: "Check requirements & processing",
    text: "As-salam-alaikum Agility Travels! I need information about visa processing and passport requirements."
  },
  {
    icon: "🎓",
    title: "Study Abroad Programs",
    subtitle: "Inquire about global university admissions",
    text: "As-salam-alaikum Agility Travels! I am interested in your Study Abroad programs and university partnerships."
  }
];

export default function SupportChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');

  const getWhatsAppLink = (text: string) => {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  };

  return (
    <>
      {/* Floating Action Button */}
      <motion.button
        id="btn-whatsapp-chat"
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-20 right-4 lg:bottom-8 lg:right-8 z-[100] p-3 bg-[#25D366] text-white rounded-full shadow-2xl border-[3px] border-white group transition-all hover:bg-[#20ba5a] cursor-pointer"
        aria-label="Open WhatsApp support"
      >
        <div className="relative flex items-center justify-center">
          {isOpen ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
          {!isOpen && (
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white animate-pulse" />
          )}
        </div>
      </motion.button>

      {/* Chat Window Container */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="window-whatsapp-chat"
            initial={{ opacity: 0, y: 100, scale: 0.8, x: 50 }}
            animate={{ opacity: 1, y: 0, scale: 1, x: 0 }}
            exit={{ opacity: 0, y: 100, scale: 0.8, x: 50 }}
            className="fixed bottom-36 lg:bottom-28 right-4 lg:right-8 z-[100] w-[380px] max-w-[calc(100vw-2rem)] h-[560px] max-h-[calc(100vh-10rem)] bg-[#efeae2] rounded-[2.5rem] shadow-2xl border border-slate-100 overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="p-6 bg-[#075E54] text-white shrink-0 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full translate-x-1/3 -translate-y-1/3 blur-xl" />
              <div className="relative flex items-center justify-between">
                <div className="flex items-center space-x-3.5">
                  <div className="p-3 bg-white/10 rounded-2xl border border-white/10">
                     <Headset size={22} className="text-[#25D366]" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm tracking-tight leading-none text-white mb-1">Agility Support Desk</h3>
                    <div className="flex items-center space-x-1.5">
                       <div className="w-2 h-2 bg-[#25D366] rounded-full animate-pulse" />
                       <span className="text-[10px] uppercase font-bold tracking-wider text-teal-100">Usually replies instantly</span>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Chat Body */}
            <div className="flex-grow overflow-y-auto p-5 space-y-4 custom-scrollbar">
              {/* Agent message bubble */}
              <div className="flex flex-col items-start max-w-[88%]">
                <div className="bg-white p-4 rounded-2xl rounded-tl-none shadow-sm text-xs font-medium text-slate-700 leading-relaxed border border-slate-100 relative">
                  {/* Speech bubble tail */}
                  <div className="absolute -left-2 top-0 w-0 h-0 border-t-[8px] border-t-white border-l-[8px] border-l-transparent" />
                  <p className="mb-2">As-salam-alaikum! 🌟 Welcome to Agility Travels.</p>
                  <p className="mb-2">How can we assist you today? Select a quick option below to chat directly with our specialist on WhatsApp, or type your message in the box below.</p>
                  <p className="text-[10px] text-slate-400 font-semibold italic">Our representative is online and ready.</p>
                </div>
              </div>

              {/* Inquiry cards */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 ml-1 block mb-1">Quick Inquiries</span>
                {INQUIRY_TEMPLATES.map((item, idx) => (
                  <a
                    key={idx}
                    href={getWhatsAppLink(item.text)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-between p-3.5 bg-white hover:bg-teal-50/50 border border-slate-100 hover:border-teal-200 rounded-2xl shadow-sm transition-all group duration-200"
                  >
                    <div className="flex items-center space-x-3">
                      <span className="text-xl shrink-0">{item.icon}</span>
                      <div className="text-left">
                        <h4 className="text-xs font-bold text-slate-800 leading-tight mb-0.5 group-hover:text-[#075E54]">{item.title}</h4>
                        <p className="text-[10px] text-slate-400 font-semibold">{item.subtitle}</p>
                      </div>
                    </div>
                    <ArrowRight size={14} className="text-slate-300 group-hover:text-[#075E54] group-hover:translate-x-1 transition-all shrink-0" />
                  </a>
                ))}
              </div>
            </div>

            {/* Input Footer */}
            <div className="p-4 bg-white border-t border-slate-100 shrink-0">
              <div className="relative flex items-center">
                <input 
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && input.trim()) {
                      window.open(getWhatsAppLink(input), '_blank', 'noopener,noreferrer');
                      setInput('');
                      setIsOpen(false);
                    }
                  }}
                  placeholder="Type custom message to send on WhatsApp..."
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl py-3.5 pl-5 pr-14 text-xs font-semibold focus:outline-none focus:border-[#075E54] focus:bg-white transition-all placeholder:text-slate-400 text-slate-800"
                />
                <a 
                  href={getWhatsAppLink(input)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    if (!input.trim()) {
                      e.preventDefault();
                      return;
                    }
                    setInput('');
                    setIsOpen(false);
                  }}
                  className={`absolute right-1.5 top-1.5 p-2 bg-[#25D366] text-white rounded-lg hover:bg-[#20ba5a] transition-all flex items-center justify-center ${!input.trim() ? 'opacity-40 pointer-events-none' : 'opacity-100 cursor-pointer'}`}
                >
                  <Send size={15} />
                </a>
              </div>
              <p className="text-[9px] text-slate-400 font-semibold text-center mt-2 flex items-center justify-center space-x-1">
                <span>Securely opens a new tab in WhatsApp</span>
                <ExternalLink size={8} />
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
