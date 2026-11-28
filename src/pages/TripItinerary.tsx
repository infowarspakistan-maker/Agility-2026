import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Plane,
  Hotel as HotelIcon,
  Bus,
  QrCode,
  User,
  MapPin
} from 'lucide-react';
import { NeumorphicCornerContours } from '@/src/components/ui/NeumorphicDecor';

export default function TripItinerary() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#E6ECF2] text-[#111827] pt-28 pb-28 relative overflow-hidden">
      <NeumorphicCornerContours />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8 relative z-10">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="neu-btn px-4 py-2.5 text-xs font-extrabold text-[#1E293B] flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <span className="neu-surface-sm px-4 py-2 text-[11px] font-extrabold uppercase tracking-widest text-orange-600">
            My Trip Itinerary
          </span>
        </div>

        {/* Trip Banner Header */}
        <section className="neu-surface-lg p-3">
          <div className="relative w-full h-52 sm:h-64 rounded-[24px] overflow-hidden">
            <img
              alt="Makkah Destination"
              className="w-full h-full object-cover"
              src="https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=1200"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/95 via-[#0F172A]/45 to-transparent" />
            <div className="absolute bottom-6 left-6 text-white">
              <span className="inline-block bg-orange-500 text-white px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest mb-2.5">
                Upcoming Trip
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                Premium Umrah Experience
              </h1>
              <p className="text-xs font-bold text-slate-200 flex items-center gap-1.5 mt-2">
                <Calendar className="w-4 h-4 text-orange-400" />
                Nov 15 - Nov 25, 2026
              </p>
            </div>
          </div>
        </section>

        {/* Itinerary Timeline */}
        <section className="space-y-6">
          <h2 className="text-xl font-extrabold text-[#111827]">Detailed Timeline</h2>

          {/* Item 1: Flight */}
          <div className="relative pl-9 border-l-2 border-slate-300 space-y-4">
            <div className="absolute -left-[18px] top-0 w-9 h-9 rounded-full bg-[#111827] text-white flex items-center justify-center shadow-md ring-4 ring-[#E6ECF2]">
              <Plane className="w-4 h-4 text-orange-400" />
            </div>

            <div className="neu-surface p-6 space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-extrabold text-base text-[#111827]">Outbound Flight</h3>
                  <p className="text-xs font-semibold text-[#475569] mt-0.5">Saudi Airlines • SV 123</p>
                </div>
                <span className="neu-orange-btn font-extrabold px-3.5 py-1 text-xs">Nov 15</span>
              </div>

              <div className="flex justify-between items-center relative py-2">
                <div className="text-left">
                  <p className="text-2xl font-extrabold text-[#111827]">LHE</p>
                  <p className="text-xs font-bold text-[#475569]">10:30 AM</p>
                </div>
                <div className="flex-1 flex flex-col items-center px-4">
                  <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider">Direct Flight</span>
                  <div className="w-full h-0.5 border-t-2 border-dashed border-slate-300 relative my-1.5">
                    <Plane className="w-4 h-4 text-orange-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#E6ECF2] px-0.5" />
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-extrabold text-[#111827]">JED</p>
                  <p className="text-xs font-bold text-[#475569]">02:15 PM</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 neu-inset-sm py-3 px-4 text-xs">
                <div>
                  <p className="font-extrabold text-slate-500 uppercase text-[10px]">Terminal</p>
                  <p className="font-extrabold text-[#111827] text-sm mt-0.5">T2</p>
                </div>
                <div>
                  <p className="font-extrabold text-slate-500 uppercase text-[10px]">Gate</p>
                  <p className="font-extrabold text-orange-600 text-sm mt-0.5">B4</p>
                </div>
              </div>
            </div>
          </div>

          {/* Item 2: Hotel */}
          <div className="relative pl-9 border-l-2 border-slate-300 space-y-4">
            <div className="absolute -left-[18px] top-0 w-9 h-9 rounded-full bg-[#111827] text-white flex items-center justify-center shadow-md ring-4 ring-[#E6ECF2]">
              <HotelIcon className="w-4 h-4 text-orange-400" />
            </div>

            <div className="neu-surface p-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <img
                  alt="Hotel Room"
                  className="w-24 h-24 rounded-2xl object-cover shrink-0 shadow-sm"
                  src="https://images.unsplash.com/photo-1582719508461-905c673771fd?q=80&w=400"
                  referrerPolicy="no-referrer"
                />
                <div className="flex-1">
                  <div className="flex justify-between items-start gap-3">
                    <div>
                      <h3 className="font-extrabold text-base text-[#111827] leading-tight">
                        Fairmont Makkah Clock Royal Tower
                      </h3>
                      <p className="text-xs text-[#475569] flex items-center gap-1 mt-1 font-semibold">
                        <MapPin className="w-3.5 h-3.5 text-orange-600" /> King Abdul Aziz Rd, Makkah
                      </p>
                    </div>
                    <span className="neu-inset-sm text-[#111827] font-extrabold px-3 py-1 rounded-full text-xs shrink-0">5 Nights</span>
                  </div>
                  <div className="mt-4 flex gap-6 border-t border-slate-300/60 pt-3 text-xs">
                    <div>
                      <p className="text-[10px] font-extrabold text-slate-500 uppercase">Check-in</p>
                      <p className="font-bold text-[#111827]">Nov 15, 3:00 PM</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-extrabold text-slate-500 uppercase">Check-out</p>
                      <p className="font-bold text-[#111827]">Nov 20, 12:00 PM</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Item 3: VIP Transfer */}
          <div className="relative pl-9 border-l-2 border-transparent space-y-4">
            <div className="absolute -left-[18px] top-0 w-9 h-9 rounded-full bg-[#111827] text-white flex items-center justify-center shadow-md ring-4 ring-[#E6ECF2]">
              <Bus className="w-4 h-4 text-orange-400" />
            </div>

            <div className="neu-surface p-6">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-extrabold text-base text-[#111827]">VIP Ground Transfer</h3>
                <span className="bg-[#111827] text-white font-extrabold px-3.5 py-1.5 rounded-full text-xs flex items-center gap-1.5 shadow-sm">
                  <QrCode className="w-3.5 h-3.5 text-orange-400" /> Voucher
                </span>
              </div>
              <p className="text-xs font-semibold text-[#475569] mb-4">Jeddah Airport to Makkah Hotel</p>
              <div className="flex items-center gap-3 neu-inset-sm p-4">
                <div className="w-10 h-10 neu-surface-sm rounded-full flex items-center justify-center text-[#111827]">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-extrabold text-[#111827]">Ahmed Driver</p>
                  <p className="text-[11px] font-semibold text-[#475569]">GMC Yukon • Plate XYZ 1234</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
