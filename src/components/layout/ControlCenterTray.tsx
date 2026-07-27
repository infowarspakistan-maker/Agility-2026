import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  SlidersHorizontal, 
  X, 
  Smartphone, 
  Monitor, 
  MessageCircle, 
  Bot, 
  Phone, 
  BookOpen, 
  FolderOpen, 
  Plane, 
  FileCheck, 
  HelpCircle, 
  Shield, 
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { useDeviceView } from '@/src/context/DeviceViewContext';

export default function ControlCenterTray() {
  const [isOpen, setIsOpen] = useState(false);
  const { isMobileView, toggleDeviceView } = useDeviceView();
  const trayRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Close tray on window resize or orientation change to prevent layout glitches
  useEffect(() => {
    const handleResize = () => {
      if (isOpen) {
        setIsOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, [isOpen]);

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const openWhatsApp = () => {
    window.open('https://wa.me/923154256263?text=As-salam-alaikum%20Agility%20Travels!%20I%20would%20like%20to%20get%20more%20information.', '_blank', 'noopener,noreferrer');
    setIsOpen(false);
  };

  return (
    <>
      {/* 1. Single Floating Action Trigger Button (Max 44x44px) */}
      <button
        id="btn-control-center-trigger"
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-20 right-4 lg:bottom-8 lg:right-8 z-[9990] w-11 h-11 bg-slate-900/90 hover:bg-slate-900 text-white rounded-full shadow-2xl border border-white/20 backdrop-blur-md flex items-center justify-center transition-all duration-300 hover:scale-105 active:scale-95 group cursor-pointer"
        aria-label="Open Control Center & Settings"
        title="Quick Controls & Support Tray"
      >
        <div className="relative flex items-center justify-center">
          {isOpen ? (
            <X className="w-5 h-5 text-orange-400" />
          ) : (
            <SlidersHorizontal className="w-5 h-5 text-slate-100 group-hover:text-orange-400 transition-colors" />
          )}
          {!isOpen && (
            <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-orange-500 rounded-full border-2 border-slate-900 animate-pulse" />
          )}
        </div>
      </button>

      {/* 2. Backdrop Overlay */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[9995] transition-opacity duration-300 animate-fade-in"
          aria-hidden="true"
        />
      )}

      {/* 3. Retractable Side Tray Drawer */}
      <div
        ref={trayRef}
        className={`fixed top-0 right-0 bottom-0 z-[9999] w-[280px] sm:w-[340px] max-w-[85vw] bg-white text-slate-900 shadow-2xl flex flex-col border-l border-slate-200 transition-transform duration-300 ease-out transform ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-label="Control Tray Panel"
      >
        {/* Tray Header */}
        <div className="p-4 sm:p-5 bg-[#131b2e] text-white flex items-center justify-between border-b border-white/10 shrink-0">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center border border-orange-500/30">
              <SlidersHorizontal className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm font-['Plus_Jakarta_Sans'] text-white">Control Center</h3>
              <p className="text-[10px] text-slate-300 font-medium">Quick Settings & Support</p>
            </div>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
            aria-label="Close Tray"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tray Body Content (Scrollable) */}
        <div className="flex-grow overflow-y-auto p-4 space-y-5 custom-scrollbar text-xs">
          {/* SECTION 1: View-Mode Toggle Switch */}
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 space-y-2.5">
            <div className="flex justify-between items-center">
              <div>
                <h4 className="font-bold text-slate-900 text-xs font-['Plus_Jakarta_Sans']">Display View Mode</h4>
                <p className="text-[10px] text-slate-500 font-medium">Switch UI viewport simulation</p>
              </div>
              <span className="text-[9px] font-bold uppercase tracking-wider bg-orange-100 text-orange-800 px-2 py-0.5 rounded-full">
                {isMobileView ? 'Mobile' : 'Desktop'}
              </span>
            </div>

            {/* Compact Segmented Control Slider */}
            <div className="bg-slate-200/80 p-1 rounded-xl flex items-center gap-1 border border-slate-300/60">
              <button
                onClick={() => {
                  if (!isMobileView) toggleDeviceView();
                }}
                className={`flex-1 py-2 px-3 rounded-lg font-bold text-[11px] flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  isMobileView
                    ? 'bg-[#0055A4] text-white shadow-md'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/50'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Mobile</span>
              </button>
              <button
                onClick={() => {
                  if (isMobileView) toggleDeviceView();
                }}
                className={`flex-1 py-2 px-3 rounded-lg font-bold text-[11px] flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  !isMobileView
                    ? 'bg-[#0055A4] text-white shadow-md'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/50'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>Desktop</span>
              </button>
            </div>
          </div>

          {/* SECTION 2: Consolidated Support & Chat Hub */}
          <div className="space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block px-1">
              Live Support & Assistance
            </span>

            {/* Single Consolidated WhatsApp Button */}
            <button
              onClick={openWhatsApp}
              className="w-full p-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl shadow-sm transition-all flex items-center justify-between group cursor-pointer"
            >
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
                  <MessageCircle className="w-4 h-4 text-white" />
                </div>
                <div className="text-left">
                  <h5 className="font-bold text-xs leading-tight">WhatsApp Support</h5>
                  <p className="text-[10px] text-emerald-100 font-medium">Direct line to expert desk</p>
                </div>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-emerald-200 group-hover:translate-x-0.5 transition-transform" />
            </button>

            {/* AI Assistant Button */}
            <button
              onClick={() => {
                navigate('/assistant');
                setIsOpen(false);
              }}
              className="w-full p-3 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl shadow-sm transition-all flex items-center justify-between group cursor-pointer"
            >
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <h5 className="font-bold text-xs leading-tight">AI Travel Assistant</h5>
                  <p className="text-[10px] text-slate-300 font-medium">Instant answers & status</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
            </button>

            {/* Direct Call Button */}
            <a
              href="tel:03154256263"
              onClick={() => setIsOpen(false)}
              className="w-full p-3 bg-white hover:bg-slate-50 border border-slate-200 rounded-2xl transition-all flex items-center justify-between group text-slate-800"
            >
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
                  <Phone className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <h5 className="font-bold text-xs leading-tight">Call Helpline</h5>
                  <p className="text-[10px] text-slate-500 font-medium">0315 425 6263</p>
                </div>
              </div>
              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">24/7</span>
            </a>
          </div>

          {/* SECTION 3: Quick Pilgrim & Portal Tools */}
          <div className="space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block px-1">
              Pilgrim Portal Tools
            </span>

            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/rituals"
                onClick={() => setIsOpen(false)}
                className="p-3 bg-orange-50/60 hover:bg-orange-100/80 border border-orange-200/80 rounded-2xl transition-all flex flex-col justify-between space-y-2"
              >
                <div className="w-7 h-7 rounded-lg bg-orange-500/20 text-orange-700 flex items-center justify-center">
                  <BookOpen className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h6 className="font-bold text-slate-900 text-[11px] leading-tight">Ritual Guide</h6>
                  <p className="text-[9px] text-slate-500 font-medium">Umrah & Haj</p>
                </div>
              </Link>

              <Link
                to="/wallet"
                onClick={() => setIsOpen(false)}
                className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200/80 rounded-2xl transition-all flex flex-col justify-between space-y-2"
              >
                <div className="w-7 h-7 rounded-lg bg-slate-200 text-slate-700 flex items-center justify-center">
                  <FolderOpen className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h6 className="font-bold text-slate-900 text-[11px] leading-tight">Document Wallet</h6>
                  <p className="text-[9px] text-slate-500 font-medium">Visas & Passports</p>
                </div>
              </Link>

              <Link
                to="/trip"
                onClick={() => setIsOpen(false)}
                className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200/80 rounded-2xl transition-all flex flex-col justify-between space-y-2"
              >
                <div className="w-7 h-7 rounded-lg bg-slate-200 text-slate-700 flex items-center justify-center">
                  <Plane className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h6 className="font-bold text-slate-900 text-[11px] leading-tight">My Itinerary</h6>
                  <p className="text-[9px] text-slate-500 font-medium">Flight & Hotel</p>
                </div>
              </Link>

              <Link
                to="/visa-status"
                onClick={() => setIsOpen(false)}
                className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200/80 rounded-2xl transition-all flex flex-col justify-between space-y-2"
              >
                <div className="w-7 h-7 rounded-lg bg-slate-200 text-slate-700 flex items-center justify-center">
                  <FileCheck className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h6 className="font-bold text-slate-900 text-[11px] leading-tight">Visa Tracker</h6>
                  <p className="text-[9px] text-slate-500 font-medium">Application Status</p>
                </div>
              </Link>
            </div>
          </div>
        </div>

        {/* Tray Footer Links */}
        <div className="p-3.5 bg-slate-50 border-t border-slate-200 shrink-0 flex items-center justify-around text-[10px] font-semibold text-slate-500">
          <Link to="/contact" onClick={() => setIsOpen(false)} className="hover:text-slate-900 flex items-center gap-1">
            <Phone className="w-3 h-3" /> Contact
          </Link>
          <span>•</span>
          <Link to="/faq" onClick={() => setIsOpen(false)} className="hover:text-slate-900 flex items-center gap-1">
            <HelpCircle className="w-3 h-3" /> FAQ
          </Link>
          <span>•</span>
          <Link to="/contact" onClick={() => setIsOpen(false)} className="hover:text-slate-900 flex items-center gap-1">
            <Shield className="w-3 h-3" /> Privacy
          </Link>
        </div>
      </div>
    </>
  );
}
