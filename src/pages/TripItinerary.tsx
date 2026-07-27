import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Search, 
  Calendar, 
  Plane, 
  Hotel as HotelIcon, 
  Bus, 
  QrCode, 
  User, 
  MapPin, 
  Clock, 
  CheckCircle2 
} from 'lucide-react';

export default function TripItinerary() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#f7f9fb] text-[#191c1e] pb-28">
      {/* TopAppBar */}
      <header className="sticky top-0 z-50 flex justify-between items-center px-5 h-14 bg-[#131b2e] text-white shadow-md">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-1 hover:bg-white/10 rounded-full transition-colors">
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <span className="font-bold text-lg font-['Plus_Jakarta_Sans'] text-white">My Trip Itinerary</span>
        </div>
        <button onClick={() => navigate('/packages/all')} className="p-2 hover:bg-white/10 rounded-full text-white">
          <Search className="w-5 h-5" />
        </button>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Trip Banner Header */}
        <section>
          <div className="relative w-full h-48 sm:h-64 rounded-3xl overflow-hidden shadow-md border border-[#c6c6cd]/30">
            <img 
              alt="Makkah Destination" 
              className="w-full h-full object-cover" 
              src="https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=1200"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#131b2e]/90 via-[#131b2e]/40 to-transparent" />
            <div className="absolute bottom-5 left-5 text-white">
              <span className="inline-block bg-[#fd761a] text-white px-3 py-1 rounded-md text-xs font-bold uppercase tracking-widest mb-2 shadow-sm">
                Upcoming Trip
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold font-['Plus_Jakarta_Sans'] text-white drop-shadow-md">
                Premium Umrah Experience
              </h1>
              <p className="text-xs font-semibold text-slate-200 flex items-center gap-1.5 mt-2">
                <Calendar className="w-4 h-4 text-[#ffb690]" />
                Nov 15 - Nov 25, 2026
              </p>
            </div>
          </div>
        </section>

        {/* Itinerary Timeline */}
        <section className="space-y-6">
          <h2 className="text-xl font-bold text-[#131b2e] font-['Plus_Jakarta_Sans']">Detailed Timeline</h2>

          {/* Item 1: Flight */}
          <div className="relative pl-8 border-l-2 border-[#c6c6cd] space-y-4">
            <div className="absolute -left-3.5 top-0 w-7 h-7 rounded-full bg-[#131b2e] text-white flex items-center justify-center shadow-md ring-4 ring-[#f7f9fb]">
              <Plane className="w-3.5 h-3.5" />
            </div>

            <div className="bg-white border border-[#e0e3e5] rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-base text-[#131b2e] font-['Plus_Jakarta_Sans']">Outbound Flight</h3>
                  <p className="text-xs font-semibold text-[#45464d] mt-0.5">Saudi Airlines • SV 123</p>
                </div>
                <span className="bg-[#fd761a] text-white font-bold px-3 py-1 rounded-md text-xs shadow-sm">Nov 15</span>
              </div>

              <div className="flex justify-between items-center relative py-2">
                <div className="text-left">
                  <p className="text-xl font-extrabold text-[#131b2e]">LHE</p>
                  <p className="text-xs font-bold text-[#45464d]">10:30 AM</p>
                </div>
                <div className="flex-1 flex flex-col items-center px-4">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Direct Flight</span>
                  <div className="w-full h-0.5 border-t-2 border-dashed border-[#c6c6cd] relative my-1">
                    <Plane className="w-4 h-4 text-[#9d4300] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-0.5" />
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xl font-extrabold text-[#131b2e]">JED</p>
                  <p className="text-xs font-bold text-[#45464d]">02:15 PM</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-[#f2f4f6] py-3 px-4 rounded-xl border border-[#e0e3e5] text-xs">
                <div>
                  <p className="font-bold text-[#76777d] uppercase text-[10px]">Terminal</p>
                  <p className="font-bold text-[#131b2e] text-sm mt-0.5">T2</p>
                </div>
                <div>
                  <p className="font-bold text-[#76777d] uppercase text-[10px]">Gate</p>
                  <p className="font-bold text-[#fd761a] text-sm mt-0.5">B4</p>
                </div>
              </div>
            </div>
          </div>

          {/* Item 2: Hotel */}
          <div className="relative pl-8 border-l-2 border-[#c6c6cd] space-y-4">
            <div className="absolute -left-3.5 top-0 w-7 h-7 rounded-full bg-[#131b2e] text-white flex items-center justify-center shadow-md ring-4 ring-[#f7f9fb]">
              <HotelIcon className="w-3.5 h-3.5" />
            </div>

            <div className="bg-white border border-[#e0e3e5] rounded-2xl p-5 shadow-sm">
              <div className="flex gap-4">
                <img 
                  alt="Hotel Room" 
                  className="w-20 h-20 rounded-xl object-cover shrink-0 border border-[#e0e3e5]"
                  src="https://images.unsplash.com/photo-1582719508461-905c673771fd?q=80&w=400"
                />
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-base text-[#131b2e] font-['Plus_Jakarta_Sans'] leading-tight">
                        Fairmont Makkah Clock Royal Tower
                      </h3>
                      <p className="text-xs text-[#45464d] flex items-center gap-1 mt-1 font-semibold">
                        <MapPin className="w-3.5 h-3.5 text-[#9d4300]" /> King Abdul Aziz Rd, Makkah
                      </p>
                    </div>
                    <span className="bg-[#e6e8ea] text-[#131b2e] font-bold px-2.5 py-1 rounded-md text-xs shrink-0">5 Nights</span>
                  </div>
                  <div className="mt-3 flex gap-4 border-t border-[#e0e3e5] pt-2.5 text-xs">
                    <div>
                      <p className="text-[10px] font-bold text-[#76777d]">Check-in</p>
                      <p className="font-semibold text-[#131b2e]">Nov 15, 3:00 PM</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-[#76777d]">Check-out</p>
                      <p className="font-semibold text-[#131b2e]">Nov 20, 12:00 PM</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Item 3: VIP Transfer */}
          <div className="relative pl-8 border-l-2 border-transparent space-y-4">
            <div className="absolute -left-3.5 top-0 w-7 h-7 rounded-full bg-[#131b2e] text-white flex items-center justify-center shadow-md ring-4 ring-[#f7f9fb]">
              <Bus className="w-3.5 h-3.5" />
            </div>

            <div className="bg-white border border-[#e0e3e5] rounded-2xl p-5 shadow-sm">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-base text-[#131b2e] font-['Plus_Jakarta_Sans']">VIP Ground Transfer</h3>
                <span className="bg-[#131b2e] text-white font-bold px-3 py-1 rounded-md text-xs flex items-center gap-1.5 shadow-sm">
                  <QrCode className="w-3.5 h-3.5 text-[#ffb690]" /> Voucher
                </span>
              </div>
              <p className="text-xs font-semibold text-[#45464d] mb-4">Jeddah Airport to Makkah Hotel</p>
              <div className="flex items-center gap-3 bg-[#f2f4f6] p-3.5 rounded-xl border border-[#e0e3e5]">
                <User className="w-8 h-8 text-[#131b2e] bg-white p-1.5 rounded-full" />
                <div>
                  <p className="text-xs font-bold text-[#131b2e]">Ahmed Driver</p>
                  <p className="text-[11px] font-semibold text-[#45464d]">GMC Yukon • Plate XYZ 1234</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
