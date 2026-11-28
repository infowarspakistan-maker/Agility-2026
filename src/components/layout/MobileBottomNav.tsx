import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, Landmark, Plane, ShieldCheck } from 'lucide-react';
import { cn } from '@/src/lib/utils';

const NAV_ITEMS = [
  { label: 'Home', icon: Home, path: '/' },
  { label: 'Umrah', icon: Landmark, path: '/packages/umrah' },
  { label: 'Dubai Visa', icon: Plane, path: '/packages/visa?search=dubai' },
  { label: 'Saudi Visa', icon: ShieldCheck, path: '/packages/visa?search=saudi' },
];

export default function MobileBottomNav() {
  const location = useLocation();

  const isItemActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    if (path.includes('?')) {
      const [basePath, searchStr] = path.split('?');
      return (
        location.pathname === basePath &&
        location.search.toLowerCase().includes(searchStr.toLowerCase())
      );
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="lg:hidden fixed bottom-3 left-3 right-3 z-[60]">
      <nav
        aria-label="Mobile Quick Menu"
        className="neu-surface-lg rounded-full px-2 py-1.5 grid grid-cols-4 gap-1 items-center"
      >
        {NAV_ITEMS.map((item) => {
          const active = isItemActive(item.path);
          return (
            <NavLink
              key={item.path}
              to={item.path}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-full transition-all duration-200 min-h-[44px]',
                active
                  ? 'neu-orange-btn text-white'
                  : 'text-[#1E293B] hover:text-[#F97316]'
              )}
            >
              <item.icon size={17} className="shrink-0" />
              <span className="text-[10px] font-extrabold leading-none whitespace-nowrap">
                {item.label}
              </span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
