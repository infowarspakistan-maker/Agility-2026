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
    return location.pathname === path;
  };

  return (
    <div className="lg:hidden fixed bottom-3 left-4 right-4 z-[60]">
      <nav className="neu-surface-lg rounded-full px-4 py-2 flex items-center justify-around">
        {NAV_ITEMS.map((item) => {
          const active = isItemActive(item.path);
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={cn(
                "flex flex-col items-center gap-1 px-4 py-1.5 rounded-full transition-all duration-200",
                active
                  ? "neu-orange-btn text-white"
                  : "text-[#1E293B] hover:text-[#F97316]"
              )}
            >
              <item.icon size={17} />
              <span className="text-[10px] font-bold leading-none">
                {item.label}
              </span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
