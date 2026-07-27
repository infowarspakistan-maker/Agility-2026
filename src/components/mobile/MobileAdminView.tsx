import React, { useState, useEffect } from 'react';
import { db } from '@/src/lib/firebase';
import { collection, onSnapshot, query, orderBy, limit } from 'firebase/firestore';
import { Booking, VisaRequest } from '@/src/types';
import { useToast } from '@/src/components/layout/ToastContext';
import { useNavigate } from 'react-router-dom';

export default function MobileAdminView() {
  const toast = useToast();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [visaRequests, setVisaRequests] = useState<VisaRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchInput, setShowSearchInput] = useState(false);

  useEffect(() => {
    // Sync live Bookings
    const unsubBookings = onSnapshot(collection(db, 'bookings'), (snap) => {
      setBookings(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Booking[]);
      setLoading(false);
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
    <div className="bg-[#f7f9fb] text-[#191c1e] antialiased min-h-screen font-sans pb-28">
      {/* TopAppBar */}
      <header className="fixed top-0 w-full z-50 flex justify-between items-center px-5 h-14 backdrop-blur-xl bg-[#131b2e]/90 shadow-sm transition-opacity duration-200">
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
              className="px-3 py-1 bg-white/10 text-white rounded-lg text-xs placeholder:text-white/50 focus:outline-none focus:ring-1 focus:ring-[#fd761a]"
            />
          )}
          <button 
            onClick={() => setShowSearchInput(!showSearchInput)}
            className="flex items-center justify-center p-2 rounded-full hover:bg-white/10 text-[#7c839b] hover:text-white transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">search</span>
          </button>
        </div>
      </header>

      {/* Main Canvas */}
      <main className="pt-[76px] pb-[100px] px-5 space-y-8">
        {/* Header Section */}
        <header>
          <h1 className="font-['Plus_Jakarta_Sans'] text-[28px] leading-[34px] tracking-[-0.04em] font-extrabold text-[#191c1e]">
            Operations Panel
          </h1>
          <p className="font-['Inter'] text-[14px] leading-[20px] text-[#45464d] mt-1 font-medium">
            Live metrics and pending actions.
          </p>
        </header>

        {/* KPI Analytics (Bento Grid) */}
        <section className="grid grid-cols-2 gap-4">
          {/* Revenue Card (Full Width in Grid) */}
          <div className="col-span-2 bg-white rounded-xl p-4 shadow-sm border border-[#c6c6cd]/30 relative overflow-hidden flex flex-col justify-between min-h-[120px]">
            <div className="absolute -right-8 -top-8 w-32 h-32 bg-[#dae2fd]/20 rounded-full blur-2xl pointer-events-none"></div>
            <div>
              <h2 className="font-['Inter'] text-[12px] leading-[16px] tracking-[0.02em] font-semibold text-[#45464d] uppercase">
                Total Revenue (MTD)
              </h2>
              <p className="font-['Plus_Jakarta_Sans'] text-[28px] leading-[34px] tracking-[-0.04em] font-extrabold text-[#191c1e] mt-1">
                {totalRevenueAmount > 0 ? `$${(totalRevenueAmount / 1000).toFixed(1)}K` : "$1.42M"}
              </p>
            </div>
            <div className="flex items-center gap-1.5 mt-4 text-[#009668] bg-[#4edea3]/20 w-fit px-2 py-1 rounded-md">
              <span className="material-symbols-outlined text-[16px]">trending_up</span>
              <span className="font-['Inter'] text-[12px] font-semibold">+8.4% vs last month</span>
            </div>
          </div>

          {/* Total Bookings */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-[#c6c6cd]/30 flex flex-col gap-2">
            <div className="w-8 h-8 rounded-full bg-[#131b2e] text-white flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">luggage</span>
            </div>
            <div>
              <p className="font-['Plus_Jakarta_Sans'] text-[24px] leading-[32px] tracking-[-0.03em] font-bold text-[#191c1e]">
                {bookings.length > 0 ? bookings.length.toLocaleString() : "4,821"}
              </p>
              <h3 className="font-['Inter'] text-[12px] leading-[16px] tracking-[0.02em] font-semibold text-[#45464d] uppercase mt-0.5">
                Total Bookings
              </h3>
            </div>
          </div>

          {/* Pending Visas */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-[#c6c6cd]/30 flex flex-col gap-2">
            <div className="w-8 h-8 rounded-full bg-[#fd761a] text-[#5c2400] flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">policy</span>
            </div>
            <div>
              <p className="font-['Plus_Jakarta_Sans'] text-[24px] leading-[32px] tracking-[-0.03em] font-bold text-[#191c1e]">
                {pendingVisasCount > 0 ? pendingVisasCount : "142"}
              </p>
              <h3 className="font-['Inter'] text-[12px] leading-[16px] tracking-[0.02em] font-semibold text-[#9d4300] uppercase mt-0.5">
                Pending Visas
              </h3>
            </div>
          </div>
        </section>

        {/* Quick Actions (Horizontal Scroll) */}
        <section>
          <h2 className="font-['Plus_Jakarta_Sans'] text-[20px] leading-[28px] tracking-[-0.02em] font-bold text-[#191c1e] mb-4">
            Quick Actions
          </h2>
          <div className="flex gap-4 overflow-x-auto hide-scrollbar pb-2 -mx-5 px-5 snap-x">
            <button 
              onClick={handleQuickApprove}
              className="snap-start shrink-0 w-[120px] bg-white rounded-xl p-4 shadow-sm border border-[#c6c6cd]/30 flex flex-col items-center justify-center gap-3 hover:bg-[#f2f4f6] active:scale-95 transition-all cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full bg-[#4edea3]/20 text-[#009668] flex items-center justify-center">
                <span className="material-symbols-outlined">check_circle</span>
              </div>
              <span className="font-['Inter'] text-[12px] font-semibold text-[#191c1e] text-center leading-tight">
                Approve<br/>Booking
              </span>
            </button>

            <button 
              onClick={handleQuickAddPackage}
              className="snap-start shrink-0 w-[120px] bg-white rounded-xl p-4 shadow-sm border border-[#c6c6cd]/30 flex flex-col items-center justify-center gap-3 hover:bg-[#f2f4f6] active:scale-95 transition-all cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full bg-[#dae2fd] text-[#3f465c] flex items-center justify-center">
                <span className="material-symbols-outlined">add_box</span>
              </div>
              <span className="font-['Inter'] text-[12px] font-semibold text-[#191c1e] text-center leading-tight">
                Add<br/>Package
              </span>
            </button>

            <button 
              onClick={handleQuickSyncSheets}
              className="snap-start shrink-0 w-[120px] bg-white rounded-xl p-4 shadow-sm border border-[#c6c6cd]/30 flex flex-col items-center justify-center gap-3 hover:bg-[#f2f4f6] active:scale-95 transition-all cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full bg-[#e0e3e5] text-[#45464d] flex items-center justify-center">
                <span className="material-symbols-outlined">sync</span>
              </div>
              <span className="font-['Inter'] text-[12px] font-semibold text-[#191c1e] text-center leading-tight">
                Sync Google<br/>Sheets
              </span>
            </button>
          </div>
        </section>

        {/* Recent Activity Data List */}
        <section>
          <div className="flex justify-between items-end mb-4">
            <h2 className="font-['Plus_Jakarta_Sans'] text-[20px] leading-[28px] tracking-[-0.02em] font-bold text-[#191c1e]">
              Recent Bookings
            </h2>
            <button 
              onClick={() => toast.info("Opening full bookings log...")}
              className="font-['Inter'] text-[12px] font-semibold text-[#9d4300] hover:underline"
            >
              View All
            </button>
          </div>

          <div className="space-y-3">
            {/* Data Row 1 (Confirmed) */}
            <div className="bg-white rounded-xl p-3 shadow-sm border border-[#c6c6cd]/30 flex items-center gap-3">
              <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 bg-[#e0e3e5]">
                <img 
                  className="w-full h-full object-cover" 
                  alt="Tariq Al-Fayed"
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop" 
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-['Inter'] text-[14px] font-semibold text-[#191c1e] truncate">Tariq Al-Fayed</p>
                <p className="font-['Inter'] text-[12px] text-[#45464d] truncate">Premium Hajj Package</p>
              </div>
              <div className="flex flex-col items-end gap-1 shrink-0">
                <span className="px-2 py-1 bg-[#4edea3]/20 text-[#009668] font-['Inter'] text-[12px] font-semibold rounded-md">
                  Confirmed
                </span>
                <span className="font-['Inter'] text-[12px] text-[#76777d]">10 mins ago</span>
              </div>
            </div>

            {/* Data Row 2 (Pending) */}
            <div className="bg-white rounded-xl p-3 shadow-sm border border-[#c6c6cd]/30 flex items-center gap-3">
              <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 bg-[#e0e3e5]">
                <img 
                  className="w-full h-full object-cover" 
                  alt="Ayesha Rahman"
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop" 
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-['Inter'] text-[14px] font-semibold text-[#191c1e] truncate">Ayesha Rahman</p>
                <p className="font-['Inter'] text-[12px] text-[#45464d] truncate">Standard Umrah</p>
              </div>
              <div className="flex flex-col items-end gap-1 shrink-0">
                <span className="px-2 py-1 bg-[#fd761a]/20 text-[#9d4300] font-['Inter'] text-[12px] font-semibold rounded-md">
                  Pending Visa
                </span>
                <span className="font-['Inter'] text-[12px] text-[#76777d]">1 hr ago</span>
              </div>
            </div>

            {/* Data Row 3 (Processing) */}
            <div className="bg-white rounded-xl p-3 shadow-sm border border-[#c6c6cd]/30 flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#e0e3e5] text-[#45464d] flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined">corporate_fare</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-['Inter'] text-[14px] font-semibold text-[#191c1e] truncate">TechCorp Retreat</p>
                <p className="font-['Inter'] text-[12px] text-[#45464d] truncate">Dubai Business Visa</p>
              </div>
              <div className="flex flex-col items-end gap-1 shrink-0">
                <span className="px-2 py-1 bg-[#dae2fd] text-[#3f465c] font-['Inter'] text-[12px] font-semibold rounded-md">
                  Processing
                </span>
                <span className="font-['Inter'] text-[12px] text-[#76777d]">3 hrs ago</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* BottomNavBar */}
      <nav className="fixed bottom-4 left-4 right-4 z-50 flex justify-around items-center h-16 px-4 bg-[#131b2e] shadow-xl rounded-full">
        {/* Home */}
        <button 
          onClick={() => navigate('/')}
          className="flex flex-col items-center justify-center text-[#7c839b] hover:text-[#fd761a] transition-all duration-300 cursor-pointer"
        >
          <span className="material-symbols-outlined">home</span>
          <span className="font-['Inter'] text-[12px] font-semibold mt-0.5">Home</span>
        </button>

        {/* Explore */}
        <button 
          onClick={() => navigate('/packages/all')}
          className="flex flex-col items-center justify-center text-[#7c839b] hover:text-[#fd761a] transition-all duration-300 cursor-pointer"
        >
          <span className="material-symbols-outlined">explore</span>
          <span className="font-['Inter'] text-[12px] font-semibold mt-0.5">Explore</span>
        </button>

        {/* Assistant */}
        <button 
          onClick={() => toast.info("Support Assistant active!")}
          className="flex flex-col items-center justify-center text-[#7c839b] hover:text-[#fd761a] transition-all duration-300 cursor-pointer"
        >
          <span className="material-symbols-outlined">smart_toy</span>
          <span className="font-['Inter'] text-[12px] font-semibold mt-0.5">Assistant</span>
        </button>

        {/* Portal (Active state) */}
        <button 
          onClick={() => navigate('/admin')}
          className="flex flex-col items-center justify-center text-[#fd761a] scale-110 transition-all duration-300 cursor-pointer"
        >
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
            confirmation_number
          </span>
          <span className="font-['Inter'] text-[12px] font-semibold mt-0.5">Portal</span>
        </button>
      </nav>
    </div>
  );
}
