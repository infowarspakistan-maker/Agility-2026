import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, Compass, Landmark, GraduationCap } from 'lucide-react';
import { cn } from '@/src/lib/utils';

const NAV_ITEMS = [
  { label: 'Home', icon: Home, path: '/' },
  { label: 'Dubai', icon: Compass, path: '/packages/visa?search=dubai' },
  { label: 'Umrah', icon: Landmark, path: '/packages/umrah' },
  { label: 'Study', icon: GraduationCap, path: '/packages/study-abroad' },
];

export default function MobileBottomNav() {
  const location = useLocation();

  const isItemActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    if (path.includes('?')) {
      const [basePath, searchStr] = path.split('?');
      const searchParam = searchStr.split('=')[1];
      return location.pathname === basePath && location.search.includes(searchParam);
    }
    // For other paths, match the path prefix (e.g. /packages/umrah or /packages/study-abroad)
    return location.pathname === path;
  };

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-[60] w-full">
      {/* bg-white/80 provides exactly 20% transparency (80% opacity) */}
      <nav className="bg-white/80 backdrop-blur-xl border-t border-slate-200/40 shadow-[0_-8px_30px_rgba(0,0,0,0.06)] rounded-t-[1.75rem] px-6 pt-3.5 pb-5 flex items-center justify-around">
        {NAV_ITEMS.map((item) => {
          const active = isItemActive(item.path);
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={cn(
                "flex flex-col items-center gap-1.5 px-4 py-1.5 rounded-2xl transition-all duration-300",
                active 
                  ? "bg-orange-500 text-white shadow-lg shadow-orange-500/20 scale-105" 
                  : "text-slate-400 hover:text-slate-600 active:scale-90"
              )}
            >
              <item.icon size={18} className={cn("transition-transform", "group-active:scale-90")} />
              <span className="text-[9px] font-black uppercase tracking-[0.08em] leading-none">
                {item.label}
              </span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
