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
    <div className="sticky top-0 left-0 right-0 z-50 pointer-events-none pt-0 sm:pt-4 pb-4 w-full overflow-hidden">
      <nav 
        aria-label="Main Navigation"
        className={cn(
          "max-w-7xl mx-auto relative pointer-events-auto transition-all duration-300",
          isScrolled ? "sm:px-2 translate-y-0" : "sm:px-6 translate-y-0"
        )}
      >
        {/* Ribbon Shadow and Fold effects behind */}
        <div className="hidden sm:block absolute -left-2 top-4 bottom-[-8px] w-6 bg-orange-700/80 -z-10 shadow-lg" style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 50%)' }}></div>
        <div className="hidden sm:block absolute -right-2 top-4 bottom-[-8px] w-6 bg-orange-700/80 -z-10 shadow-lg" style={{ clipPath: 'polygon(0 0, 0 100%, 100% 50%)' }}></div>

        {/* Main Ribbon Body */}
        <div className={cn(
          "relative bg-gradient-to-r from-orange-500 via-orange-400 to-orange-500 shadow-[0_4px_20px_rgba(249,115,22,0.3)] border-b-4 border-orange-600 flex items-center justify-between transition-all duration-300 z-10",
          isScrolled ? "py-2 sm:rounded-md px-4 sm:px-6" : "py-3 sm:rounded-lg px-4 sm:px-8"
        )}>
          
          <Link to="/" className="flex items-center space-x-3 group relative z-20" aria-label="Agility Travels Home">
            {/* Overlapping Badge Logo */}
            <div className={cn(
              "absolute -top-3 left-0 bg-white shadow-xl border-b-4 border-slate-200 p-3 flex flex-col items-center justify-center transition-all duration-300 group-hover:translate-y-1 rounded-b-xl",
              isScrolled ? "h-14 w-12" : "h-20 w-16 -top-5"
            )}>
              <Plane className={cn("text-orange-500", isScrolled ? "w-6 h-6" : "w-8 h-8")} />
            </div>
            
            <div className={cn("flex flex-col", isScrolled ? "ml-16" : "ml-20")}>
              <span className="text-xl sm:text-2xl font-black tracking-tight text-white drop-shadow-md leading-none">
                Agility
              </span>
              <span className="text-[10px] font-bold text-orange-100 uppercase tracking-[0.2em] leading-none mt-1">
                Travels
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-1 lg:space-x-4">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                aria-label={link.name}
                className={cn(
                  "text-xs lg:text-sm font-bold transition-all px-3 py-2 rounded-md uppercase tracking-widest text-white drop-shadow-sm",
                  "hover:bg-white/20 hover:scale-105 active:scale-95"
                )}
              >
                {link.name}
              </Link>
            ))}
            
            <div className="h-6 w-px bg-white/30 mx-1" />
            
            <LanguageSwitcher light={true} />
            
            {role === 'admin' && (
              <Link to="/admin" className="p-2 text-white/80 hover:text-white hover:bg-white/20 rounded-md transition-colors">
                <Settings size={18} />
              </Link>
            )}
            
            {user ? (
              <Link to="/profile" className="flex items-center space-x-2 px-4 py-2 bg-white text-orange-600 rounded-md hover:bg-slate-50 transition-all shadow-md font-black uppercase tracking-widest text-xs border-b-2 border-slate-200 hover:-translate-y-0.5 active:translate-y-0 active:border-b-0">
                <User size={16} />
                <span>{t('nav.admin')}</span>
              </Link>
            ) : (
              <Link to="/login" className="px-5 py-2 bg-white text-orange-600 rounded-md hover:bg-slate-50 transition-all shadow-md font-black uppercase tracking-widest text-xs border-b-2 border-slate-200 hover:-translate-y-0.5 active:translate-y-0 active:border-b-0">
                {t('nav.login')}
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="lg:hidden flex items-center space-x-3">
            <LanguageSwitcher light={true} />
            <button
              onClick={() => setIsOpen(!isOpen)}
              aria-label={isOpen ? "Close menu" : "Open menu"}
              className="p-2 rounded-md text-white bg-white/20 hover:bg-white/30 transition-colors"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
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
