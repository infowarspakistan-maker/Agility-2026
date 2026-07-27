import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  CheckCircle2, 
  Check, 
  FileCheck, 
  Plane, 
  Eye, 
  Download, 
  Headphones, 
  Sparkles 
} from 'lucide-react';
import { useToast } from '@/src/components/layout/ToastContext';

export default function VisaTracking() {
  const navigate = useNavigate();
  const toast = useToast();

  const handleViewVisa = () => {
    toast.info('Opening Digital Umrah eVisa PDF...');
  };

  const handleDownloadReceipt = () => {
    toast.success('Payment & Visa Receipt Downloaded!');
  };

  return (
    <div className="min-h-screen bg-[#f7f9fb] text-[#191c1e] pb-28">
      {/* Top App Bar */}
      <header className="sticky top-0 z-50 flex justify-between items-center px-5 h-14 bg-white/90 backdrop-blur-xl border-b border-[#e0e3e5] shadow-sm">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full hover:bg-slate-100 transition-colors">
            <ArrowLeft className="w-5 h-5 text-[#131b2e]" />
          </button>
          <div className="flex flex-col">
            <h1 className="font-bold text-base text-[#131b2e] font-['Plus_Jakarta_Sans']">Visa Status</h1>
            <span className="text-[11px] font-semibold text-[#45464d]">App #UM-9921</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-md mx-auto px-5 pt-6 space-y-6">
        {/* Status Summary Card */}
        <section className="bg-white rounded-[32px] p-6 shadow-md border border-[#e0e3e5] flex flex-col items-center text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[#6ffbbe]/20 to-transparent pointer-events-none" />
          <div className="w-20 h-20 bg-[#6ffbbe] rounded-full flex items-center justify-center mb-4 shadow-lg shadow-[#6ffbbe]/30 relative z-10">
            <CheckCircle2 className="w-10 h-10 text-[#002113]" />
          </div>
          <h2 className="text-2xl font-extrabold text-[#131b2e] font-['Plus_Jakarta_Sans'] mb-1 relative z-10">
            Visa Approved
          </h2>
          <p className="text-xs text-[#45464d] font-medium relative z-10">
            Your Umrah e-Visa has been successfully issued by the Ministry of Hajj & Umrah.
          </p>
        </section>

        {/* Timeline Tracking Section */}
        <section className="bg-white rounded-[32px] p-6 shadow-md border border-[#e0e3e5]">
          <h3 className="font-bold text-base text-[#131b2e] font-['Plus_Jakarta_Sans'] mb-6">Tracking Journey</h3>

          <div className="relative pl-6 border-l-2 border-[#c6c6cd] space-y-8">
            {/* Step 1: Completed */}
            <div className="relative">
              <div className="absolute -left-[33px] top-0.5 w-6 h-6 bg-[#fd761a] text-white rounded-full flex items-center justify-center ring-4 ring-white border border-white">
                <Check className="w-3.5 h-3.5" />
              </div>
              <div>
                <h4 className="font-bold text-xs text-[#131b2e]">Application Submitted</h4>
                <p className="text-[11px] font-semibold text-[#45464d] mt-0.5">Oct 12, 10:45 AM</p>
              </div>
            </div>

            {/* Step 2: Completed */}
            <div className="relative">
              <div className="absolute -left-[33px] top-0.5 w-6 h-6 bg-[#fd761a] text-white rounded-full flex items-center justify-center ring-4 ring-white border border-white">
                <Check className="w-3.5 h-3.5" />
              </div>
              <div>
                <h4 className="font-bold text-xs text-[#131b2e]">Document Verification</h4>
                <p className="text-[11px] font-semibold text-[#45464d] mt-0.5">Oct 13, 02:15 PM</p>
              </div>
            </div>

            {/* Step 3: Completed */}
            <div className="relative">
              <div className="absolute -left-[33px] top-0.5 w-6 h-6 bg-[#fd761a] text-white rounded-full flex items-center justify-center ring-4 ring-white border border-white">
                <Check className="w-3.5 h-3.5" />
              </div>
              <div>
                <h4 className="font-bold text-xs text-[#131b2e]">Embassy Processing</h4>
                <p className="text-[11px] font-semibold text-[#45464d] mt-0.5">Oct 15, 09:00 AM</p>
              </div>
            </div>

            {/* Step 4: Current */}
            <div className="relative">
              <div className="absolute -left-[37px] -top-1 w-8 h-8 bg-[#6ffbbe] rounded-full flex items-center justify-center ring-4 ring-white shadow-md border border-emerald-300 animate-pulse">
                <FileCheck className="w-4 h-4 text-[#002113]" />
              </div>
              <div>
                <h4 className="font-extrabold text-sm text-[#131b2e]">Visa Approved</h4>
                <p className="text-[11px] font-semibold text-[#005236] mt-0.5">Current Status • Oct 17, 11:30 AM</p>
              </div>
            </div>

            {/* Step 5: Upcoming */}
            <div className="relative">
              <div className="absolute -left-[33px] top-0.5 w-6 h-6 bg-[#e0e3e5] text-[#76777d] rounded-full flex items-center justify-center ring-4 ring-white border border-slate-300">
                <Plane className="w-3.5 h-3.5" />
              </div>
              <div>
                <h4 className="font-semibold text-xs text-[#76777d]">Passport Ready for Departure</h4>
                <p className="text-[11px] font-semibold text-[#76777d] mt-0.5">Upcoming</p>
              </div>
            </div>
          </div>
        </section>

        {/* Actions */}
        <section className="flex flex-col gap-3">
          <button 
            onClick={handleViewVisa}
            className="w-full bg-[#9d4300] hover:bg-[#fd761a] text-white font-bold text-xs h-12 rounded-2xl flex items-center justify-center gap-2 shadow-md transition-colors"
          >
            <Eye className="w-4 h-4" /> View Digital Visa
          </button>
          <button 
            onClick={handleDownloadReceipt}
            className="w-full bg-white border-2 border-[#c6c6cd] text-[#131b2e] font-bold text-xs h-12 rounded-2xl flex items-center justify-center gap-2 hover:bg-slate-50 transition-colors shadow-sm"
          >
            <Download className="w-4 h-4" /> Download Receipt
          </button>
        </section>

        {/* Support Section */}
        <section className="flex flex-col items-center text-center pt-2">
          <p className="text-xs font-semibold text-[#45464d] mb-1">Need Assistance?</p>
          <button 
            onClick={() => navigate('/assistant')}
            className="flex items-center gap-1.5 text-[#131b2e] font-bold text-xs hover:text-[#fd761a] transition-colors"
          >
            <Headphones className="w-4 h-4 text-[#fd761a]" /> Chat with AI Assistant
          </button>
        </section>
      </main>
    </div>
  );
}
