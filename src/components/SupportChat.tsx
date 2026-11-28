import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Send, Headset, ArrowRight, ExternalLink } from 'lucide-react';

const WHATSAPP_NUMBER = "923154256263";

const INQUIRY_TEMPLATES = [
  {
    badge: "UM",
    title: "Umrah Package Inquiry",
    subtitle: "Inquire about 3/4/5-Star custom plans",
    text: "As-salam-alaikum Agility Travels! I would like to get details and pricing for your Umrah packages."
  },
  {
    badge: "HJ",
    title: "Haj & Flights Query",
    subtitle: "Inquire about upcoming schedules",
    text: "As-salam-alaikum Agility Travels! I want to check flight availability and schedules for upcoming travels."
  },
  {
    badge: "VS",
    title: "Visa & Passport Help",
    subtitle: "Check requirements & processing",
    text: "As-salam-alaikum Agility Travels! I need information about visa processing and passport requirements."
  },
  {
    badge: "ED",
    title: "Study Abroad Programs",
    subtitle: "Inquire about global university admissions",
    text: "As-salam-alaikum Agility Travels! I am interested in your Study Abroad programs and university partnerships."
  }
];

export default function SupportChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener('open-support-chat', handleOpen);
    return () => window.removeEventListener('open-support-chat', handleOpen);
  }, []);

  const getWhatsAppLink = (text: string) => {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          id="window-whatsapp-chat"
          initial={{ opacity: 0, y: 80, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 80, scale: 0.9 }}
          className="fixed bottom-32 lg:bottom-24 right-4 lg:right-8 z-[100] w-[380px] max-w-[calc(100vw-2rem)] h-[540px] max-h-[calc(100vh-9rem)] bg-[#E6ECF2] rounded-[2rem] neu-surface-lg overflow-hidden flex flex-col"
        >
          {/* Dark Navy Header */}
          <div className="p-5 bg-[#111827] text-white shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 bg-[#10B981]/20 rounded-2xl border border-[#10B981]/30">
                  <Headset size={20} className="text-[#10B981]" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm tracking-tight leading-none text-white mb-1">
                    Agility Travels Support Desk
                  </h3>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-300">
                    WhatsApp Direct Desk • 24/7
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Close support chat"
              >
                <X size={15} />
              </button>
            </div>
          </div>

          {/* Chat Body */}
          <div className="flex-grow overflow-y-auto p-5 space-y-4 no-scrollbar">
            <div className="neu-surface-sm p-4 rounded-2xl text-xs font-medium text-slate-700 leading-relaxed">
              <p className="mb-1.5 font-bold text-[#111827]">As-salam-alaikum! Welcome to Agility Travels.</p>
              <p className="mb-1.5">
                Select a quick topic below to connect directly with our specialist on WhatsApp, or type your custom inquiry.
              </p>
              <p className="text-[10px] text-slate-500 font-semibold">Our travel desk is ready to assist.</p>
            </div>

            <div className="space-y-2.5">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-600 ml-1 block">
                Quick Inquiries
              </span>
              {INQUIRY_TEMPLATES.map((item, idx) => (
                <a
                  key={idx}
                  href={getWhatsAppLink(item.text)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-between p-3.5 neu-btn rounded-2xl group"
                >
                  <div className="flex items-center space-x-3">
                    <span className="w-9 h-9 rounded-xl neu-inset-sm flex items-center justify-center text-[11px] font-black text-[#111827] shrink-0">
                      {item.badge}
                    </span>
                    <div className="text-left">
                      <h4 className="text-xs font-extrabold text-[#111827] leading-tight mb-0.5">
                        {item.title}
                      </h4>
                      <p className="text-[10px] text-slate-600 font-semibold">{item.subtitle}</p>
                    </div>
                  </div>
                  <ArrowRight size={14} className="text-slate-400 group-hover:text-[#F97316] group-hover:translate-x-0.5 transition-all shrink-0" />
                </a>
              ))}
            </div>
          </div>

          {/* Input Footer */}
          <div className="p-4 bg-[#E8EEF4] border-t border-white/60 shrink-0">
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
                placeholder="Type message for WhatsApp..."
                className="w-full neu-inset rounded-full py-3 pl-5 pr-12 text-xs font-semibold focus:outline-none placeholder:text-slate-500 text-[#111827]"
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
                className={`absolute right-1.5 top-1.5 p-2 bg-[#10B981] text-white rounded-full hover:bg-[#059669] transition-all flex items-center justify-center ${
                  !input.trim() ? 'opacity-40 pointer-events-none' : 'opacity-100 cursor-pointer'
                }`}
              >
                <Send size={14} />
              </a>
            </div>
            <p className="text-[9px] text-slate-500 font-semibold text-center mt-2 flex items-center justify-center space-x-1">
              <span>Securely opens WhatsApp</span>
              <ExternalLink size={8} />
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
