import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Search, 
  Bolt, 
  Verified, 
  Award, 
  Headphones, 
  Plane, 
  MessageSquare, 
  Home as HomeIcon, 
  Compass, 
  Bot, 
  Ticket 
} from 'lucide-react';
import { optimizeImageUrl } from '@/src/lib/utils';
import { TravelPackage } from '@/src/types';

interface MobileHomeViewProps {
  featuredPackages?: TravelPackage[];
}

export default function MobileHomeView({ featuredPackages = [] }: MobileHomeViewProps) {
  const navigate = useNavigate();

  return (
    <div className="bg-[#f7f9fb] text-[#191c1e] font-sans min-h-screen pb-24">
      {/* TopAppBar */}
      <header className="fixed top-0 w-full z-50 flex justify-between items-center px-5 h-14 bg-[#131b2e]/95 backdrop-blur-xl shadow-sm text-white transition-opacity duration-200">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-slate-100 overflow-hidden flex items-center justify-center">
            <span className="material-symbols-outlined text-[#131b2e] text-lg font-bold">flight_takeoff</span>
          </div>
          <h1 className="font-bold text-lg text-white font-['Plus_Jakarta_Sans']">Agility Travels</h1>
        </div>
        <button 
          onClick={() => navigate('/packages/all')}
          className="hover:opacity-80 flex items-center justify-center p-2 rounded-full text-white"
          aria-label="Search"
        >
          <Search className="w-5 h-5" />
        </button>
      </header>

      {/* Main Canvas Content */}
      <main className="pt-16 px-5 flex flex-col gap-8">
        {/* Hero Banner */}
        <section className="flex flex-col gap-4 mt-2">
          <div className="relative w-full h-[240px] rounded-3xl overflow-hidden shadow-lg">
            <img alt="Hero Background" 
              className="absolute inset-0 w-full h-full object-cover" 
              src="https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=70&w=600&auto=format&fit=crop"
              fetchPriority="high"
              loading="eager"
              decoding="async"
              width="600"
              height="360"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#131b2e] via-[#131b2e]/60 to-transparent"></div>
            <div className="absolute inset-0 p-6 flex flex-col justify-end text-white">
              <h2 className="font-extrabold text-2xl mb-2 font-['Plus_Jakarta_Sans'] leading-tight">
                Expert Umrah, Saudi & Dubai Visa Services in Lahore
              </h2>
              <p className="text-xs text-[#bec6e0] font-medium">
                Fast-track processing & 5-star lodging for your spiritual journey.
              </p>
            </div>
          </div>

          {/* CTAs */}
          <div className="flex flex-row gap-3">
            <Link 
              to="/packages/umrah"
              className="flex-1 bg-[#fd761a] text-white font-semibold text-xs py-3 rounded-[16px] shadow-sm hover:opacity-90 transition-opacity text-center"
            >
              Explore Umrah Packages
            </Link>
            <Link 
              to="/packages/visa"
              className="flex-1 border-2 border-[#c6c6cd] text-[#191c1e] font-semibold text-xs py-3 rounded-[16px] hover:bg-[#eceef0] transition-colors text-center"
            >
              Fast Visa Apply
            </Link>
          </div>
        </section>

        {/* Quick Service Category Pills */}
        <section className="-mx-5 px-5 overflow-x-auto no-scrollbar">
          <div className="flex gap-3 overflow-x-auto pb-2 pt-1 snap-x no-scrollbar">
            <Link 
              to="/packages/umrah" 
              className="snap-start shrink-0 px-4 py-2 rounded-full bg-[#131b2e] text-white font-semibold text-xs transition-colors whitespace-nowrap"
            >
              Umrah Visa
            </Link>
            <Link 
              to="/packages/haj" 
              className="snap-start shrink-0 px-4 py-2 rounded-[12px] bg-[#e6e8ea] text-[#45464d] font-semibold text-xs border border-[#c6c6cd] hover:bg-[#e0e3e5] transition-colors whitespace-nowrap"
            >
              Haj 2026
            </Link>
            <Link 
              to="/packages/visa" 
              className="snap-start shrink-0 px-4 py-2 rounded-[12px] bg-[#e6e8ea] text-[#45464d] font-semibold text-xs border border-[#c6c6cd] hover:bg-[#e0e3e5] transition-colors whitespace-nowrap"
            >
              Saudi & Dubai Visa
            </Link>
            <Link 
              to="/packages/domestic-group" 
              className="snap-start shrink-0 px-4 py-2 rounded-[12px] bg-[#e6e8ea] text-[#45464d] font-semibold text-xs border border-[#c6c6cd] hover:bg-[#e0e3e5] transition-colors whitespace-nowrap"
            >
              Northern Pakistan
            </Link>
            <Link 
              to="/packages/study-abroad" 
              className="snap-start shrink-0 px-4 py-2 rounded-[12px] bg-[#e6e8ea] text-[#45464d] font-semibold text-xs border border-[#c6c6cd] hover:bg-[#e0e3e5] transition-colors whitespace-nowrap"
            >
              Study in Finland
            </Link>
          </div>
        </section>

        {/* Featured Trending Cards */}
        <section className="flex flex-col gap-4">
          <div className="flex justify-between items-end">
            <h3 className="font-bold text-xl text-[#191c1e] font-['Plus_Jakarta_Sans']">Trending Packages</h3>
            <Link to="/packages/all" className="text-xs font-semibold text-[#9d4300] hover:underline">View All</Link>
          </div>
          <div className="flex flex-col gap-5">
            {featuredPackages.length > 0 ? (
              featuredPackages.map((pkg) => (
                <article key={pkg.id} className="bg-white rounded-[32px] overflow-hidden border border-[#c6c6cd]/30 shadow-[0px_4px_20px_rgba(15,23,42,0.05)] flex flex-col">
                  <div className="relative h-48 w-full bg-slate-100">
                    <img loading="lazy" decoding="async" 
                      alt={pkg.title} 
                      className="w-full h-full object-cover" 
                      src={optimizeImageUrl(pkg.images?.[0] || 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa', 600, 75)}
                    />
                    <div className="absolute top-4 left-4 bg-[#fd761a] text-white px-3 py-1 rounded-full font-semibold text-xs flex items-center gap-1 shadow-md">
                      <Bolt className="w-3.5 h-3.5" />
                      24h Approval
                    </div>
                  </div>
                  <div className="p-5 flex flex-col gap-3 bg-[#131b2e] text-white">
                    <div className="flex justify-between items-start">
                      <h4 className="font-bold text-base line-clamp-2 pr-2 font-['Plus_Jakarta_Sans']">{pkg.title}</h4>
                      <span className="font-bold text-lg text-[#ffb690] whitespace-nowrap">
                        {pkg.price.toLocaleString()} <span className="text-[10px] align-top text-[#bec6e0]">{pkg.currency || 'PKR'}</span>
                      </span>
                    </div>
                    <p className="text-xs text-[#bec6e0] line-clamp-2">{pkg.description}</p>
                    <button 
                      onClick={() => navigate(`/package/${pkg.id}`)}
                      className="mt-2 bg-[#fd761a] text-white font-semibold text-xs py-3 rounded-[16px] shadow-sm hover:opacity-90 transition-opacity text-center w-full"
                    >
                      Instant Booking
                    </button>
                  </div>
                </article>
              ))
            ) : (
              <article className="bg-white rounded-[32px] overflow-hidden border border-[#c6c6cd]/30 shadow-[0px_4px_20px_rgba(15,23,42,0.05)] flex flex-col">
                <div className="relative h-48 w-full bg-slate-100">
                  <img loading="lazy" decoding="async" 
                    alt="Luxury Umrah Package" 
                    className="w-full h-full object-cover" 
                    src="https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=800"
                  />
                  <div className="absolute top-4 left-4 bg-[#fd761a] text-white px-3 py-1 rounded-full font-semibold text-xs flex items-center gap-1 shadow-md">
                    <Bolt className="w-3.5 h-3.5" />
                    24h Approval
                  </div>
                </div>
                <div className="p-5 flex flex-col gap-3 bg-[#131b2e] text-white">
                  <div className="flex justify-between items-start">
                    <h4 className="font-bold text-base line-clamp-2 pr-2 font-['Plus_Jakarta_Sans']">Premium 14-Day Umrah Experience</h4>
                    <span className="font-bold text-lg text-[#ffb690] whitespace-nowrap">4,500 <span className="text-[10px] align-top text-[#bec6e0]">SAR</span></span>
                  </div>
                  <p className="text-xs text-[#bec6e0] line-clamp-2">Includes 5-star lodging near Haram, fast-track visa processing, and dedicated ground transport.</p>
                  <button 
                    onClick={() => navigate('/packages/umrah')}
                    className="mt-2 bg-[#fd761a] text-white font-semibold text-xs py-3 rounded-[16px] shadow-sm hover:opacity-90 transition-opacity text-center w-full"
                  >
                    Instant Booking
                  </button>
                </div>
              </article>
            )}
          </div>
        </section>

        {/* Why Choose Agility Travels */}
        <section className="flex flex-col gap-4 mb-8">
          <h3 className="font-bold text-xl text-[#191c1e] text-center font-['Plus_Jakarta_Sans']">Why Choose Agility Travels</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-4 rounded-[24px] border border-[#c6c6cd]/30 shadow-[0px_4px_20px_rgba(15,23,42,0.05)] flex flex-col items-center text-center gap-2">
              <div className="w-12 h-12 rounded-full bg-[#e0e3e5] flex items-center justify-center text-[#131b2e]">
                <Verified className="w-6 h-6 text-[#131b2e]" />
              </div>
              <span className="font-semibold text-xs text-[#191c1e]">Reliable Processing</span>
            </div>
            <div className="bg-white p-4 rounded-[24px] border border-[#c6c6cd]/30 shadow-[0px_4px_20px_rgba(15,23,42,0.05)] flex flex-col items-center text-center gap-2">
              <div className="w-12 h-12 rounded-full bg-[#e0e3e5] flex items-center justify-center text-[#131b2e]">
                <Award className="w-6 h-6 text-[#131b2e]" />
              </div>
              <span className="font-semibold text-xs text-[#191c1e]">5-Star Lodging</span>
            </div>
            <div className="bg-white p-4 rounded-[24px] border border-[#c6c6cd]/30 shadow-[0px_4px_20px_rgba(15,23,42,0.05)] flex flex-col items-center text-center gap-2">
              <div className="w-12 h-12 rounded-full bg-[#e0e3e5] flex items-center justify-center text-[#131b2e]">
                <Headphones className="w-6 h-6 text-[#131b2e]" />
              </div>
              <span className="font-semibold text-xs text-[#191c1e]">24/7 Expert Support</span>
            </div>
            <div className="bg-white p-4 rounded-[24px] border border-[#c6c6cd]/30 shadow-[0px_4px_20px_rgba(15,23,42,0.05)] flex flex-col items-center text-center gap-2">
              <div className="w-12 h-12 rounded-full bg-[#e0e3e5] flex items-center justify-center text-[#131b2e]">
                <Plane className="w-6 h-6 text-[#131b2e]" />
              </div>
              <span className="font-semibold text-xs text-[#191c1e]">Seamless Movement</span>
            </div>
          </div>
        </section>
      </main>

      {/* BottomNavBar */}
      <nav className="fixed bottom-4 left-4 right-4 z-50 flex justify-around items-center h-16 px-4 bg-[#131b2e] rounded-full shadow-xl">
        <Link to="/" className="flex flex-col items-center justify-center text-[#fd761a] scale-110">
          <HomeIcon className="w-5 h-5" />
          <span className="text-[10px] mt-1 font-semibold">Home</span>
        </Link>
        <Link to="/packages/all" className="flex flex-col items-center justify-center text-[#7c839b] hover:text-[#fd761a] transition-all">
          <Compass className="w-5 h-5" />
          <span className="text-[10px] mt-1 font-semibold">Explore</span>
        </Link>
        <Link to="/profile" className="flex flex-col items-center justify-center text-[#7c839b] hover:text-[#fd761a] transition-all">
          <Bot className="w-5 h-5" />
          <span className="text-[10px] mt-1 font-semibold">Assistant</span>
        </Link>
        <Link to="/profile" className="flex flex-col items-center justify-center text-[#7c839b] hover:text-[#fd761a] transition-all">
          <Ticket className="w-5 h-5" />
          <span className="text-[10px] mt-1 font-semibold">Portal</span>
        </Link>
      </nav>
    </div>
  );
}
