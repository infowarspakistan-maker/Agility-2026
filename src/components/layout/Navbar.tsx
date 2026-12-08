import { Link, useLocation } from 'react-router-dom';
import {
  Compass,
  ShieldCheck,
  User,
  Menu,
  X,
  Landmark,
  Briefcase,
  Settings,
  GraduationCap,
  Plane,
  FileText,
  Home,
  SearchCheck,
  BookOpen,
  Newspaper,
  Wallet,
  Map,
  Phone,
  HelpCircle,
  Bot,
  ArrowRight,
  Globe,
} from 'lucide-react';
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

  // Close drawer cleanly whenever route or query changes
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname, location.search]);

  // Lock body scroll and listen for Escape key when slide-in drawer is open
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const navLinks = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'Umrah', href: '/packages/umrah', icon: Landmark },
    { name: 'Ritual Guide', href: '/rituals', icon: BookOpen },
    { name: 'EXPO', href: '/packages/expo', icon: Briefcase },
    { name: 'Study Abroad', href: '/packages/study-abroad', icon: GraduationCap },
    { name: 'Visa Services', href: '/packages/visa', icon: ShieldCheck },
  ];

  const drawerCoreLinks = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'Umrah Packages', href: '/packages/umrah', icon: Landmark },
    { name: 'Dubai Visit Visa', href: '/packages/visa?search=dubai', icon: Plane },
    { name: 'Saudi Arab Visa', href: '/packages/visa?search=saudi', icon: ShieldCheck },
    { name: 'Haj 2026', href: '/packages/haj', icon: Landmark },
    { name: 'All Visas & Packages', href: '/packages/all', icon: Globe },
  ];

  const drawerMoreLinks = [
    { name: '2026 Umrah Prices (PKR)', href: '/umrah-packages-prices', icon: Landmark },
    { name: '1-Year Umrah Golden Visa', href: '/umrah-golden-visa', icon: ShieldCheck },
    { name: 'Umrah Without Ticket (Land-Only)', href: '/umrah-without-ticket', icon: Plane },
    { name: '2026 Dhu al-Hijjah Rules', href: '/umrah-suspension-2026', icon: FileText },
    { name: 'Nusuk App Requirements 2026', href: '/nusuk-umrah-2026', icon: BookOpen },
    { name: 'Ritual Guide', href: '/rituals', icon: BookOpen },
    { name: 'Corporate EXPO', href: '/packages/expo', icon: Briefcase },
    { name: 'Study Abroad', href: '/packages/study-abroad', icon: GraduationCap },
    { name: 'Northern Pakistan', href: '/packages/domestic-group', icon: Map },
    { name: 'Travel Guides & Blog', href: '/blog', icon: FileText },
    { name: 'Travel News', href: '/news', icon: Newspaper },
    { name: 'Document Wallet', href: '/wallet', icon: Wallet },
    { name: 'AI Travel Assistant', href: '/assistant', icon: Bot },
    { name: 'FAQs & Requirements', href: '/faq', icon: HelpCircle },
    { name: 'Contact Lahore Office', href: '/contact', icon: Phone },
  ];

  const isLinkActive = (href: string) => {
    if (href === '/') return location.pathname === '/';
    if (href.includes('?')) {
      const [basePath, query] = href.split('?');
      return (
        location.pathname === basePath &&
        location.search.toLowerCase().includes(query.toLowerCase())
      );
    }
    return location.pathname.startsWith(href);
  };

  return (
    <>
      <div className="sticky top-0 left-0 right-0 z-50 pointer-events-none pt-3 pb-2 w-full">
        <nav
          aria-label="Main Navigation"
          className="max-w-7xl mx-auto relative pointer-events-auto px-3 sm:px-6 lg:px-8"
        >
          {/* Floating Soft Neumorphic Pill Header */}
          <div
            className={cn(
              'relative flex items-center justify-between gap-2 sm:gap-4 lg:gap-8 rounded-full transition-all duration-300 px-3 sm:px-6',
              isScrolled
                ? 'py-2 bg-[#E8EEF4]/95 backdrop-blur-md neu-surface'
                : 'py-2 bg-[#E8EEF4]/92 backdrop-blur-md neu-surface'
            )}
          >
            {/* Zone 1: Brand Wordmark + Compass Medallion */}
            <Link
              to="/"
              className="flex items-center gap-2 sm:gap-3 group min-w-0 shrink"
              aria-label="Agility Travels Home"
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full neu-surface-sm flex items-center justify-center text-[#111827] group-hover:text-[#F97316] transition-colors shrink-0">
                <Compass className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2]" />
              </div>
              <span className="text-base sm:text-xl font-bold tracking-tight text-[#111827] whitespace-nowrap truncate">
                Agility Travels
              </span>
            </Link>

            {/* Zone 2: Desktop Single-Line Navigation Links */}
            <div className="hidden lg:flex items-center gap-1 xl:gap-2">
              {navLinks.map((link) => {
                const active = isLinkActive(link.href);
                return (
                  <Link
                    key={link.href}
                    to={link.href}
                    aria-label={link.name}
                    className={cn(
                      'px-3.5 py-2 rounded-full text-xs font-bold tracking-wide transition-all whitespace-nowrap shrink-0',
                      active
                        ? 'neu-inset-sm text-[#F97316]'
                        : 'text-[#1E293B] hover:text-[#F97316] hover:bg-white/40'
                    )}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </div>

            {/* Zone 3: Desktop Language + Primary Action */}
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

            {/* Mobile Primary CTA (Apply Visa) + Hamburger Slide-In Toggle */}
            <div className="lg:hidden flex items-center gap-2 shrink-0">
              <Link
                to="/visa-application"
                className="neu-orange-btn text-white text-[11px] font-extrabold uppercase tracking-wider px-3.5 py-2 rounded-full whitespace-nowrap shrink-0 min-h-[40px] flex items-center gap-1.5"
              >
                <FileText size={13} className="shrink-0" />
                <span>Apply Visa</span>
              </Link>
              <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={isOpen}
                className="w-11 h-11 rounded-full neu-btn flex items-center justify-center text-[#111827] cursor-pointer shrink-0"
              >
                {isOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          </div>
        </nav>
      </div>

      {/* Smooth Right Slide-In Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <div className="lg:hidden fixed inset-0 z-[80] flex justify-end">
            {/* Backdrop Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-[#0F172A]/45 backdrop-blur-sm"
              aria-hidden="true"
            />

            {/* Right Slide-In Panel */}
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Mobile Navigation Menu"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 36 }}
              className="relative z-[85] w-[min(86vw,340px)] h-full bg-[#E6ECF2] border-l border-white/80 shadow-[-16px_0_40px_rgba(15,23,42,0.22)] flex flex-col"
            >
              {/* Drawer Header */}
              <div className="px-5 py-4 border-b border-white/70 flex items-center justify-between shrink-0 bg-[#E8EEF4]">
                <Link
                  to="/"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2.5 min-w-0"
                >
                  <div className="w-9 h-9 rounded-full neu-surface-sm flex items-center justify-center text-[#F97316] shrink-0">
                    <Compass className="w-5 h-5" />
                  </div>
                  <span className="text-base font-extrabold tracking-tight text-[#111827] truncate">
                    Agility Travels
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close navigation menu"
                  className="w-11 h-11 rounded-full neu-btn flex items-center justify-center text-[#111827] cursor-pointer shrink-0"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Scrollable Navigation Body */}
              <div className="flex-1 overflow-y-auto px-4 py-5 space-y-6">
                {/* Priority Visa Desk Action Card */}
                <div className="neu-dark-panel rounded-3xl p-4 text-white space-y-2.5">
                  <p className="text-[10px] font-extrabold uppercase tracking-widest text-[#FB923C]">
                    Umrah &amp; UAE Visa Desk
                  </p>
                  <Link
                    to="/visa-application"
                    onClick={() => setIsOpen(false)}
                    className="w-full py-3 px-4 rounded-2xl neu-orange-btn text-white text-xs font-extrabold uppercase tracking-wider flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2">
                      <FileText size={15} />
                      <span>Apply Online Visa</span>
                    </span>
                    <ArrowRight size={14} />
                  </Link>
                  <Link
                    to="/visa-status"
                    onClick={() => setIsOpen(false)}
                    className="w-full py-2.5 px-4 rounded-2xl neu-dark-card text-slate-200 hover:text-white text-xs font-bold flex items-center justify-between transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <SearchCheck size={15} className="text-[#FB923C]" />
                      <span>Track Visa Status</span>
                    </span>
                    <ArrowRight size={13} />
                  </Link>
                </div>

                {/* Core Destinations */}
                <div className="space-y-2">
                  <p className="px-2 text-[10px] font-extrabold uppercase tracking-widest text-slate-500">
                    Core Services
                  </p>
                  <div className="space-y-1.5">
                    {drawerCoreLinks.map((link) => {
                      const active = isLinkActive(link.href);
                      return (
                        <Link
                          key={link.href}
                          to={link.href}
                          onClick={() => setIsOpen(false)}
                          className={cn(
                            'px-4 py-3 rounded-2xl text-xs font-bold flex items-center justify-between transition-all min-h-[44px]',
                            active
                              ? 'neu-inset-sm text-[#EA580C]'
                              : 'neu-surface-sm text-[#1E293B] hover:text-[#EA580C]'
                          )}
                        >
                          <span className="flex items-center gap-3 min-w-0">
                            <link.icon size={16} className="text-[#F97316] shrink-0" />
                            <span className="truncate">{link.name}</span>
                          </span>
                          <ArrowRight size={13} className="text-slate-400 shrink-0" />
                        </Link>
                      );
                    })}
                  </div>
                </div>

                {/* Additional Site Links */}
                <div className="space-y-2">
                  <p className="px-2 text-[10px] font-extrabold uppercase tracking-widest text-slate-500">
                    Explore More
                  </p>
                  <div className="grid grid-cols-1 gap-1.5">
                    {drawerMoreLinks.map((link) => {
                      const active = isLinkActive(link.href);
                      return (
                        <Link
                          key={link.href}
                          to={link.href}
                          onClick={() => setIsOpen(false)}
                          className={cn(
                            'px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-3 transition-all min-h-[44px]',
                            active
                              ? 'neu-inset-sm text-[#EA580C]'
                              : 'text-[#1E293B] hover:bg-white/50'
                          )}
                        >
                          <link.icon size={15} className="text-[#1E293B] shrink-0" />
                          <span className="truncate">{link.name}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Drawer Footer: Language + Portal / Admin */}
              <div className="p-4 border-t border-white/70 bg-[#E2E9F1] space-y-2.5 shrink-0">
                <div className="flex items-center justify-between px-1">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
                    Language
                  </span>
                  <LanguageSwitcher />
                </div>

                {role === 'admin' && (
                  <Link
                    to="/admin"
                    onClick={() => setIsOpen(false)}
                    className="w-full px-4 py-3 neu-dark-panel text-white rounded-2xl font-bold uppercase tracking-wider text-xs flex items-center justify-center gap-2 min-h-[44px]"
                  >
                    <Settings size={14} />
                    <span>Control Center</span>
                  </Link>
                )}

                {user ? (
                  <Link
                    to="/profile"
                    onClick={() => setIsOpen(false)}
                    className="w-full px-4 py-3 neu-btn text-[#111827] rounded-2xl font-extrabold uppercase tracking-wider text-xs flex items-center justify-center gap-2 min-h-[44px]"
                  >
                    <User size={14} className="text-[#F97316]" />
                    <span>{t('nav.admin')}</span>
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setIsOpen(false)}
                    className="w-full px-4 py-3 neu-orange-btn text-white rounded-2xl font-extrabold uppercase tracking-wider text-xs flex items-center justify-center gap-2 min-h-[44px]"
                  >
                    <User size={14} />
                    <span>{t('nav.login')}</span>
                  </Link>
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
