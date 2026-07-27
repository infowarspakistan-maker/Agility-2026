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
import { TravelPackage } from '@/src/types';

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
    <div className="bg-[#f7f9fb] text-[#191c1e] font-sans min-h-screen pt-14 pb-24">
      {/* TopAppBar */}
      <header className="fixed top-0 w-full z-50 flex justify-between items-center px-5 h-14 bg-[#131b2e]/90 backdrop-blur-xl shadow-sm text-white transition-opacity duration-200">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-white overflow-hidden flex items-center justify-center">
            <span className="material-symbols-outlined text-[#131b2e] text-lg font-bold">mosque</span>
          </div>
          <h1 className="font-bold text-lg text-white font-['Plus_Jakarta_Sans']">Agility Travels</h1>
        </div>
        <button 
          onClick={() => {
            const el = document.getElementById('mobile-search-input');
            if (el) el.focus();
          }}
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/20 transition-colors"
        >
          <Search className="w-5 h-5 text-white" />
        </button>
      </header>

      {/* Main Content Canvas */}
      <main className="px-5 py-6">
        {/* Dynamic Header */}
        <section className="mb-6 pt-2">
          <h2 className="font-extrabold text-2xl text-[#131b2e] mb-2 font-['Plus_Jakarta_Sans']">
            {categoryTitle}
          </h2>
          <p className="text-sm text-[#45464d] font-medium">
            {categorySubtitle}
          </p>
        </section>

        {/* Search & Filter Bar */}
        <section className="mb-6">
          <div className="bg-white/80 backdrop-blur-md border border-white/50 rounded-[32px] p-2 shadow-sm flex flex-col gap-2">
            <div className="flex-1 relative flex items-center px-4 bg-[#f7f9fb] rounded-[24px] h-12">
              <Search className="w-4 h-4 text-[#76777d] mr-2 shrink-0" />
              <input 
                id="mobile-search-input"
                className="w-full bg-transparent border-none focus:ring-0 text-sm text-[#191c1e] placeholder:text-[#76777d] p-0 h-full font-medium outline-none" 
                placeholder="Search destinations or packages..." 
                type="text"
                value={internalSearch}
                onChange={handleSearch}
              />
            </div>
            <div className="flex gap-2">
              <div className="relative flex items-center px-4 bg-[#f7f9fb] rounded-[24px] h-12 flex-1">
                <Calendar className="w-4 h-4 text-[#76777d] mr-2 shrink-0" />
                <select 
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="w-full bg-transparent border-none focus:ring-0 text-xs text-[#191c1e] p-0 appearance-none h-full font-medium outline-none"
                >
                  <option value="">Any Month</option>
                  <option value="ramadan">Ramadan</option>
                  <option value="shawal">Shawal</option>
                </select>
              </div>
              <div className="relative flex items-center px-4 bg-[#f7f9fb] rounded-[24px] h-12 flex-1">
                <Clock className="w-4 h-4 text-[#76777d] mr-2 shrink-0" />
                <select 
                  value={selectedDuration}
                  onChange={(e) => setSelectedDuration(e.target.value)}
                  className="w-full bg-transparent border-none focus:ring-0 text-xs text-[#191c1e] p-0 appearance-none h-full font-medium outline-none"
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
                className="bg-white rounded-[32px] overflow-hidden shadow-[0px_4px_20px_rgba(15,23,42,0.05)] border border-[#e0e3e5] flex flex-col transition-transform duration-300"
              >
                <div className="h-48 relative bg-slate-100">
                  <img 
                    className="w-full h-full object-cover" 
                    alt={pkg.title}
                    src={optimizeImageUrl(pkg.images?.[0] || 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa', 600, 75)} 
                  />
                  <div className="absolute top-4 left-4 bg-[#131b2e]/90 backdrop-blur-md rounded-full px-3 py-1 flex items-center gap-1 shadow-sm">
                    <MapPin className="w-3.5 h-3.5 text-[#ffdbca]" />
                    <span className="text-xs font-semibold text-white">{pkg.locations || 'Makkah & Madinah'}</span>
                  </div>
                </div>
                <div className="p-6 flex flex-col justify-between bg-[#131b2e] text-white">
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-lg text-white font-['Plus_Jakarta_Sans'] pr-2">{pkg.title}</h3>
                      <span className="bg-[#9d4300] text-white text-xs px-2.5 py-1 rounded-full font-semibold shrink-0">{pkg.duration}</span>
                    </div>
                    <p className="text-xs text-[#7c839b] mb-4 line-clamp-2">{pkg.description}</p>
                    <div className="flex flex-wrap gap-2 mb-6">
                      <span className="border border-[#c6c6cd]/40 text-[#bec6e0] rounded-full px-3 py-1 text-xs font-medium flex items-center gap-1">
                        <Plane className="w-3.5 h-3.5" /> Flights Included
                      </span>
                      <span className="border border-[#c6c6cd]/40 text-[#bec6e0] rounded-full px-3 py-1 text-xs font-medium flex items-center gap-1">
                        <Building2 className="w-3.5 h-3.5" /> 5-Star Hotels
                      </span>
                      <span className="border border-[#c6c6cd]/40 text-[#bec6e0] rounded-full px-3 py-1 text-xs font-medium flex items-center gap-1">
                        <Bus className="w-3.5 h-3.5" /> VIP Transport
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-auto border-t border-slate-700/50 pt-4">
                    <div>
                      <span className="text-xs text-[#bec6e0] block">Starting from</span>
                      <span className="font-extrabold text-xl text-[#ffb690] font-['Plus_Jakarta_Sans']">
                        {pkg.currency || 'PKR'} {pkg.price.toLocaleString()}
                      </span>
                    </div>
                    <button 
                      onClick={() => navigate(`/package/${pkg.id}`)}
                      className="bg-[#9d4300] text-white rounded-[16px] px-4 py-2.5 text-xs font-semibold flex items-center gap-2 hover:bg-[#fd761a] transition-colors shadow-sm group"
                    >
                      View Details & Book
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </button>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-slate-200">
              <p className="text-slate-500 text-sm font-semibold">No packages match your search filters.</p>
              <button 
                onClick={() => setInternalSearch('')}
                className="bg-[#131b2e] text-white text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-xl mt-4"
              >
                Clear Search
              </button>
            </div>
          )}
        </section>
      </main>

      {/* BottomNavBar */}
      <nav className="fixed bottom-4 left-4 right-4 z-50 flex justify-around items-center h-16 px-4 bg-[#131b2e] rounded-full shadow-xl">
        <Link to="/" className="flex flex-col items-center justify-center text-[#7c839b] hover:text-[#fd761a] w-16">
          <HomeIcon className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] font-semibold">Home</span>
        </Link>
        <Link to="/packages/all" className="flex flex-col items-center justify-center text-[#fd761a] scale-110 w-16 transition-all">
          <Compass className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] font-semibold">Explore</span>
        </Link>
        <Link to="/profile" className="flex flex-col items-center justify-center text-[#7c839b] hover:text-[#fd761a] w-16">
          <Bot className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] font-semibold">Assistant</span>
        </Link>
        <Link to="/profile" className="flex flex-col items-center justify-center text-[#7c839b] hover:text-[#fd761a] w-16">
          <Ticket className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] font-semibold">Portal</span>
        </Link>
      </nav>
    </div>
  );
}
