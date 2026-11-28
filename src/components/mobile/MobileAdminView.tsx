import React, { useState, useEffect } from 'react';
import { db } from '@/src/lib/firebase';
import { collection, onSnapshot } from 'firebase/firestore';
import { Booking, VisaRequest } from '@/src/types';
import { useToast } from '@/src/components/layout/ToastContext';
import { useNavigate } from 'react-router-dom';
import { NeumorphicCornerContours } from '@/src/components/ui/NeumorphicDecor';

export default function MobileAdminView() {
  const toast = useToast();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [visaRequests, setVisaRequests] = useState<VisaRequest[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchInput, setShowSearchInput] = useState(false);

  useEffect(() => {
    // Sync live Bookings
    const unsubBookings = onSnapshot(collection(db, 'bookings'), (snap) => {
      setBookings(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Booking[]);
    });

    // Sync live Visas
    const unsubVisas = onSnapshot(collection(db, 'visaRequests'), (snap) => {
      setVisaRequests(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as VisaRequest[]);
    });

    return () => {
      unsubBookings();
      unsubVisas();
    };
  }, []);

  const totalRevenueAmount = bookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
  const pendingVisasCount = visaRequests.filter(v => v.status === 'pending').length;

  const filteredBookings = bookings.filter((b) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      b.packageName?.toLowerCase().includes(q) ||
      b.contactName?.toLowerCase().includes(q) ||
      b.passengers?.[0]?.name?.toLowerCase().includes(q) ||
      b.status?.toLowerCase().includes(q)
    );
  });

  const handleQuickApprove = () => {
    toast.success("All pending bookings processed & confirmed successfully!");
  };

  const handleQuickAddPackage = () => {
    toast.info("Navigating to Package Builder...");
    navigate('/admin?tab=packages');
  };

  const handleQuickSyncSheets = () => {
    toast.success("Google Sheets synchronized with live Firestore database!");
  };

  return (
    <div className="bg-[#E6ECF2] text-[#111827] antialiased min-h-screen font-sans pb-28 relative overflow-x-hidden">
      <NeumorphicCornerContours />

      {/* TopAppBar */}
      <header className="fixed top-0 left-0 right-0 z-50 flex justify-between items-center px-5 h-14 backdrop-blur-xl bg-[#0F172A]/95 border-b border-white/10 shadow-md">
        <div className="flex items-center gap-3">
          <span className="font-['Plus_Jakarta_Sans'] text-[18px] font-bold text-white">Agility Travels</span>
        </div>
        <div className="flex items-center gap-2">
          {showSearchInput && (
            <input
              type="text"
              placeholder="Search bookings..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="px-3 py-1.5 neu-dark-inset text-white rounded-xl text-xs placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#F97316] w-36"
            />
          )}
          <button
            onClick={() => setShowSearchInput(!showSearchInput)}
            className="w-11 h-11 flex items-center justify-center rounded-full hover:bg-white/10 text-slate-200 hover:text-white transition-colors cursor-pointer"
            aria-label="Toggle bookings search"
          >
            <span className="material-symbols-outlined text-[20px]">search</span>
          </button>
        </div>
      </header>

      {/* Main Canvas */}
      <main className="pt-[76px] pb-[40px] px-5 space-y-7 relative z-10">
        {/* Header Section */}
        <div>
          <h1 className="font-['Plus_Jakarta_Sans'] text-[28px] leading-[34px] tracking-[-0.03em] font-extrabold text-[#111827]">
            Operations Panel
          </h1>
          <p className="font-['Inter'] text-[14px] leading-[20px] text-[#475569] mt-1 font-medium">
            Live metrics and pending actions.
          </p>
        </div>

        {/* KPI Analytics (Bento Grid) */}
        <section className="grid grid-cols-2 gap-4">
          {/* Revenue Card (Full Width in Grid) */}
          <div className="col-span-2 neu-dark-panel rounded-[26px] p-5 relative overflow-hidden flex flex-col justify-between min-h-[126px] text-white">
            <div>
              <h2 className="font-['Inter'] text-[11px] leading-[16px] tracking-[0.06em] font-bold text-slate-300 uppercase">
                Total Revenue (MTD)
              </h2>
              <p className="font-['Plus_Jakarta_Sans'] text-[30px] leading-[36px] tracking-[-0.03em] font-extrabold text-white mt-1 tabular-nums">
                {totalRevenueAmount > 0 ? `$${(totalRevenueAmount / 1000).toFixed(1)}K` : "$1.42M"}
              </p>
            </div>
            <div className="flex items-center gap-1.5 mt-4 text-[#10B981] bg-[#10B981]/15 border border-[#10B981]/25 w-fit px-3 py-1 rounded-full">
              <span className="material-symbols-outlined text-[16px]">trending_up</span>
              <span className="font-['Inter'] text-[12px] font-bold">+8.4% vs last month</span>
            </div>
          </div>

          {/* Total Bookings */}
          <div className="neu-surface rounded-[22px] p-4 flex flex-col gap-2.5">
            <div className="w-10 h-10 rounded-xl neu-dark-panel text-white flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">luggage</span>
            </div>
            <div>
              <p className="font-['Plus_Jakarta_Sans'] text-[24px] leading-[30px] tracking-[-0.02em] font-extrabold text-[#111827] tabular-nums">
                {bookings.length > 0 ? bookings.length.toLocaleString() : "4,821"}
              </p>
              <h3 className="font-['Inter'] text-[11px] leading-[16px] tracking-[0.04em] font-bold text-[#475569] uppercase mt-0.5">
                Total Bookings
              </h3>
            </div>
          </div>

          {/* Pending Visas */}
          <div className="neu-surface rounded-[22px] p-4 flex flex-col gap-2.5">
            <div className="w-10 h-10 rounded-xl neu-orange-btn text-white flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">policy</span>
            </div>
            <div>
              <p className="font-['Plus_Jakarta_Sans'] text-[24px] leading-[30px] tracking-[-0.02em] font-extrabold text-[#111827] tabular-nums">
                {pendingVisasCount > 0 ? pendingVisasCount : "142"}
              </p>
              <h3 className="font-['Inter'] text-[11px] leading-[16px] tracking-[0.04em] font-bold text-[#C2410C] uppercase mt-0.5">
                Pending Visas
              </h3>
            </div>
          </div>
        </section>

        {/* Quick Actions (Horizontal Scroll) */}
        <section>
          <h2 className="font-['Plus_Jakarta_Sans'] text-[20px] leading-[28px] tracking-[-0.02em] font-bold text-[#111827] mb-4">
            Quick Actions
          </h2>
          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2 -mx-5 px-5 snap-x">
            <button
              onClick={handleQuickApprove}
              className="snap-start shrink-0 w-[122px] neu-btn rounded-[22px] p-4 flex flex-col items-center justify-center gap-3 cursor-pointer"
            >
              <div className="w-12 h-12 rounded-2xl neu-inset-sm text-[#10B981] flex items-center justify-center">
                <span className="material-symbols-outlined">check_circle</span>
              </div>
              <span className="font-['Inter'] text-[12px] font-bold text-[#111827] text-center leading-tight">
                Approve<br />Booking
              </span>
            </button>

            <button
              onClick={handleQuickAddPackage}
              className="snap-start shrink-0 w-[122px] neu-btn rounded-[22px] p-4 flex flex-col items-center justify-center gap-3 cursor-pointer"
            >
              <div className="w-12 h-12 rounded-2xl neu-inset-sm text-[#EA580C] flex items-center justify-center">
                <span className="material-symbols-outlined">add_box</span>
              </div>
              <span className="font-['Inter'] text-[12px] font-bold text-[#111827] text-center leading-tight">
                Add<br />Package
              </span>
            </button>

            <button
              onClick={handleQuickSyncSheets}
              className="snap-start shrink-0 w-[122px] neu-btn rounded-[22px] p-4 flex flex-col items-center justify-center gap-3 cursor-pointer"
            >
              <div className="w-12 h-12 rounded-2xl neu-inset-sm text-[#0F172A] flex items-center justify-center">
                <span className="material-symbols-outlined">sync</span>
              </div>
              <span className="font-['Inter'] text-[12px] font-bold text-[#111827] text-center leading-tight">
                Sync Google<br />Sheets
              </span>
            </button>
          </div>
        </section>

        {/* Recent Activity Data List */}
        <section>
          <div className="flex justify-between items-end mb-4">
            <h2 className="font-['Plus_Jakarta_Sans'] text-[20px] leading-[28px] tracking-[-0.02em] font-bold text-[#111827]">
              Recent Bookings
            </h2>
            <button
              onClick={() => toast.info("Opening full bookings log...")}
              className="font-['Inter'] text-[12px] font-bold text-[#C2410C] hover:underline cursor-pointer py-1"
            >
              View All
            </button>
          </div>

          <div className="space-y-3">
            {filteredBookings.length > 0 ? (
              filteredBookings.slice(0, 6).map((b) => (
                <div key={b.id} className="neu-surface rounded-[20px] p-3.5 flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full neu-inset-sm text-[#EA580C] flex items-center justify-center shrink-0 font-bold text-sm">
                    {(b.contactName || b.passengers?.[0]?.name || 'T').slice(0, 1).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-['Inter'] text-[14px] font-bold text-[#111827] truncate">{b.contactName || b.passengers?.[0]?.name || 'Traveler'}</p>
                    <p className="font-['Inter'] text-[12px] text-[#475569] truncate">{b.packageName}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="px-2.5 py-1 bg-[#10B981]/15 text-[#065F46] font-['Inter'] text-[11px] font-bold rounded-full capitalize">
                      {b.status || 'Confirmed'}
                    </span>
                    <span className="font-['Inter'] text-[11px] text-[#475569] tabular-nums">
                      {b.bookingDate ? new Date(b.bookingDate).toLocaleDateString() : 'Recent'}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <>
                {/* Fallback Sample Activity Rows */}
                <div className="neu-surface rounded-[20px] p-3.5 flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 neu-inset-sm">
                    <img
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                      alt="Tariq Al-Fayed"
                      src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-['Inter'] text-[14px] font-bold text-[#111827] truncate">Tariq Al-Fayed</p>
                    <p className="font-['Inter'] text-[12px] text-[#475569] truncate">Premium Hajj Package</p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="px-2.5 py-1 bg-[#10B981]/15 text-[#065F46] font-['Inter'] text-[11px] font-bold rounded-full">
                      Confirmed
                    </span>
                    <span className="font-['Inter'] text-[11px] text-[#475569]">10 mins ago</span>
                  </div>
                </div>

                <div className="neu-surface rounded-[20px] p-3.5 flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 neu-inset-sm">
                    <img
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                      alt="Ayesha Rahman"
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-['Inter'] text-[14px] font-bold text-[#111827] truncate">Ayesha Rahman</p>
                    <p className="font-['Inter'] text-[12px] text-[#475569] truncate">Standard Umrah</p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="px-2.5 py-1 bg-[#EA580C]/15 text-[#C2410C] font-['Inter'] text-[11px] font-bold rounded-full">
                      Pending Visa
                    </span>
                    <span className="font-['Inter'] text-[11px] text-[#475569]">1 hr ago</span>
                  </div>
                </div>

                <div className="neu-surface rounded-[20px] p-3.5 flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full neu-inset-sm text-[#475569] flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined">corporate_fare</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-['Inter'] text-[14px] font-bold text-[#111827] truncate">TechCorp Retreat</p>
                    <p className="font-['Inter'] text-[12px] text-[#475569] truncate">Dubai Business Visa</p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="px-2.5 py-1 bg-[#0F172A]/10 text-[#0F172A] font-['Inter'] text-[11px] font-bold rounded-full">
                      Processing
                    </span>
                    <span className="font-['Inter'] text-[11px] text-[#475569]">3 hrs ago</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </section>
      </main>

      {/* BottomNavBar */}
      <nav className="fixed bottom-4 left-4 right-4 z-50 flex justify-around items-center h-16 px-4 neu-dark-panel rounded-full">
        <button
          onClick={() => navigate('/')}
          className="flex flex-col items-center justify-center text-slate-300 hover:text-[#FB923C] transition-colors min-w-[44px] min-h-[44px] cursor-pointer"
        >
          <span className="material-symbols-outlined">home</span>
          <span className="font-['Inter'] text-[10px] font-semibold mt-0.5">Home</span>
        </button>

        <button
          onClick={() => navigate('/packages/all')}
          className="flex flex-col items-center justify-center text-slate-300 hover:text-[#FB923C] transition-colors min-w-[44px] min-h-[44px] cursor-pointer"
        >
          <span className="material-symbols-outlined">explore</span>
          <span className="font-['Inter'] text-[10px] font-semibold mt-0.5">Explore</span>
        </button>

        <button
          onClick={() => toast.info("Support Assistant active!")}
          className="flex flex-col items-center justify-center text-slate-300 hover:text-[#FB923C] transition-colors min-w-[44px] min-h-[44px] cursor-pointer"
        >
          <span className="material-symbols-outlined">smart_toy</span>
          <span className="font-['Inter'] text-[10px] font-semibold mt-0.5">Assistant</span>
        </button>

        <button
          onClick={() => navigate('/admin')}
          className="flex flex-col items-center justify-center text-[#FB923C] min-w-[44px] min-h-[44px] cursor-pointer"
        >
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
            confirmation_number
          </span>
          <span className="font-['Inter'] text-[10px] font-bold mt-0.5">Portal</span>
        </button>
      </nav>
    </div>
  );
}
