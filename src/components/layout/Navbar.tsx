import { Link, useLocation } from 'react-router-dom';
import { Plane, ShieldCheck, User, Menu, X, Landmark, Briefcase, Settings, GraduationCap } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/src/lib/utils';
import { auth, db } from '@/src/lib/firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import LanguageSwitcher from '@/src/components/LanguageSwitcher';

export default function Navbar() {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const ADMIN_EMAILS = ['almalikaewan@gmail.com', 'agilitytravels29@gmail.com'];
        const isCurrentAdmin = u.email ? ADMIN_EMAILS.includes(u.email) : false;
        const docSnap = await getDoc(doc(db, 'users', u.uid));
        if (docSnap.exists()) {
          setRole(docSnap.data().role || 'user');
        } else if (isCurrentAdmin) {
          setRole('admin');
        }
      } else {
        setRole(null);
      }
    });

    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => {
      unsubscribe();
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const navLinks = [
    { name: 'Home', href: '/', icon: Plane },
    { name: 'Umrah', href: '/packages/umrah', icon: Landmark },
    { name: 'Ritual Guide', href: '/rituals', icon: Landmark },
    { name: 'EXPO', href: '/packages/expo', icon: Briefcase },
    { name: 'Study Abroad', href: '/packages/study-abroad', icon: GraduationCap },
    { name: 'VISA Services', href: '/packages/visa', icon: ShieldCheck },
  ];

  return (
    <div className="sticky top-0 left-0 right-0 z-50 pointer-events-none pt-0 sm:pt-2 pb-1 sm:pb-2 w-full overflow-visible">
      <nav 
        aria-label="Main Navigation"
        className={cn(
          "max-w-7xl mx-auto relative pointer-events-auto transition-all duration-300 px-2 sm:px-4 lg:px-6",
          isScrolled ? "translate-y-0" : "translate-y-0"
        )}
      >
        {/* Ribbon Shadow and Fold effects behind */}
        <div className="hidden sm:block absolute left-2 sm:left-4 top-2 bottom-[-4px] w-4 bg-orange-700/80 -z-10 shadow-md" style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 50%)' }}></div>
        <div className="hidden sm:block absolute right-2 sm:right-4 top-2 bottom-[-4px] w-4 bg-orange-700/80 -z-10 shadow-md" style={{ clipPath: 'polygon(0 0, 0 100%, 100% 50%)' }}></div>

        {/* Main Ribbon Body */}
        <div className={cn(
          "relative bg-gradient-to-r from-orange-500 via-orange-400 to-orange-500 shadow-[0_4px_16px_rgba(249,115,22,0.25)] border-b-3 border-orange-600 flex items-center justify-between transition-all duration-300 z-10 rounded-md sm:rounded-lg",
          isScrolled ? "py-1.5 px-3 sm:px-5" : "py-2 sm:py-2.5 px-3 sm:px-6"
        )}>
          
          <Link to="/" className="flex items-center group relative z-20" aria-label="Agility Travels Home">
            {/* Compact Overlapping Badge Logo */}
            <div className={cn(
              "absolute -top-2 left-0 bg-white shadow-lg border-b-2 border-slate-200 p-2 flex flex-col items-center justify-center transition-all duration-300 group-hover:translate-y-0.5 rounded-b-lg",
              isScrolled ? "h-11 w-10" : "h-13 w-11 -top-3"
            )}>
              <Plane className={cn("text-orange-500", isScrolled ? "w-5 h-5" : "w-6 h-6")} />
            </div>
            
            <div className={cn("flex flex-col transition-all duration-300", isScrolled ? "ml-12" : "ml-13 sm:ml-14")}>
              <span className="text-base sm:text-lg lg:text-xl font-black tracking-tight text-white drop-shadow-sm leading-none">
                Agility
              </span>
              <span className="text-[9px] sm:text-[10px] font-bold text-orange-100 uppercase tracking-[0.2em] leading-none mt-0.5">
                Travels
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-1 xl:space-x-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                aria-label={link.name}
                className={cn(
                  "text-[11px] xl:text-xs font-black transition-all px-2.5 py-1.5 rounded-md uppercase tracking-wider text-white drop-shadow-sm whitespace-nowrap",
                  "hover:bg-white/20 hover:scale-105 active:scale-95"
                )}
              >
                {link.name}
              </Link>
            ))}
            
            <div className="h-4 w-px bg-white/30 mx-1" />
            
            <LanguageSwitcher light={true} />
            
            {role === 'admin' && (
              <Link to="/admin" className="p-1.5 text-white/80 hover:text-white hover:bg-white/20 rounded-md transition-colors" title="Admin Control">
                <Settings size={16} />
              </Link>
            )}
            
            {user ? (
              <Link to="/profile" className="flex items-center space-x-1.5 px-3 py-1.5 bg-white text-orange-600 rounded-md hover:bg-slate-50 transition-all shadow-sm font-black uppercase tracking-wider text-[11px] border-b-2 border-slate-200 hover:-translate-y-0.5 active:translate-y-0 active:border-b-0 whitespace-nowrap">
                <User size={14} />
                <span>{t('nav.admin')}</span>
              </Link>
            ) : (
              <Link to="/login" className="px-3.5 py-1.5 bg-white text-orange-600 rounded-md hover:bg-slate-50 transition-all shadow-sm font-black uppercase tracking-wider text-[11px] border-b-2 border-slate-200 hover:-translate-y-0.5 active:translate-y-0 active:border-b-0 whitespace-nowrap">
                {t('nav.login')}
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="lg:hidden flex items-center space-x-2">
            <LanguageSwitcher light={true} />
            <button
              onClick={() => setIsOpen(!isOpen)}
              aria-label={isOpen ? "Close menu" : "Open menu"}
              className="p-1.5 rounded-md text-white bg-white/20 hover:bg-white/30 transition-colors"
            >
              {isOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Navigation Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="lg:hidden absolute top-full left-0 right-0 mt-2 mx-4 sm:mx-8 bg-white rounded-xl shadow-2xl border-b-4 border-orange-500 overflow-hidden z-40 pointer-events-auto"
          >
            <div className="px-4 py-4 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className="px-4 py-3 text-sm font-bold text-slate-700 hover:bg-orange-50 hover:text-orange-600 rounded-lg flex items-center space-x-3 uppercase tracking-widest transition-colors"
                  onClick={() => setIsOpen(false)}
                >
                  <link.icon size={18} className="text-orange-500" />
                  <span>{link.name}</span>
                </Link>
              ))}
              <div className="pt-4 mt-2 border-t border-slate-100 space-y-2">
                {role === 'admin' && (
                  <Link
                    to="/admin"
                    className="block w-full text-center px-6 py-3 bg-slate-900 text-white rounded-lg font-black uppercase tracking-widest text-xs"
                    onClick={() => setIsOpen(false)}
                  >
                    Control Center
                  </Link>
                )}
                {user ? (
                  <Link
                    to="/profile"
                    className="block w-full text-center px-6 py-3 bg-orange-500 text-white rounded-lg font-black uppercase tracking-widest text-xs shadow-md"
                    onClick={() => setIsOpen(false)}
                  >
                    {t('nav.admin')}
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    className="block w-full text-center px-6 py-3 bg-slate-900 text-white rounded-lg font-black uppercase tracking-widest text-xs shadow-md"
                    onClick={() => setIsOpen(false)}
                  >
                    {t('nav.login')}
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
