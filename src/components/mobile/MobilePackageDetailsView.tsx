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
  MessageCircle, 
  Home as HomeIcon, 
  Compass, 
  Bot, 
  Ticket 
} from 'lucide-react';
import { optimizeImageUrl } from '@/src/lib/utils';
import { TravelPackage } from '@/src/types';
import { useToast } from '@/src/components/layout/ToastContext';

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
      <div className="pt-24 text-center px-4">
        <p className="text-slate-500 font-semibold mb-4">Package not found.</p>
        <button onClick={() => navigate('/packages/all')} className="px-4 py-2 bg-[#131b2e] text-white rounded-xl text-xs">
          Back to Packages
        </button>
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
    <div className="bg-[#f7f9fb] text-[#191c1e] font-sans min-h-screen pt-14 pb-24">
      {/* Top Navigation */}
      <header className="fixed top-0 w-full z-50 flex justify-between items-center px-5 h-14 bg-[#131b2e]/90 backdrop-blur-xl shadow-sm text-white transition-opacity duration-200">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="text-white hover:opacity-80">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="font-bold text-lg text-white font-['Plus_Jakarta_Sans']">Agility Travels</div>
        </div>
        <button onClick={() => navigate('/packages/all')} className="text-white hover:opacity-80">
          <Search className="w-5 h-5" />
        </button>
      </header>

      {/* Main Content Area */}
      <main className="px-5 pt-4">
        {/* Image Gallery Carousel */}
        <section className="relative rounded-[32px] overflow-hidden bg-slate-100 h-[353px] shadow-lg">
          <div className="w-full h-full">
            <img 
              alt={pkg.title} 
              className="w-full h-full object-cover transition-all duration-500" 
              src={optimizeImageUrl(images[activeSlide], 800, 80)} 
            />
          </div>

          {/* Carousel Dot Controls */}
          {images.length > 1 && (
            <div className="absolute inset-x-0 bottom-16 flex justify-center gap-2 z-10">
              {images.map((_, idx) => (
                <button 
                  key={idx}
                  onClick={() => setActiveSlide(idx)}
                  className={`w-2 h-2 rounded-full transition-opacity ${activeSlide === idx ? 'bg-white opacity-100' : 'bg-white opacity-50'}`}
                />
              ))}
            </div>
          )}

          {/* Overlay Title */}
          <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-[#131b2e]/90 to-transparent">
            <span className="inline-block px-3 py-1 bg-[#fd761a] text-white font-semibold text-xs rounded-full mb-2 shadow-sm">
              {pkg.category || 'Premium Package'}
            </span>
            <h1 className="font-extrabold text-2xl text-white font-['Plus_Jakarta_Sans'] drop-shadow-md">
              {pkg.title}
            </h1>
            <p className="text-xs text-[#e0e3e5] mt-1 font-medium">
              {pkg.locations || 'Mecca & Medina'} • {pkg.duration} • Premium Hotels
            </p>
          </div>
        </section>

        {/* Bento Key Specs Grid */}
        <div className="grid grid-cols-2 gap-3 mt-6">
          <div className="bg-white p-4 rounded-2xl border border-[#e0e3e5] flex flex-col items-center justify-center text-center shadow-sm">
            <Calendar className="w-5 h-5 text-[#9d4300] mb-1" />
            <span className="text-[11px] font-semibold text-[#45464d]">Duration</span>
            <span className="text-sm text-[#191c1e] font-semibold">{pkg.duration}</span>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-[#e0e3e5] flex flex-col items-center justify-center text-center shadow-sm">
            <Users className="w-5 h-5 text-[#9d4300] mb-1" />
            <span className="text-[11px] font-semibold text-[#45464d]">Group Size</span>
            <span className="text-sm text-[#191c1e] font-semibold">Max 20</span>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-[#e0e3e5] flex flex-col items-center justify-center text-center shadow-sm">
            <Star className="w-5 h-5 text-[#9d4300] mb-1" />
            <span className="text-[11px] font-semibold text-[#45464d]">Hotel Rating</span>
            <span className="text-sm text-[#191c1e] font-semibold">5 Star</span>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-[#e0e3e5] flex flex-col items-center justify-center text-center shadow-sm">
            <Plane className="w-5 h-5 text-[#9d4300] mb-1" />
            <span className="text-[11px] font-semibold text-[#45464d]">Airline</span>
            <span className="text-sm text-[#191c1e] font-semibold">Saudi Airlines</span>
          </div>
        </div>

        {/* Itinerary Accordion */}
        <section className="mt-8">
          <h2 className="font-bold text-xl text-[#191c1e] mb-4 font-['Plus_Jakarta_Sans']">Spiritual Itinerary</h2>
          <div className="space-y-3">
            {/* Day 1-3 */}
            <div className="bg-white rounded-2xl border border-[#e0e3e5] overflow-hidden">
              <button 
                className="w-full px-5 py-4 flex justify-between items-center focus:outline-none"
                onClick={() => toggleAccordion('day1')}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#e6e8ea] flex items-center justify-center text-[#45464d] text-xs font-semibold">1-3</div>
                  <span className="text-sm text-[#191c1e] font-semibold">Arrival & Makkah Check-in</span>
                </div>
                {openDay === 'day1' ? <ChevronUp className="w-5 h-5 text-[#45464d]" /> : <ChevronDown className="w-5 h-5 text-[#45464d]" />}
              </button>
              {openDay === 'day1' && (
                <div className="px-5 pb-4 pt-1 border-t border-[#e0e3e5] text-xs text-[#45464d] leading-relaxed font-medium">
                  Arrival at Jeddah Airport via VIP fast-track. Transfer to Makkah via private luxury transport. Check-in to the 5-star hotel facing the Haram. Perform initial Umrah rituals under the guidance of our experienced scholar.
                </div>
              )}
            </div>

            {/* Day 4-7 */}
            <div className="bg-white rounded-2xl border border-[#e0e3e5] overflow-hidden">
              <button 
                className="w-full px-5 py-4 flex justify-between items-center focus:outline-none"
                onClick={() => toggleAccordion('day4')}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#e6e8ea] flex items-center justify-center text-[#45464d] text-xs font-semibold">4-7</div>
                  <span className="text-sm text-[#191c1e] font-semibold">Makkah Ziyarat & Worship</span>
                </div>
                {openDay === 'day4' ? <ChevronUp className="w-5 h-5 text-[#45464d]" /> : <ChevronDown className="w-5 h-5 text-[#45464d]" />}
              </button>
              {openDay === 'day4' && (
                <div className="px-5 pb-4 pt-1 border-t border-[#e0e3e5] text-xs text-[#45464d] leading-relaxed font-medium">
                  Daily prayers at the Haram. Guided Ziyarat (historical sites) around Makkah including Jabal al-Nour and Mina. Dedicated time for personal worship and spiritual reflection.
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Booking Card */}
        <section className="mt-8 mb-8">
          <div className="bg-white rounded-[24px] shadow-[0px_4px_20px_rgba(15,23,42,0.05)] border border-slate-100 p-6">
            <div className="flex justify-between items-end mb-6">
              <div>
                <span className="text-xs text-[#45464d] block mb-1">Starting from</span>
                <span className="font-extrabold text-2xl text-[#191c1e] font-['Plus_Jakarta_Sans']">
                  {pkg.currency || 'PKR'} {pkg.price.toLocaleString()}
                </span>
                <span className="text-xs text-[#45464d]"> /person</span>
              </div>
              <div className="bg-[#e6e8ea] px-3 py-1 rounded-lg text-[#45464d] font-semibold text-xs">
                {pkg.inventoryCount || 2} Spots Left
              </div>
            </div>

            {/* AI Passport Extraction Banner */}
            <div className="bg-[#dae2fd]/30 rounded-xl p-4 mb-6 border border-[#bec6e0]">
              <div className="flex items-start gap-3">
                <ScanLine className="w-5 h-5 text-[#131b2e] mt-0.5 shrink-0" />
                <div>
                  <h3 className="text-xs font-semibold text-[#131b2e]">AI Passport Auto-Extract</h3>
                  <p className="text-[11px] text-[#3f465c] mt-1 mb-3">Upload your passport photo to instantly fill passenger details.</p>
                  <label className="w-full py-2 bg-white rounded-lg text-[#131b2e] text-xs font-semibold border border-[#c6c6cd] hover:bg-[#eceef0] transition-colors flex items-center justify-center gap-2 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" /> Upload Image
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => toast.info('Passport photo uploaded! AI scanning...')} />
                  </label>
                </div>
              </div>
            </div>

            <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); handleBookNow(); }}>
              <div>
                <label className="block text-xs font-semibold text-[#45464d] mb-1">Full Name</label>
                <input 
                  className="w-full bg-[#ffffff] border border-[#c6c6cd] rounded-lg px-4 py-2 text-xs text-[#191c1e] focus:outline-none focus:border-[#9d4300]" 
                  placeholder="As per passport" 
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#45464d] mb-1">Passport Number</label>
                <input 
                  className="w-full bg-[#ffffff] border border-[#c6c6cd] rounded-lg px-4 py-2 text-xs text-[#191c1e] focus:outline-none focus:border-[#9d4300]" 
                  placeholder="AB1234567" 
                  type="text"
                  value={passportNumber}
                  onChange={(e) => setPassportNumber(e.target.value)}
                />
              </div>

              <div className="pt-4 mt-4 border-t border-[#e0e3e5]">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xs text-[#45464d]">Required Deposit</span>
                  <span className="text-sm font-semibold text-[#191c1e]">{pkg.currency || 'PKR'} Math.min(500, {pkg.price})</span>
                </div>
                <button 
                  type="submit"
                  disabled={bookingLoading}
                  className="w-full py-3.5 bg-[#fd761a] hover:bg-[#9d4300] text-white rounded-[16px] text-sm font-semibold transition-colors shadow-sm flex items-center justify-center gap-2"
                >
                  {bookingLoading ? 'Processing...' : 'Secure Booking'}
                  <Lock className="w-4 h-4" />
                </button>
                <p className="text-center mt-3 text-[11px] text-[#45464d]">Instant Confirmation ID #AGL-2026-XXXX</p>
              </div>
            </form>
          </div>
        </section>
      </main>

      {/* BottomNavBar */}
      <nav className="fixed bottom-4 left-4 right-4 z-50 flex justify-around items-center h-16 px-4 bg-[#131b2e]/95 backdrop-blur-md shadow-xl rounded-full">
        <Link to="/" className="flex flex-col items-center justify-center text-[#7c839b] hover:text-[#fd761a] transition-all">
          <HomeIcon className="w-5 h-5" />
          <span className="text-[10px] mt-1 font-semibold">Home</span>
        </Link>
        <Link to="/packages/all" className="flex flex-col items-center justify-center text-[#fd761a] scale-110 transition-all">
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
