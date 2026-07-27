import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  User, 
  Search, 
  Star, 
  Building2, 
  CheckCircle2, 
  Clock, 
  Plane, 
  Hotel, 
  FileText, 
  Eye, 
  Bot, 
  Send, 
  Home as HomeIcon, 
  Compass, 
  Ticket 
} from 'lucide-react';
import { Booking, UserProfile, VisaRequest } from '@/src/types';
import { useToast } from '@/src/components/layout/ToastContext';

interface MobileProfileViewProps {
  profile?: UserProfile | null;
  bookings?: Booking[];
  visaRequests?: VisaRequest[];
}

export default function MobileProfileView({
  profile,
  bookings = [],
  visaRequests = []
}: MobileProfileViewProps) {
  const navigate = useNavigate();
  const toast = useToast();
  const [chatMessage, setChatMessage] = useState('');
  const [messages, setMessages] = useState([
    {
      sender: 'assistant',
      text: `Hello ${profile?.displayName || 'Tariq'}! I see your Umrah package is confirmed. Do you need help with packing lists or local transportation in Makkah?`
    },
    {
      sender: 'user',
      text: "What's the status of my business visa?"
    },
    {
      sender: 'assistant',
      text: "Your Saudi Business eVisa is currently processing. Average processing time is 3-5 business days. I will notify you immediately once approved."
    }
  ]);

  const handleSendMessage = () => {
    if (!chatMessage.trim()) return;
    const newMsg = { sender: 'user', text: chatMessage };
    setMessages(prev => [...prev, newMsg]);
    setChatMessage('');
    
    setTimeout(() => {
      setMessages(prev => [
        ...prev,
        {
          sender: 'assistant',
          text: "I've noted your request. Our support team and AI assistant are updating your portal records."
        }
      ]);
    }, 1000);
  };

  return (
    <div className="bg-[#f7f9fb] text-[#191c1e] font-sans min-h-screen pt-14 pb-24">
      {/* TopAppBar (Mobile) */}
      <header className="fixed top-0 w-full z-50 flex justify-between items-center px-5 h-14 bg-[#131b2e]/90 backdrop-blur-xl shadow-sm text-white transition-opacity duration-200">
        <div className="flex items-center gap-2">
          <User className="w-5 h-5 text-white" />
          <span className="font-bold text-lg text-white font-['Plus_Jakarta_Sans']">Agility Travels</span>
        </div>
        <button onClick={() => navigate('/packages/all')} className="text-white hover:opacity-80">
          <Search className="w-5 h-5" />
        </button>
      </header>

      {/* Main Content */}
      <main className="p-5 max-w-7xl mx-auto space-y-6">
        {/* Welcome Banner */}
        <section className="relative rounded-3xl overflow-hidden shadow-lg h-64 flex items-end p-6 border border-white/50 bg-white/70 backdrop-blur-md">
          <div className="absolute inset-0 z-0">
            <img 
              alt="Mecca Kaaba" 
              className="w-full h-full object-cover" 
              src="https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=800"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#131b2e]/90 to-transparent"></div>
          </div>
          <div className="relative z-10 w-full flex justify-between items-end">
            <div>
              <h1 className="font-extrabold text-2xl text-white font-['Plus_Jakarta_Sans'] mb-2">
                Welcome Back, {profile?.displayName || 'Tariq'}
              </h1>
              <div className="inline-flex items-center gap-2 bg-[#fd761a]/90 backdrop-blur-sm px-3 py-1 rounded-full">
                <Star className="w-3.5 h-3.5 text-white fill-current" />
                <span className="text-[11px] font-semibold text-white uppercase tracking-wider">Gold Tier Traveler</span>
              </div>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-6">
          {/* Active Bookings Tab */}
          <section className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-xl text-[#131b2e] font-['Plus_Jakarta_Sans']">Active Itineraries</h2>
              <button onClick={() => navigate('/trip')} className="text-[#9d4300] font-semibold text-xs hover:underline">
                View Full Itinerary
              </button>
            </div>

            {/* Quick Portal Navigation Grid */}
            <div className="grid grid-cols-2 gap-3">
              <Link to="/rituals" className="bg-orange-50 border border-orange-200 p-3 rounded-2xl flex items-center gap-2 hover:bg-orange-100 transition-colors">
                <span className="material-symbols-outlined text-[#9d4300]">mosque</span>
                <div>
                  <p className="text-xs font-bold text-[#131b2e]">Ritual Guide</p>
                  <p className="text-[10px] text-slate-500 font-medium">Umrah & Haj Rites</p>
                </div>
              </Link>
              <Link to="/wallet" className="bg-slate-50 border border-slate-200 p-3 rounded-2xl flex items-center gap-2 hover:bg-slate-100 transition-colors">
                <span className="material-symbols-outlined text-[#131b2e]">folder_shared</span>
                <div>
                  <p className="text-xs font-bold text-[#131b2e]">Document Wallet</p>
                  <p className="text-[10px] text-slate-500 font-medium">Visas & Passports</p>
                </div>
              </Link>
            </div>

            {/* Booking Card 1 */}
            {bookings.length > 0 ? (
              bookings.map((booking) => (
                <div key={booking.id} className="bg-white rounded-2xl p-4 shadow-[0px_4px_20px_rgba(15,23,42,0.05)] border border-[#e0e3e5]">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-[#f2f4f6] flex items-center justify-center text-[#131b2e]">
                        <Building2 className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-bold text-base text-[#131b2e] font-['Plus_Jakarta_Sans']">{booking.packageName}</h3>
                        <p className="text-xs text-[#45464d]">{new Date(booking.bookingDate).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <span className="bg-[#6ffbbe] text-[#002113] font-semibold text-[11px] px-3 py-1 rounded-full flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Confirmed
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 mt-4">
                    <div className="bg-[#f7f9fb] p-3 rounded-lg border border-[#e0e3e5] flex items-center gap-3">
                      <Plane className="w-4 h-4 text-[#45464d]" />
                      <div>
                        <p className="text-[10px] font-semibold text-[#45464d]">Outbound Flight</p>
                        <p className="text-xs font-semibold text-[#131b2e]">SV 731 - 14:30</p>
                      </div>
                    </div>
                    <div className="bg-[#f7f9fb] p-3 rounded-lg border border-[#e0e3e5] flex items-center gap-3">
                      <Hotel className="w-4 h-4 text-[#45464d]" />
                      <div>
                        <p className="text-[10px] font-semibold text-[#45464d]">Accommodation</p>
                        <p className="text-xs font-semibold text-[#131b2e]">Fairmont Makkah</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-white rounded-2xl p-4 shadow-[0px_4px_20px_rgba(15,23,42,0.05)] border border-[#e0e3e5]">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-[#f2f4f6] flex items-center justify-center text-[#131b2e]">
                      <Building2 className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-base text-[#131b2e] font-['Plus_Jakarta_Sans']">Premium Umrah Package 2026</h3>
                      <p className="text-xs text-[#45464d]">Nov 12 - Nov 26, 2026</p>
                    </div>
                  </div>
                  <span className="bg-[#6ffbbe] text-[#002113] font-semibold text-[11px] px-3 py-1 rounded-full flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Confirmed
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 mt-4">
                  <div className="bg-[#f7f9fb] p-3 rounded-lg border border-[#e0e3e5] flex items-center gap-3">
                    <Plane className="w-4 h-4 text-[#45464d]" />
                    <div>
                      <p className="text-[10px] font-semibold text-[#45464d]">Outbound Flight</p>
                      <p className="text-xs font-semibold text-[#131b2e]">SV 731 - 14:30</p>
                    </div>
                  </div>
                  <div className="bg-[#f7f9fb] p-3 rounded-lg border border-[#e0e3e5] flex items-center gap-3">
                    <Hotel className="w-4 h-4 text-[#45464d]" />
                    <div>
                      <p className="text-[10px] font-semibold text-[#45464d]">Accommodation</p>
                      <p className="text-xs font-semibold text-[#131b2e]">Fairmont Makkah</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Booking Card 2: Visa status */}
            <div className="bg-white rounded-2xl p-4 shadow-[0px_4px_20px_rgba(15,23,42,0.05)] border border-[#e0e3e5] cursor-pointer" onClick={() => navigate('/visa-status')}>
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#f2f4f6] flex items-center justify-center text-[#131b2e]">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-[#131b2e] font-['Plus_Jakarta_Sans']">Saudi Business eVisa</h3>
                    <p className="text-xs text-[#45464d]">Application ID: #SA-8992-BX • <span className="text-[#9d4300] font-semibold underline">Track Journey</span></p>
                  </div>
                </div>
                <span className="bg-[#6ffbbe] text-[#002113] font-semibold text-[11px] px-3 py-1 rounded-full flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Approved
                </span>
              </div>
              <div className="mt-4 p-4 bg-[#f7f9fb] rounded-xl border border-dashed border-[#c6c6cd] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileText className="w-8 h-8 text-[#131b2e]" />
                  <div>
                    <p className="text-xs font-semibold text-[#131b2e]">Passport_Scan.pdf</p>
                    <p className="text-[10px] text-[#45464d]">Uploaded 2 days ago</p>
                  </div>
                </div>
                <button 
                  onClick={() => toast.info('Document preview open')}
                  className="text-[#9d4300] hover:text-[#fd761a] transition-colors"
                >
                  <Eye className="w-5 h-5" />
                </button>
              </div>
            </div>
          </section>

          {/* AI Travel Intelligence Section */}
          <section className="h-[420px]">
            <div className="bg-[#131b2e] rounded-3xl h-full flex flex-col overflow-hidden shadow-xl">
              <div className="p-4 bg-[#131b2e]/95 border-b border-white/10 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#9d4300] flex items-center justify-center">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white font-['Plus_Jakarta_Sans']">Travel Assistant</h3>
                  <p className="text-[10px] text-[#bec6e0]">AI-Powered Support</p>
                </div>
              </div>

              <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-3 bg-[#131b2e]/50">
                {messages.map((msg, idx) => (
                  <div 
                    key={idx}
                    className={`max-w-[85%] p-3.5 rounded-2xl text-xs font-medium ${
                      msg.sender === 'user' 
                        ? 'self-end bg-[#9d4300] text-white rounded-tr-sm' 
                        : 'self-start bg-[#565e74]/20 text-white rounded-tl-sm backdrop-blur-md'
                    }`}
                  >
                    {msg.text}
                  </div>
                ))}
              </div>

              <div className="p-3 bg-[#131b2e]/95 border-t border-white/10">
                <div className="relative">
                  <input 
                    className="w-full bg-[#2d3133]/50 border-none rounded-full py-2.5 pl-4 pr-10 text-xs text-white placeholder:text-[#7c839b] focus:ring-2 focus:ring-[#9d4300] outline-none" 
                    placeholder="Ask about requirements, flights..." 
                    type="text"
                    value={chatMessage}
                    onChange={(e) => setChatMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  />
                  <button 
                    onClick={handleSendMessage}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 bg-[#9d4300] rounded-full flex items-center justify-center text-white hover:bg-[#fd761a] transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* BottomNavBar */}
      <nav className="fixed bottom-4 left-4 right-4 z-50 flex justify-around items-center h-16 px-4 bg-[#131b2e]/95 backdrop-blur-md shadow-xl rounded-full">
        <Link to="/" className="flex flex-col items-center justify-center text-[#7c839b] hover:text-[#fd761a] transition-all">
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
        <Link to="/profile" className="flex flex-col items-center justify-center text-[#fd761a] scale-110 transition-all">
          <Ticket className="w-5 h-5" />
          <span className="text-[10px] mt-1 font-semibold">Portal</span>
        </Link>
      </nav>
    </div>
  );
}
