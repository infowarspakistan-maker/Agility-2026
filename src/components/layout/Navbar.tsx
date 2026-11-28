import { Link, useLocation } from 'react-router-dom';
import { Compass, ShieldCheck, User, Menu, X, Landmark, Briefcase, Settings, GraduationCap, Plane } from 'lucide-react';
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
    { name: 'Visa Services', href: '/packages/visa', icon: ShieldCheck },
  ];

  const isLinkActive = (href: string) => {
    if (href === '/') return location.pathname === '/';
    return location.pathname.startsWith(href);
  };

  return (
    <div className="sticky top-0 left-0 right-0 z-50 pointer-events-none pt-3 pb-2 w-full">
      <nav
        aria-label="Main Navigation"
        className="max-w-7xl mx-auto relative pointer-events-auto px-3 sm:px-6 lg:px-8"
      >
        {/* Floating Soft Neumorphic Pill Header */}
        <div
          className={cn(
            "relative flex items-center justify-between gap-4 lg:gap-8 rounded-full transition-all duration-300 px-4 sm:px-6",
            isScrolled
              ? "py-2 bg-[#E8EEF4]/95 backdrop-blur-md neu-surface"
              : "py-2.5 bg-[#E8EEF4]/92 backdrop-blur-md neu-surface"
          )}
        >
          {/* Zone 1: Brand Wordmark + Compass Medallion */}
          <Link to="/" className="flex items-center gap-3 group shrink-0 whitespace-nowrap" aria-label="Agility Travels Home">
            <div className="w-10 h-10 rounded-full neu-surface-sm flex items-center justify-center text-[#111827] group-hover:text-[#F97316] transition-colors">
              <Compass className="w-6 h-6 stroke-[2]" />
            </div>
            <span className="text-lg sm:text-xl font-bold tracking-tight text-[#111827] whitespace-nowrap">
              Agility Travels
            </span>
          </Link>

          {/* Zone 2: Single-Line Navigation Links */}
          <div className="hidden lg:flex items-center gap-1 xl:gap-2">
            {navLinks.map((link) => {
              const active = isLinkActive(link.href);
              return (
                <Link
                  key={link.href}
                  to={link.href}
                  aria-label={link.name}
                  className={cn(
                    "px-3.5 py-2 rounded-full text-xs font-bold tracking-wide transition-all whitespace-nowrap shrink-0",
                    active
                      ? "neu-inset-sm text-[#F97316]"
                      : "text-[#1E293B] hover:text-[#F97316] hover:bg-white/40"
                  )}
                >
                  {link.name}
                </Link>
              );
            })}
          </div>

          {/* Zone 3: Language + Primary Action */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <LanguageSwitcher />

            {role === 'admin' && (
              <Link
                to="/admin"
                className="w-9 h-9 rounded-full neu-btn flex items-center justify-center text-[#1E293B] hover:text-[#F97316]"
                title="Admin Control"
                aria-label="Admin Control"
              >
                <Settings size={16} />
              </Link>
            )}

            {user ? (
              <Link
                to="/profile"
                className="flex items-center gap-2 px-5 py-2.5 rounded-full neu-btn text-xs font-bold text-[#111827] hover:text-[#F97316] whitespace-nowrap shrink-0"
              >
                <User size={14} className="text-[#F97316]" />
                <span>{t('nav.admin')}</span>
              </Link>
            ) : (
              <Link
                to="/login"
                className="px-6 py-2.5 rounded-full neu-orange-btn text-white text-xs font-bold uppercase tracking-wider whitespace-nowrap shrink-0"
              >
                {t('nav.login')}
              </Link>
            )}
          </div>

          {/* Mobile Menu Controls */}
          <div className="lg:hidden flex items-center gap-2 shrink-0">
            <LanguageSwitcher />
            <button
              onClick={() => setIsOpen(!isOpen)}
              aria-label={isOpen ? "Close menu" : "Open menu"}
              className="w-10 h-10 rounded-full neu-btn flex items-center justify-center text-[#111827] cursor-pointer"
            >
              {isOpen ? <X size={18} /> : <Menu size={18} />}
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
            className="lg:hidden absolute top-full left-0 right-0 mt-2 mx-4 sm:mx-8 neu-surface-lg rounded-3xl overflow-hidden z-40 pointer-events-auto"
          >
            <div className="p-4 space-y-1.5">
              {navLinks.map((link) => {
                const active = isLinkActive(link.href);
                return (
                  <Link
                    key={link.href}
                    to={link.href}
                    className={cn(
                      "px-4 py-3 text-xs font-bold rounded-2xl flex items-center gap-3 uppercase tracking-wider transition-all",
                      active
                        ? "neu-inset-sm text-[#F97316]"
                        : "text-[#1E293B] hover:bg-white/40"
                    )}
                    onClick={() => setIsOpen(false)}
                  >
                    <link.icon size={16} className="text-[#F97316]" />
                    <span>{link.name}</span>
                  </Link>
                );
              })}
              <div className="pt-3 mt-2 border-t border-white/60 space-y-2">
                {role === 'admin' && (
                  <Link
                    to="/admin"
                    className="block w-full text-center px-6 py-3 neu-dark-panel text-white rounded-2xl font-bold uppercase tracking-wider text-xs"
                    onClick={() => setIsOpen(false)}
                  >
                    Control Center
                  </Link>
                )}
                {user ? (
                  <Link
                    to="/profile"
                    className="block w-full text-center px-6 py-3 neu-orange-btn text-white rounded-2xl font-bold uppercase tracking-wider text-xs"
                    onClick={() => setIsOpen(false)}
                  >
                    {t('nav.admin')}
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    className="block w-full text-center px-6 py-3 neu-orange-btn text-white rounded-2xl font-bold uppercase tracking-wider text-xs"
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
