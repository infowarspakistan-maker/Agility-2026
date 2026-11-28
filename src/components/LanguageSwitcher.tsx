import { useTranslation } from 'react-i18next';
import { Globe, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';

const languages = [
  { code: 'en', name: 'EN', fullName: 'English', flag: '🇺🇸', dir: 'ltr' },
  { code: 'ur', name: 'UR', fullName: 'اردو', flag: '🇵🇰', dir: 'rtl' },
  { code: 'ar', name: 'AR', fullName: 'العربية', flag: '🇸🇦', dir: 'rtl' }
];

export default function LanguageSwitcher({ light = false }: { light?: boolean }) {
  const { i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  const currentLanguage = languages.find(lang => lang.code === i18n.language) || languages[0];

  const changeLanguage = (code: string) => {
    i18n.changeLanguage(code);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Switch Language"
        className={cn(
          "flex items-center space-x-1.5 px-3 py-1.5 rounded-full transition-all text-xs font-bold uppercase tracking-wider whitespace-nowrap shrink-0 cursor-pointer",
          light 
            ? "neu-btn text-[#1E293B]" 
            : "neu-btn text-[#1E293B]"
        )}
      >
        <Globe size={13} className="text-[#F97316]" />
        <span>{currentLanguage.name}</span>
        <ChevronDown size={12} className={cn("transition-transform duration-200 text-slate-500", isOpen ? "rotate-180" : "")} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 mt-2 w-44 neu-surface-lg rounded-2xl overflow-hidden z-[100] p-1.5"
          >
            <div className="space-y-1">
              {languages.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => changeLanguage(lang.code)}
                  className={cn(
                    "w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all text-xs font-bold cursor-pointer",
                    i18n.language === lang.code 
                      ? "neu-inset-sm text-[#F97316]" 
                      : "text-[#1E293B] hover:bg-white/40"
                  )}
                >
                  <div className="flex items-center space-x-2.5">
                    <span className="text-base">{lang.flag}</span>
                    <span>{lang.fullName}</span>
                  </div>
                  {i18n.language === lang.code && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#F97316]" />
                  )}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
