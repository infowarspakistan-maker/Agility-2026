import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  Calendar,
  Clock,
  Plane,
  Building2,
  Bus,
  ArrowRight,
  Home as HomeIcon,
  Compass,
  Bot,
  Ticket
} from 'lucide-react';
import { optimizeImageUrl } from '@/src/lib/utils';
import { buildPackageImageAlt } from '@/src/lib/storageSeo';
import { TravelPackage } from '@/src/types';
import { NeumorphicCornerContours } from '@/src/components/ui/NeumorphicDecor';

interface MobilePackagesViewProps {
  packages?: TravelPackage[];
  searchTerm?: string;
  onSearchChange?: (val: string) => void;
  categoryTitle?: string;
  categorySubtitle?: string;
}

export default function MobilePackagesView({
  packages = [],
  searchTerm = '',
  onSearchChange,
  categoryTitle = 'Umrah Packages & Visa Services',
  categorySubtitle = 'Discover premium, reliable spiritual journeys curated for your peace of mind.'
}: MobilePackagesViewProps) {
  const navigate = useNavigate();
  const [internalSearch, setInternalSearch] = useState(searchTerm);
  const [selectedDuration, setSelectedDuration] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInternalSearch(e.target.value);
    if (onSearchChange) onSearchChange(e.target.value);
  };

  const filtered = packages.filter(pkg => {
    const term = internalSearch.toLowerCase();
    const matchesSearch = !term ||
      pkg.title.toLowerCase().includes(term) ||
      (pkg.description?.toLowerCase().includes(term) ?? false) ||
      (pkg.locations?.toLowerCase().includes(term) ?? false);

    let matchesDuration = true;
    if (selectedDuration) {
      const days = parseInt(pkg.duration.match(/(\d+)/)?.[1] || '0');
      if (selectedDuration === '15') matchesDuration = days <= 15;
      else if (selectedDuration === '21') matchesDuration = days > 15 && days <= 21;
      else if (selectedDuration === '28') matchesDuration = days > 21;
    }

    return matchesSearch && matchesDuration;
  });

  return (
    <div className="bg-[#E6ECF2] text-[#111827] font-sans min-h-screen pt-14 pb-28 relative overflow-x-hidden">
      <NeumorphicCornerContours />

      {/* TopAppBar */}
      <header className="fixed top-0 left-0 right-0 z-50 flex justify-between items-center px-5 h-14 bg-[#0F172A]/95 backdrop-blur-xl border-b border-white/10 shadow-md text-white">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#1B2438] border border-white/10 flex items-center justify-center shadow-inner">
            <span className="material-symbols-outlined text-[#F97316] text-lg font-bold">mosque</span>
          </div>
          <h1 className="font-bold text-lg text-white font-['Plus_Jakarta_Sans'] tracking-tight">Agility Travels</h1>
        </div>
        <button
          onClick={() => {
            const el = document.getElementById('mobile-search-input');
            if (el) el.focus();
          }}
          className="w-11 h-11 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white cursor-pointer"
          aria-label="Focus search"
        >
          <Search className="w-5 h-5" />
        </button>
      </header>

      {/* Main Content Canvas */}
      <main className="px-5 py-6 relative z-10">
        {/* Dynamic Header */}
        <section className="mb-6 pt-1">
          <h2 className="font-extrabold text-2xl text-[#111827] mb-2 font-['Plus_Jakarta_Sans']">
            {categoryTitle}
          </h2>
          <p className="text-sm text-[#475569] font-medium">
            {categorySubtitle}
          </p>
        </section>

        {/* Search & Filter Bar */}
        <section className="mb-6">
          <div className="neu-surface rounded-[28px] p-3 flex flex-col gap-2.5">
            <div className="flex-1 relative flex items-center px-4 neu-inset rounded-2xl h-12">
              <Search className="w-4 h-4 text-[#475569] mr-2.5 shrink-0" />
              <input
                id="mobile-search-input"
                className="w-full bg-transparent border-none focus:ring-0 text-sm text-[#111827] placeholder:text-[#64748B] p-0 h-full font-medium outline-none"
                placeholder="Search destinations or packages..."
                type="text"
                value={internalSearch}
                onChange={handleSearch}
              />
            </div>
            <div className="flex gap-2.5">
              <div className="relative flex items-center px-3.5 neu-inset-sm rounded-2xl h-11 flex-1">
                <Calendar className="w-4 h-4 text-[#475569] mr-2 shrink-0" />
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="w-full bg-transparent border-none focus:ring-0 text-xs text-[#111827] p-0 appearance-none h-full font-semibold outline-none"
                >
                  <option value="">Any Month</option>
                  <option value="ramadan">Ramadan</option>
                  <option value="shawal">Shawal</option>
                </select>
              </div>
              <div className="relative flex items-center px-3.5 neu-inset-sm rounded-2xl h-11 flex-1">
                <Clock className="w-4 h-4 text-[#475569] mr-2 shrink-0" />
                <select
                  value={selectedDuration}
                  onChange={(e) => setSelectedDuration(e.target.value)}
                  className="w-full bg-transparent border-none focus:ring-0 text-xs text-[#111827] p-0 appearance-none h-full font-semibold outline-none"
                >
                  <option value="">Duration</option>
                  <option value="15">15 Days</option>
                  <option value="21">21 Days</option>
                  <option value="28">28 Days</option>
                </select>
              </div>
            </div>
          </div>
        </section>

        {/* Product Grid */}
        <section className="flex flex-col gap-5">
          {filtered.length > 0 ? (
            filtered.map((pkg) => (
              <article
                key={pkg.id}
                className="neu-surface-lg rounded-[30px] p-1.5 flex flex-col"
              >
                <div className="rounded-[24px] overflow-hidden flex flex-col bg-[#0F172A]">
                  <div className="h-48 relative bg-slate-800">
                    <img
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                      alt={buildPackageImageAlt(pkg.title, pkg.type, pkg.locations, 0)}
                      src={optimizeImageUrl(pkg.images?.[0] || 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa', 600, 75)}
                    />
                    <div className="absolute top-3.5 left-3.5 bg-[#0F172A]/90 backdrop-blur-md border border-white/15 rounded-full px-3 py-1 flex items-center gap-1.5 shadow-sm">
                      <MapPin className="w-3.5 h-3.5 text-[#FB923C]" />
                      <span className="text-xs font-semibold text-white">{pkg.locations || 'Makkah & Madinah'}</span>
                    </div>
                  </div>
                  <div className="p-5 flex flex-col justify-between neu-dark-panel text-white border-0 shadow-none">
                    <div>
                      <div className="flex justify-between items-start mb-2 gap-2">
                        <h3 className="font-bold text-lg text-white font-['Plus_Jakarta_Sans'] leading-snug">{pkg.title}</h3>
                        <span className="bg-[#EA580C] text-white text-xs px-2.5 py-1 rounded-full font-bold shrink-0">{pkg.duration}</span>
                      </div>
                      <p className="text-xs text-slate-300 mb-4 line-clamp-2">{pkg.description}</p>
                      <div className="flex flex-wrap gap-2 mb-5">
                        <span className="neu-dark-card text-slate-200 rounded-full px-3 py-1 text-xs font-medium flex items-center gap-1">
                          <Plane className="w-3.5 h-3.5 text-[#FB923C]" /> Flights Included
                        </span>
                        <span className="neu-dark-card text-slate-200 rounded-full px-3 py-1 text-xs font-medium flex items-center gap-1">
                          <Building2 className="w-3.5 h-3.5 text-[#FB923C]" /> 5-Star Hotels
                        </span>
                        <span className="neu-dark-card text-slate-200 rounded-full px-3 py-1 text-xs font-medium flex items-center gap-1">
                          <Bus className="w-3.5 h-3.5 text-[#FB923C]" /> VIP Transport
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-auto border-t border-white/10 pt-4 gap-3">
                      <div>
                        <span className="text-xs text-slate-300 block">Starting from</span>
                        <span className="font-extrabold text-xl text-[#FB923C] font-['Plus_Jakarta_Sans'] tabular-nums">
                          {pkg.currency || 'PKR'} {pkg.price.toLocaleString()}
                        </span>
                      </div>
                      <button
                        onClick={() => navigate(`/package/${pkg.id}`)}
                        className="neu-orange-btn text-white rounded-2xl px-4 py-3 text-xs font-bold flex items-center gap-2 min-h-[44px] group cursor-pointer"
                      >
                        View Details & Book
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <div className="text-center py-14 px-6 neu-surface rounded-[28px]">
              <p className="text-[#475569] text-sm font-semibold">No packages match your search filters.</p>
              <button
                onClick={() => setInternalSearch('')}
                className="neu-orange-btn text-white text-xs font-bold uppercase tracking-wider px-6 py-3 rounded-2xl mt-4 min-h-[44px] cursor-pointer"
              >
                Clear Search
              </button>
            </div>
          )}
        </section>
      </main>

      {/* BottomNavBar */}
      <nav className="fixed bottom-4 left-4 right-4 z-50 flex justify-around items-center h-16 px-4 neu-dark-panel rounded-full">
        <Link to="/" className="flex flex-col items-center justify-center text-slate-300 hover:text-[#FB923C] transition-colors min-w-[44px] min-h-[44px]">
          <HomeIcon className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] font-semibold">Home</span>
        </Link>
        <Link to="/packages/all" className="flex flex-col items-center justify-center text-[#FB923C] min-w-[44px] min-h-[44px]">
          <Compass className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] font-bold">Explore</span>
        </Link>
        <Link to="/profile" className="flex flex-col items-center justify-center text-slate-300 hover:text-[#FB923C] transition-colors min-w-[44px] min-h-[44px]">
          <Bot className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] font-semibold">Assistant</span>
        </Link>
        <Link to="/profile" className="flex flex-col items-center justify-center text-slate-300 hover:text-[#FB923C] transition-colors min-w-[44px] min-h-[44px]">
          <Ticket className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] font-semibold">Portal</span>
        </Link>
      </nav>
    </div>
  );
}
