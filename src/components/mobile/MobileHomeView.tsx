import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Bolt,
  Verified,
  Award,
  Headphones,
  Plane,
  Home as HomeIcon,
  Compass,
  Bot,
  Ticket
} from 'lucide-react';
import { optimizeImageUrl } from '@/src/lib/utils';
import { buildPackageImageAlt } from '@/src/lib/storageSeo';
import { TravelPackage } from '@/src/types';
import { NeumorphicCornerContours } from '@/src/components/ui/NeumorphicDecor';

interface MobileHomeViewProps {
  featuredPackages?: TravelPackage[];
}

export default function MobileHomeView({ featuredPackages = [] }: MobileHomeViewProps) {
  const navigate = useNavigate();

  return (
    <div className="bg-[#E6ECF2] text-[#111827] font-sans min-h-screen pb-28 relative overflow-x-hidden">
      <NeumorphicCornerContours />

      {/* TopAppBar */}
      <header className="fixed top-0 left-0 right-0 z-50 flex justify-between items-center px-5 h-14 bg-[#0F172A]/95 backdrop-blur-xl border-b border-white/10 shadow-md text-white">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#1B2438] border border-white/10 flex items-center justify-center shadow-inner">
            <span className="material-symbols-outlined text-[#F97316] text-lg font-bold">flight_takeoff</span>
          </div>
          <h1 className="font-bold text-lg text-white font-['Plus_Jakarta_Sans'] tracking-tight">Agility Travels</h1>
        </div>
        <button
          onClick={() => navigate('/packages/all')}
          className="w-11 h-11 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white cursor-pointer"
          aria-label="Search"
        >
          <Search className="w-5 h-5" />
        </button>
      </header>

      {/* Main Canvas Content */}
      <main className="pt-18 px-5 flex flex-col gap-7 relative z-10">
        {/* Hero Banner */}
        <section className="flex flex-col gap-4 mt-2">
          <div className="neu-surface-lg p-1.5 rounded-[30px]">
            <div className="relative w-full h-[240px] rounded-[24px] overflow-hidden">
              <img
                alt="2026 All-Inclusive Umrah Packages & Dubai via Umrah Visa from Lahore, Islamabad, Karachi & Sargodha — Agility Travels"
                className="absolute inset-0 w-full h-full object-cover"
                src="https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=70&w=600&auto=format&fit=crop"
                fetchPriority="high"
                loading="eager"
                decoding="async"
                referrerPolicy="no-referrer"
                width="600"
                height="360"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-[#0F172A]/65 to-transparent" />
              <div className="absolute inset-0 p-5 flex flex-col justify-end text-white">
                <h2 className="font-extrabold text-xl mb-1.5 font-['Plus_Jakarta_Sans'] leading-tight">
                  Expert Umrah, Saudi & Dubai Visa Services in Lahore
                </h2>
                <p className="text-xs text-slate-200 font-medium">
                  Fast-track processing & 5-star lodging for your spiritual journey.
                </p>
              </div>
            </div>
          </div>

          {/* CTAs */}
          <div className="flex flex-row gap-3">
            <Link
              to="/packages/umrah"
              className="flex-1 neu-orange-btn text-white font-bold text-xs py-3.5 px-3 rounded-2xl text-center min-h-[44px] flex items-center justify-center"
            >
              Explore Umrah Packages
            </Link>
            <Link
              to="/packages/visa"
              className="flex-1 neu-btn text-[#111827] font-bold text-xs py-3.5 px-3 rounded-2xl text-center min-h-[44px] flex items-center justify-center"
            >
              Fast Visa Apply
            </Link>
          </div>
        </section>

        {/* Quick Service Category Chips */}
        <section className="-mx-5 px-5 overflow-x-auto no-scrollbar">
          <div className="flex gap-3 overflow-x-auto pb-3 pt-1 snap-x no-scrollbar">
            <Link
              to="/packages/umrah"
              className="snap-start shrink-0 px-4 py-2.5 rounded-full neu-dark-panel text-white font-semibold text-xs whitespace-nowrap min-h-[44px] flex items-center"
            >
              Umrah Visa
            </Link>
            <Link
              to="/packages/haj"
              className="snap-start shrink-0 px-4 py-2.5 rounded-full neu-btn text-[#1E293B] font-semibold text-xs whitespace-nowrap min-h-[44px] flex items-center"
            >
              Haj 2026
            </Link>
            <Link
              to="/packages/visa"
              className="snap-start shrink-0 px-4 py-2.5 rounded-full neu-btn text-[#1E293B] font-semibold text-xs whitespace-nowrap min-h-[44px] flex items-center"
            >
              Saudi & Dubai Visa
            </Link>
            <Link
              to="/packages/domestic-group"
              className="snap-start shrink-0 px-4 py-2.5 rounded-full neu-btn text-[#1E293B] font-semibold text-xs whitespace-nowrap min-h-[44px] flex items-center"
            >
              Northern Pakistan
            </Link>
            <Link
              to="/packages/study-abroad"
              className="snap-start shrink-0 px-4 py-2.5 rounded-full neu-btn text-[#1E293B] font-semibold text-xs whitespace-nowrap min-h-[44px] flex items-center"
            >
              Study in Finland
            </Link>
          </div>
        </section>

        {/* Featured Trending Cards */}
        <section className="flex flex-col gap-4">
          <div className="flex justify-between items-end">
            <h3 className="font-bold text-xl text-[#111827] font-['Plus_Jakarta_Sans']">Trending Packages</h3>
            <Link to="/packages/all" className="text-xs font-bold text-[#C2410C] hover:underline py-1">
              View All
            </Link>
          </div>
          <div className="flex flex-col gap-5">
            {featuredPackages.length > 0 ? (
              featuredPackages.map((pkg) => (
                <article
                  key={pkg.id}
                  className="neu-surface-lg rounded-[30px] overflow-hidden p-1.5 flex flex-col"
                >
                  <div className="rounded-[24px] overflow-hidden flex flex-col bg-[#0F172A]">
                    <div className="relative h-48 w-full bg-slate-800">
                      <img
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        alt={buildPackageImageAlt(pkg.title, pkg.type, pkg.locations, 0)}
                        className="w-full h-full object-cover"
                        src={optimizeImageUrl(pkg.images?.[0] || 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa', 600, 75)}
                      />
                      <div className="absolute top-3.5 left-3.5 bg-[#EA580C] text-white px-3 py-1 rounded-full font-bold text-xs flex items-center gap-1 shadow-md">
                        <Bolt className="w-3.5 h-3.5" />
                        24h Approval
                      </div>
                    </div>
                    <div className="p-5 flex flex-col gap-3 neu-dark-panel text-white border-0 shadow-none">
                      <div className="flex justify-between items-start gap-2">
                        <h4 className="font-bold text-base line-clamp-2 font-['Plus_Jakarta_Sans'] text-white">{pkg.title}</h4>
                        <span className="font-bold text-lg text-[#FB923C] whitespace-nowrap tabular-nums">
                          {pkg.price.toLocaleString()} <span className="text-[10px] align-top text-slate-300">{pkg.currency || 'PKR'}</span>
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 line-clamp-2">{pkg.description}</p>
                      <button
                        onClick={() => navigate(`/package/${pkg.id}`)}
                        className="mt-1 neu-orange-btn text-white font-bold text-xs py-3.5 rounded-2xl text-center w-full min-h-[44px] cursor-pointer"
                      >
                        Instant Booking
                      </button>
                    </div>
                  </div>
                </article>
              ))
            ) : (
              <article className="neu-surface-lg rounded-[30px] overflow-hidden p-1.5 flex flex-col">
                <div className="rounded-[24px] overflow-hidden flex flex-col bg-[#0F172A]">
                  <div className="relative h-48 w-full bg-slate-800">
                    <img
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      alt="Premium 14-Day 5-Star Umrah Package from Lahore, Islamabad, Karachi & Sargodha — Agility Travels"
                      className="w-full h-full object-cover"
                      src="https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=800"
                    />
                    <div className="absolute top-3.5 left-3.5 bg-[#EA580C] text-white px-3 py-1 rounded-full font-bold text-xs flex items-center gap-1 shadow-md">
                      <Bolt className="w-3.5 h-3.5" />
                      24h Approval
                    </div>
                  </div>
                  <div className="p-5 flex flex-col gap-3 neu-dark-panel text-white border-0 shadow-none">
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="font-bold text-base line-clamp-2 font-['Plus_Jakarta_Sans'] text-white">Premium 14-Day Umrah Experience</h4>
                      <span className="font-bold text-lg text-[#FB923C] whitespace-nowrap tabular-nums">
                        4,500 <span className="text-[10px] align-top text-slate-300">SAR</span>
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 line-clamp-2">
                      Includes 5-star lodging near Haram, fast-track visa processing, and dedicated ground transport.
                    </p>
                    <button
                      onClick={() => navigate('/packages/umrah')}
                      className="mt-1 neu-orange-btn text-white font-bold text-xs py-3.5 rounded-2xl text-center w-full min-h-[44px] cursor-pointer"
                    >
                      Instant Booking
                    </button>
                  </div>
                </div>
              </article>
            )}
          </div>
        </section>

        {/* Why Choose Agility Travels */}
        <section className="flex flex-col gap-4 mb-4">
          <h3 className="font-bold text-xl text-[#111827] text-center font-['Plus_Jakarta_Sans']">Why Choose Agility Travels</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="neu-surface p-4 rounded-[24px] flex flex-col items-center text-center gap-2.5">
              <div className="w-12 h-12 rounded-2xl neu-inset flex items-center justify-center text-[#0F172A]">
                <Verified className="w-6 h-6 text-[#EA580C]" />
              </div>
              <span className="font-semibold text-xs text-[#111827]">Reliable Processing</span>
            </div>
            <div className="neu-surface p-4 rounded-[24px] flex flex-col items-center text-center gap-2.5">
              <div className="w-12 h-12 rounded-2xl neu-inset flex items-center justify-center text-[#0F172A]">
                <Award className="w-6 h-6 text-[#EA580C]" />
              </div>
              <span className="font-semibold text-xs text-[#111827]">5-Star Lodging</span>
            </div>
            <div className="neu-surface p-4 rounded-[24px] flex flex-col items-center text-center gap-2.5">
              <div className="w-12 h-12 rounded-2xl neu-inset flex items-center justify-center text-[#0F172A]">
                <Headphones className="w-6 h-6 text-[#EA580C]" />
              </div>
              <span className="font-semibold text-xs text-[#111827]">24/7 Expert Support</span>
            </div>
            <div className="neu-surface p-4 rounded-[24px] flex flex-col items-center text-center gap-2.5">
              <div className="w-12 h-12 rounded-2xl neu-inset flex items-center justify-center text-[#0F172A]">
                <Plane className="w-6 h-6 text-[#EA580C]" />
              </div>
              <span className="font-semibold text-xs text-[#111827]">Seamless Movement</span>
            </div>
          </div>
        </section>
      </main>

      {/* BottomNavBar */}
      <nav className="fixed bottom-4 left-4 right-4 z-50 flex justify-around items-center h-16 px-4 neu-dark-panel rounded-full">
        <Link to="/" className="flex flex-col items-center justify-center text-[#FB923C] min-w-[44px] min-h-[44px]">
          <HomeIcon className="w-5 h-5" />
          <span className="text-[10px] mt-1 font-bold">Home</span>
        </Link>
        <Link to="/packages/all" className="flex flex-col items-center justify-center text-slate-300 hover:text-[#FB923C] transition-colors min-w-[44px] min-h-[44px]">
          <Compass className="w-5 h-5" />
          <span className="text-[10px] mt-1 font-semibold">Explore</span>
        </Link>
        <Link to="/profile" className="flex flex-col items-center justify-center text-slate-300 hover:text-[#FB923C] transition-colors min-w-[44px] min-h-[44px]">
          <Bot className="w-5 h-5" />
          <span className="text-[10px] mt-1 font-semibold">Assistant</span>
        </Link>
        <Link to="/profile" className="flex flex-col items-center justify-center text-slate-300 hover:text-[#FB923C] transition-colors min-w-[44px] min-h-[44px]">
          <Ticket className="w-5 h-5" />
          <span className="text-[10px] mt-1 font-semibold">Portal</span>
        </Link>
      </nav>
    </div>
  );
}
