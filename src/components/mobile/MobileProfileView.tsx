import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Search,
  Star,
  Building2,
  CheckCircle2,
  Plane,
  Hotel,
  FileText,
  Eye,
  Bot,
  Send,
  Home as HomeIcon,
  Compass,
  Ticket,
  AlertTriangle,
  Upload
} from 'lucide-react';
import { Booking, UserProfile, VisaRequest } from '@/src/types';
import { useToast } from '@/src/components/layout/ToastContext';
import { NeumorphicCornerContours } from '@/src/components/ui/NeumorphicDecor';
import { evaluateVisaDocuments } from '@/src/lib/visaRequirements';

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

  const activeVisa = visaRequests[0];

  return (
    <div className="bg-[#E6ECF2] text-[#111827] font-sans min-h-screen pt-14 pb-28 relative overflow-x-hidden">
      <NeumorphicCornerContours />

      {/* TopAppBar (Mobile) */}
      <header className="fixed top-0 left-0 right-0 z-50 flex justify-between items-center px-5 h-14 bg-[#0F172A]/95 backdrop-blur-xl border-b border-white/10 shadow-md text-white">
        <div className="flex items-center gap-2.5">
          <User className="w-5 h-5 text-[#FB923C]" />
          <span className="font-bold text-lg text-white font-['Plus_Jakarta_Sans']">Agility Travels</span>
        </div>
        <button
          onClick={() => navigate('/packages/all')}
          className="w-11 h-11 flex items-center justify-center rounded-full hover:bg-white/10 text-white cursor-pointer"
          aria-label="Explore packages"
        >
          <Search className="w-5 h-5" />
        </button>
      </header>

      {/* Main Content */}
      <main className="p-5 max-w-7xl mx-auto space-y-6 relative z-10">
        {/* Welcome Banner */}
        <section className="neu-surface-lg p-1.5 rounded-[30px]">
          <div className="relative rounded-[24px] overflow-hidden h-60 flex items-end p-5 bg-[#0F172A]">
            <div className="absolute inset-0 z-0">
              <img
                alt="Mecca Kaaba"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
                src="https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=800"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-[#0F172A]/60 to-transparent" />
            </div>
            <div className="relative z-10 w-full flex justify-between items-end">
              <div>
                <h1 className="font-extrabold text-2xl text-white font-['Plus_Jakarta_Sans'] mb-2">
                  Welcome Back, {profile?.displayName || 'Tariq'}
                </h1>
                <div className="inline-flex items-center gap-2 bg-[#EA580C] px-3 py-1 rounded-full shadow-sm">
                  <Star className="w-3.5 h-3.5 text-white fill-current" />
                  <span className="text-[11px] font-bold text-white uppercase tracking-wider">Gold Tier Traveler</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-6">
          {/* Active Bookings Tab */}
          <section className="space-y-5">
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-xl text-[#111827] font-['Plus_Jakarta_Sans']">Active Itineraries</h2>
              <button
                onClick={() => navigate('/trip')}
                className="text-[#C2410C] font-bold text-xs hover:underline py-1 cursor-pointer"
              >
                View Full Itinerary
              </button>
            </div>

            {/* Quick Portal Navigation Grid */}
            <div className="grid grid-cols-2 gap-3.5">
              <Link to="/rituals" className="neu-btn p-3.5 rounded-2xl flex items-center gap-2.5 min-h-[64px]">
                <div className="w-10 h-10 rounded-xl neu-inset-sm flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[#EA580C]">mosque</span>
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#111827] truncate">Ritual Guide</p>
                  <p className="text-[10px] text-[#475569] font-medium truncate">Umrah & Haj Rites</p>
                </div>
              </Link>
              <Link to="/wallet" className="neu-btn p-3.5 rounded-2xl flex items-center gap-2.5 min-h-[64px]">
                <div className="w-10 h-10 rounded-xl neu-inset-sm flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[#0F172A]">folder_shared</span>
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#111827] truncate">Document Wallet</p>
                  <p className="text-[10px] text-[#475569] font-medium truncate">Visas &amp; Passports</p>
                </div>
              </Link>
              <Link to="/visa-application?type=umrah" className="neu-orange-btn p-3.5 rounded-2xl flex items-center gap-2.5 min-h-[60px] text-white">
                <div className="min-w-0">
                  <p className="text-xs font-extrabold truncate">Apply Umrah Visa</p>
                  <p className="text-[10px] text-orange-100 font-semibold truncate">Priority • Passport + White Photo</p>
                </div>
              </Link>
              <Link to="/visa-application?type=uae" className="neu-btn p-3.5 rounded-2xl flex items-center gap-2.5 min-h-[60px]">
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-[#111827] truncate">Apply UAE / Dubai</p>
                  <p className="text-[10px] text-[#475569] font-semibold truncate">30 / 60 Days Express</p>
                </div>
              </Link>
            </div>

            {/* Booking Cards */}
            {bookings.length > 0 ? (
              bookings.map((booking) => (
                <div key={booking.id} className="neu-surface rounded-[24px] p-4">
                  <div className="flex justify-between items-start mb-4 gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-2xl neu-inset-sm flex items-center justify-center text-[#0F172A] shrink-0">
                        <Building2 className="w-6 h-6 text-[#EA580C]" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-base text-[#111827] font-['Plus_Jakarta_Sans'] truncate">{booking.packageName}</h3>
                        <p className="text-xs text-[#475569] tabular-nums">{new Date(booking.bookingDate).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <span className="bg-[#10B981]/15 text-[#065F46] border border-[#10B981]/30 font-bold text-[11px] px-3 py-1 rounded-full flex items-center gap-1 shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Confirmed
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 mt-3">
                    <div className="neu-inset-sm p-3 rounded-xl flex items-center gap-2.5">
                      <Plane className="w-4 h-4 text-[#EA580C] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold text-[#475569]">Outbound Flight</p>
                        <p className="text-xs font-bold text-[#111827] truncate">SV 731 - 14:30</p>
                      </div>
                    </div>
                    <div className="neu-inset-sm p-3 rounded-xl flex items-center gap-2.5">
                      <Hotel className="w-4 h-4 text-[#EA580C] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold text-[#475569]">Accommodation</p>
                        <p className="text-xs font-bold text-[#111827] truncate">Fairmont Makkah</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="neu-surface rounded-[24px] p-4">
                <div className="flex justify-between items-start mb-4 gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-2xl neu-inset-sm flex items-center justify-center text-[#0F172A] shrink-0">
                      <Building2 className="w-6 h-6 text-[#EA580C]" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-base text-[#111827] font-['Plus_Jakarta_Sans'] truncate">Premium Umrah Package 2026</h3>
                      <p className="text-xs text-[#475569] tabular-nums">Nov 12 - Nov 26, 2026</p>
                    </div>
                  </div>
                  <span className="bg-[#10B981]/15 text-[#065F46] border border-[#10B981]/30 font-bold text-[11px] px-3 py-1 rounded-full flex items-center gap-1 shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Confirmed
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 mt-3">
                  <div className="neu-inset-sm p-3 rounded-xl flex items-center gap-2.5">
                    <Plane className="w-4 h-4 text-[#EA580C] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold text-[#475569]">Outbound Flight</p>
                      <p className="text-xs font-bold text-[#111827] truncate">SV 731 - 14:30</p>
                    </div>
                  </div>
                  <div className="neu-inset-sm p-3 rounded-xl flex items-center gap-2.5">
                    <Hotel className="w-4 h-4 text-[#EA580C] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold text-[#475569]">Accommodation</p>
                      <p className="text-xs font-bold text-[#111827] truncate">Fairmont Makkah</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Visa Status Card */}
            {activeVisa ? (() => {
              const docEval = evaluateVisaDocuments(activeVisa.visaType, {
                passportCopyUrl: activeVisa.passportCopyUrl || profile?.passportCopyUrl,
                photoWhiteBgUrl: activeVisa.photoWhiteBgUrl || profile?.photoWhiteBgUrl,
                idCardUrl: activeVisa.idCardUrl || profile?.idCardUrl,
                vaccinationCertUrl: activeVisa.vaccinationCertUrl || profile?.vaccinationCertUrl,
                bankStatementUrl: activeVisa.bankStatementUrl || profile?.bankStatementUrl,
                employmentLetterUrl: activeVisa.employmentLetterUrl || profile?.employmentLetterUrl,
                educationDegreeUrl: activeVisa.educationDegreeUrl || profile?.educationDegreeUrl,
              });
              const previewUrl =
                activeVisa.passportCopyUrl ||
                profile?.passportCopyUrl ||
                activeVisa.photoWhiteBgUrl ||
                profile?.photoWhiteBgUrl;

              return (
                <div
                  className="neu-surface rounded-[24px] p-4 cursor-pointer"
                  onClick={() => navigate('/visa-status')}
                >
                  <div className="flex justify-between items-start mb-3 gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-2xl neu-inset-sm flex items-center justify-center text-[#0F172A] shrink-0">
                        <FileText className="w-6 h-6 text-[#EA580C]" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-base text-[#111827] font-['Plus_Jakarta_Sans'] truncate">
                          {activeVisa.visaType}
                        </h3>
                        <p className="text-xs text-[#475569]">
                          #{activeVisa.id.slice(0, 8).toUpperCase()} •{' '}
                          <span className="text-[#C2410C] font-bold underline">Track &amp; Upload</span>
                        </p>
                      </div>
                    </div>
                    <span className="bg-[#10B981]/15 text-[#065F46] border border-[#10B981]/30 font-bold text-[11px] px-3 py-1 rounded-full flex items-center gap-1 shrink-0 capitalize">
                      <CheckCircle2 className="w-3.5 h-3.5" /> {activeVisa.status}
                    </span>
                  </div>

                  {!docEval.isComplete && (
                    <div className="mb-3 p-3 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-2 text-xs text-amber-950">
                      <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-extrabold">Missing Required Docs:</p>
                        <p className="text-[11px] font-medium">
                          {docEval.missingRequired.map((m) => m.label).join(', ')}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="mt-2 p-3.5 neu-inset rounded-2xl flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <FileText className="w-6 h-6 text-[#0F172A] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#111827] truncate">
                          {docEval.uploadedRequiredCount}/{docEval.totalRequiredCount} Required Docs Ready
                        </p>
                        <p className="text-[10px] text-[#475569] truncate">
                          {docEval.isComplete ? 'Tap to track embassy milestone' : 'Tap to upload Passport / White-BG Photo'}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (previewUrl) {
                          window.open(previewUrl, '_blank', 'noopener,noreferrer');
                        } else {
                          navigate('/visa-status');
                        }
                      }}
                      className="w-11 h-11 rounded-xl neu-btn flex items-center justify-center text-[#EA580C] cursor-pointer shrink-0"
                      aria-label={previewUrl ? 'Preview uploaded document' : 'Upload missing documents'}
                    >
                      {previewUrl ? <Eye className="w-5 h-5" /> : <Upload className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
              );
            })() : (
              <div className="neu-surface rounded-[24px] p-5 flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-sm text-[#111827]">Need Umrah or UAE Visa?</h3>
                  <p className="text-xs text-[#475569] mt-0.5">Upload passport scan &amp; 1 white-bg picture online.</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/visa-application?type=umrah')}
                  className="neu-orange-btn px-4 py-2.5 rounded-full text-xs font-extrabold text-white shrink-0 cursor-pointer"
                >
                  Apply Now
                </button>
              </div>
            )}
          </section>

          {/* AI Travel Intelligence Section */}
          <section className="h-[420px]">
            <div className="neu-dark-panel rounded-[28px] h-full flex flex-col overflow-hidden">
              <div className="p-4 border-b border-white/10 flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl neu-orange-btn flex items-center justify-center">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white font-['Plus_Jakarta_Sans']">Travel Assistant</h3>
                  <p className="text-[11px] text-slate-300">AI-Powered Support</p>
                </div>
              </div>

              <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-3">
                {messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`max-w-[85%] p-3.5 rounded-2xl text-xs font-medium leading-relaxed ${
                      msg.sender === 'user'
                        ? 'self-end neu-orange-btn text-white rounded-tr-sm'
                        : 'self-start neu-dark-card text-slate-100 rounded-tl-sm'
                    }`}
                  >
                    {msg.text}
                  </div>
                ))}
              </div>

              <div className="p-3 border-t border-white/10">
                <div className="relative">
                  <input
                    className="w-full neu-dark-inset rounded-full py-3 pl-4 pr-12 text-xs text-white placeholder:text-slate-400 focus:ring-2 focus:ring-[#F97316] outline-none"
                    placeholder="Ask about requirements, flights..."
                    type="text"
                    value={chatMessage}
                    onChange={(e) => setChatMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  />
                  <button
                    onClick={handleSendMessage}
                    aria-label="Send message"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 neu-orange-btn rounded-full flex items-center justify-center text-white cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* BottomNavBar */}
      <nav className="fixed bottom-4 left-4 right-4 z-50 flex justify-around items-center h-16 px-4 neu-dark-panel rounded-full">
        <Link to="/" className="flex flex-col items-center justify-center text-slate-300 hover:text-[#FB923C] transition-colors min-w-[44px] min-h-[44px]">
          <HomeIcon className="w-5 h-5" />
          <span className="text-[10px] mt-1 font-semibold">Home</span>
        </Link>
        <Link to="/packages/all" className="flex flex-col items-center justify-center text-slate-300 hover:text-[#FB923C] transition-colors min-w-[44px] min-h-[44px]">
          <Compass className="w-5 h-5" />
          <span className="text-[10px] mt-1 font-semibold">Explore</span>
        </Link>
        <Link to="/profile" className="flex flex-col items-center justify-center text-slate-300 hover:text-[#FB923C] transition-colors min-w-[44px] min-h-[44px]">
          <Bot className="w-5 h-5" />
          <span className="text-[10px] mt-1 font-semibold">Assistant</span>
        </Link>
        <Link to="/profile" className="flex flex-col items-center justify-center text-[#FB923C] min-w-[44px] min-h-[44px]">
          <Ticket className="w-5 h-5" />
          <span className="text-[10px] mt-1 font-bold">Portal</span>
        </Link>
      </nav>
    </div>
  );
}
