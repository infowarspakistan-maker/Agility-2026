import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Search,
  Calendar,
  Users,
  Star,
  Plane,
  ChevronDown,
  ChevronUp,
  ScanLine,
  Upload,
  Lock,
  Home as HomeIcon,
  Compass,
  Bot,
  Ticket
} from 'lucide-react';
import { optimizeImageUrl } from '@/src/lib/utils';
import { buildPackageImageAlt } from '@/src/lib/storageSeo';
import { TravelPackage } from '@/src/types';
import { useToast } from '@/src/components/layout/ToastContext';
import { NeumorphicCornerContours } from '@/src/components/ui/NeumorphicDecor';

interface MobilePackageDetailsViewProps {
  pkg?: TravelPackage | null;
  onBookingSubmit?: (data: any) => void;
  bookingLoading?: boolean;
}

export default function MobilePackageDetailsView({
  pkg,
  onBookingSubmit,
  bookingLoading = false
}: MobilePackageDetailsViewProps) {
  const navigate = useNavigate();
  const toast = useToast();
  const [activeSlide, setActiveSlide] = useState(0);
  const [openDay, setOpenDay] = useState<string | null>('day1');

  // Form states
  const [fullName, setFullName] = useState('');
  const [passportNumber, setPassportNumber] = useState('');

  if (!pkg) {
    return (
      <div className="min-h-screen bg-[#E6ECF2] pt-28 text-center px-5">
        <div className="neu-surface p-8 rounded-[28px] max-w-sm mx-auto">
          <p className="text-[#475569] font-semibold mb-4">Package not found.</p>
          <button
            onClick={() => navigate('/packages/all')}
            className="neu-orange-btn px-6 py-3 text-white rounded-2xl text-xs font-bold min-h-[44px] cursor-pointer"
          >
            Back to Packages
          </button>
        </div>
      </div>
    );
  }

  const images = pkg.images && pkg.images.length > 0
    ? pkg.images
    : ['https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=800'];

  const toggleAccordion = (id: string) => {
    setOpenDay(openDay === id ? null : id);
  };

  const handleBookNow = () => {
    if (!fullName) {
      toast.error('Please enter your full name');
      return;
    }
    if (onBookingSubmit) {
      onBookingSubmit({ fullName, passportNumber });
    } else {
      toast.success('Booking request initiated successfully!');
    }
  };

  return (
    <div className="bg-[#E6ECF2] text-[#111827] font-sans min-h-screen pt-14 pb-28 relative overflow-x-hidden">
      <NeumorphicCornerContours />

      {/* Top Navigation */}
      <header className="fixed top-0 left-0 right-0 z-50 flex justify-between items-center px-4 h-14 bg-[#0F172A]/95 backdrop-blur-xl border-b border-white/10 shadow-md text-white">
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate(-1)}
            className="w-11 h-11 flex items-center justify-center rounded-full hover:bg-white/10 text-white cursor-pointer"
            aria-label="Go back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="font-bold text-lg text-white font-['Plus_Jakarta_Sans']">Agility Travels</div>
        </div>
        <button
          onClick={() => navigate('/packages/all')}
          className="w-11 h-11 flex items-center justify-center rounded-full hover:bg-white/10 text-white cursor-pointer"
          aria-label="Search packages"
        >
          <Search className="w-5 h-5" />
        </button>
      </header>

      {/* Main Content Area */}
      <main className="px-5 pt-4 relative z-10">
        {/* Image Gallery Carousel */}
        <section className="neu-surface-lg p-1.5 rounded-[30px]">
          <div className="relative rounded-[24px] overflow-hidden bg-slate-800 h-[340px]">
            <img
              alt={buildPackageImageAlt(pkg.title, pkg.type, pkg.locations, activeSlide)}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-all duration-500"
              src={optimizeImageUrl(images[activeSlide], 800, 80)}
            />

            {/* Carousel Dot Controls */}
            {images.length > 1 && (
              <div className="absolute inset-x-0 bottom-20 flex justify-center gap-2 z-10">
                {images.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveSlide(idx)}
                    aria-label={`Slide ${idx + 1}`}
                    className={`h-2.5 rounded-full transition-all cursor-pointer ${
                      activeSlide === idx ? 'w-6 bg-[#F97316]' : 'w-2.5 bg-white/60'
                    }`}
                  />
                ))}
              </div>
            )}

            {/* Overlay Title */}
            <div className="absolute bottom-0 left-0 right-0 p-5 bg-gradient-to-t from-[#0F172A] via-[#0F172A]/75 to-transparent">
              <span className="inline-block px-3 py-1 bg-[#EA580C] text-white font-bold text-xs rounded-full mb-2 shadow-sm">
                {pkg.category || 'Premium Package'}
              </span>
              <h1 className="font-extrabold text-xl text-white font-['Plus_Jakarta_Sans'] leading-snug">
                {pkg.title}
              </h1>
              <p className="text-xs text-slate-200 mt-1 font-medium">
                {pkg.locations || 'Mecca & Medina'} • {pkg.duration} • Premium Hotels
              </p>
            </div>
          </div>
        </section>

        {/* Bento Key Specs Grid */}
        <div className="grid grid-cols-2 gap-3.5 mt-6">
          <div className="neu-surface p-4 rounded-[22px] flex flex-col items-center justify-center text-center">
            <Calendar className="w-5 h-5 text-[#EA580C] mb-1.5" />
            <span className="text-[11px] font-semibold text-[#475569]">Duration</span>
            <span className="text-sm text-[#111827] font-bold">{pkg.duration}</span>
          </div>
          <div className="neu-surface p-4 rounded-[22px] flex flex-col items-center justify-center text-center">
            <Users className="w-5 h-5 text-[#EA580C] mb-1.5" />
            <span className="text-[11px] font-semibold text-[#475569]">Group Size</span>
            <span className="text-sm text-[#111827] font-bold">Max 20</span>
          </div>
          <div className="neu-surface p-4 rounded-[22px] flex flex-col items-center justify-center text-center">
            <Star className="w-5 h-5 text-[#EA580C] mb-1.5" />
            <span className="text-[11px] font-semibold text-[#475569]">Hotel Rating</span>
            <span className="text-sm text-[#111827] font-bold">5 Star</span>
          </div>
          <div className="neu-surface p-4 rounded-[22px] flex flex-col items-center justify-center text-center">
            <Plane className="w-5 h-5 text-[#EA580C] mb-1.5" />
            <span className="text-[11px] font-semibold text-[#475569]">Airline</span>
            <span className="text-sm text-[#111827] font-bold">Saudi Airlines</span>
          </div>
        </div>

        {/* Itinerary Accordion */}
        <section className="mt-8">
          <h2 className="font-bold text-xl text-[#111827] mb-4 font-['Plus_Jakarta_Sans']">Spiritual Itinerary</h2>
          <div className="space-y-3.5">
            {/* Day 1-3 */}
            <div className="neu-surface rounded-[22px] overflow-hidden">
              <button
                className="w-full px-5 py-4 flex justify-between items-center focus:outline-none min-h-[52px] cursor-pointer"
                onClick={() => toggleAccordion('day1')}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full neu-inset-sm flex items-center justify-center text-[#EA580C] text-xs font-bold">1-3</div>
                  <span className="text-sm text-[#111827] font-bold text-left">Arrival & Makkah Check-in</span>
                </div>
                {openDay === 'day1' ? <ChevronUp className="w-5 h-5 text-[#475569]" /> : <ChevronDown className="w-5 h-5 text-[#475569]" />}
              </button>
              {openDay === 'day1' && (
                <div className="px-5 pb-4 pt-2 border-t border-white/60 text-xs text-[#475569] leading-relaxed font-medium">
                  Arrival at Jeddah Airport via VIP fast-track. Transfer to Makkah via private luxury transport. Check-in to the 5-star hotel facing the Haram. Perform initial Umrah rituals under the guidance of our experienced scholar.
                </div>
              )}
            </div>

            {/* Day 4-7 */}
            <div className="neu-surface rounded-[22px] overflow-hidden">
              <button
                className="w-full px-5 py-4 flex justify-between items-center focus:outline-none min-h-[52px] cursor-pointer"
                onClick={() => toggleAccordion('day4')}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full neu-inset-sm flex items-center justify-center text-[#EA580C] text-xs font-bold">4-7</div>
                  <span className="text-sm text-[#111827] font-bold text-left">Makkah Ziyarat & Worship</span>
                </div>
                {openDay === 'day4' ? <ChevronUp className="w-5 h-5 text-[#475569]" /> : <ChevronDown className="w-5 h-5 text-[#475569]" />}
              </button>
              {openDay === 'day4' && (
                <div className="px-5 pb-4 pt-2 border-t border-white/60 text-xs text-[#475569] leading-relaxed font-medium">
                  Daily prayers at the Haram. Guided Ziyarat (historical sites) around Makkah including Jabal al-Nour and Mina. Dedicated time for personal worship and spiritual reflection.
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Booking Card */}
        <section className="mt-8 mb-6">
          <div className="neu-surface-lg rounded-[28px] p-6">
            <div className="flex justify-between items-end mb-6 gap-2">
              <div>
                <span className="text-xs text-[#475569] font-medium block mb-1">Starting from</span>
                <span className="font-extrabold text-2xl text-[#111827] font-['Plus_Jakarta_Sans'] tabular-nums">
                  {pkg.currency || 'PKR'} {pkg.price.toLocaleString()}
                </span>
                <span className="text-xs text-[#475569]"> /person</span>
              </div>
              <div className="neu-inset-sm px-3 py-1.5 rounded-xl text-[#EA580C] font-bold text-xs tabular-nums">
                {pkg.inventoryCount || 2} Spots Left
              </div>
            </div>

            {/* AI Passport Extraction Banner */}
            <div className="neu-dark-panel rounded-2xl p-4 mb-6 text-white">
              <div className="flex items-start gap-3">
                <ScanLine className="w-5 h-5 text-[#FB923C] mt-0.5 shrink-0" />
                <div className="flex-1">
                  <h3 className="text-xs font-bold text-white">AI Passport Auto-Extract</h3>
                  <p className="text-[11px] text-slate-300 mt-1 mb-3">Upload your passport photo to instantly fill passenger details.</p>
                  <label className="w-full py-2.5 neu-dark-card rounded-xl text-white text-xs font-bold hover:bg-white/10 transition-colors flex items-center justify-center gap-2 cursor-pointer min-h-[44px]">
                    <Upload className="w-3.5 h-3.5 text-[#FB923C]" /> Upload Image
                    <input type="file" accept="image/*" className="hidden" onChange={() => toast.info('Passport photo uploaded! AI scanning...')} />
                  </label>
                </div>
              </div>
            </div>

            <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); handleBookNow(); }}>
              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-1.5">Full Name</label>
                <input
                  className="w-full neu-inset rounded-xl px-4 py-3 text-xs text-[#111827] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#F97316]"
                  placeholder="As per passport"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#1E293B] mb-1.5">Passport Number</label>
                <input
                  className="w-full neu-inset rounded-xl px-4 py-3 text-xs text-[#111827] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#F97316]"
                  placeholder="AB1234567"
                  type="text"
                  value={passportNumber}
                  onChange={(e) => setPassportNumber(e.target.value)}
                />
              </div>

              <div className="pt-4 mt-4 border-t border-white/60">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xs font-semibold text-[#475569]">Required Deposit</span>
                  <span className="text-sm font-bold text-[#111827] tabular-nums">
                    {pkg.currency || 'PKR'} {Math.min(500, pkg.price).toLocaleString()}
                  </span>
                </div>
                <button
                  type="submit"
                  disabled={bookingLoading}
                  className="w-full py-3.5 neu-orange-btn text-white rounded-2xl text-sm font-bold flex items-center justify-center gap-2 min-h-[48px] cursor-pointer disabled:opacity-60"
                >
                  {bookingLoading ? 'Processing...' : 'Secure Booking'}
                  <Lock className="w-4 h-4" />
                </button>
                <p className="text-center mt-3 text-[11px] text-[#475569] font-medium">Instant Confirmation ID #AGL-2026-XXXX</p>
              </div>
            </form>
          </div>
        </section>
      </main>

      {/* BottomNavBar */}
      <nav className="fixed bottom-4 left-4 right-4 z-50 flex justify-around items-center h-16 px-4 neu-dark-panel rounded-full">
        <Link to="/" className="flex flex-col items-center justify-center text-slate-300 hover:text-[#FB923C] transition-colors min-w-[44px] min-h-[44px]">
          <HomeIcon className="w-5 h-5" />
          <span className="text-[10px] mt-1 font-semibold">Home</span>
        </Link>
        <Link to="/packages/all" className="flex flex-col items-center justify-center text-[#FB923C] min-w-[44px] min-h-[44px]">
          <Compass className="w-5 h-5" />
          <span className="text-[10px] mt-1 font-bold">Explore</span>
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
