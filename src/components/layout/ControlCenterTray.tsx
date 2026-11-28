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
  Wallet,
  Plane,
  SearchCheck,
} from 'lucide-react';
import { useDeviceView } from '@/src/context/DeviceViewContext';

export default function ControlCenterTray() {
  const [isOpen, setIsOpen] = useState(false);
  const { isMobileView, toggleDeviceView } = useDeviceView();
  const trayRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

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
    window.open(
      'https://wa.me/923154256263?text=As-salam-alaikum%20Agility%20Travels!%20I%20would%20like%20to%20get%20more%20information.',
      '_blank',
      'noopener,noreferrer'
    );
    setIsOpen(false);
  };

  return (
    <>
      {/* Floating Action Trigger Button */}
      <button
        id="btn-control-center-trigger"
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-24 right-4 lg:bottom-8 lg:right-8 z-[9990] w-12 h-12 rounded-full neu-dark-panel text-white flex items-center justify-center transition-transform duration-200 hover:scale-105 active:scale-95 cursor-pointer"
        aria-label="Open Control Center & Settings"
        title="Quick Controls & Support Tray"
      >
        {isOpen ? (
          <X className="w-5 h-5 text-[#F97316]" />
        ) : (
          <SlidersHorizontal className="w-5 h-5 text-white" />
        )}
      </button>

      {/* Backdrop Overlay */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm z-[9995] transition-opacity duration-300"
          aria-hidden="true"
        />
      )}

      {/* Neumorphic Control Center Drawer (matching reference image_51d58333) */}
      <div
        ref={trayRef}
        className={`fixed top-4 right-4 bottom-4 z-[9999] w-[320px] sm:w-[370px] max-w-[calc(100vw-2rem)] bg-[#E6ECF2] text-[#1E293B] rounded-[28px] shadow-2xl border border-white/70 overflow-hidden flex flex-col transition-transform duration-300 ease-out transform ${
          isOpen ? 'translate-x-0' : 'translate-x-[120%]'
        }`}
        aria-label="Control Tray Panel"
      >
        {/* Dark Navy Header Bar */}
        <div className="px-5 py-4 bg-[#111827] text-white flex items-center justify-between shrink-0">
          <h3 className="font-bold text-sm text-slate-200 tracking-tight">
            Control Center - Quick Settings & Support
          </h3>
          <button
            onClick={() => setIsOpen(false)}
            className="w-8 h-8 rounded-full bg-slate-700/70 hover:bg-slate-600 text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close Tray"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Neumorphic Body */}
        <div className="flex-grow overflow-y-auto p-5 space-y-6 no-scrollbar">
          {/* SECTION 1: Display View Mode */}
          <div className="neu-surface rounded-2xl p-4 space-y-3">
            <h4 className="font-bold text-[#111827] text-sm">Display View Mode</h4>
            <div className="neu-inset p-1.5 rounded-full flex items-center gap-1.5">
              <button
                onClick={() => {
                  if (!isMobileView) toggleDeviceView();
                }}
                className={`flex-1 py-2.5 px-3 rounded-full font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  isMobileView
                    ? 'bg-[#0077FF] text-white shadow-[0_4px_12px_rgba(0,119,255,0.4)]'
                    : 'text-[#1E293B] hover:text-[#111827]'
                }`}
              >
                <Smartphone className="w-4 h-4" />
                <span>Mobile</span>
              </button>
              <button
                onClick={() => {
                  if (isMobileView) toggleDeviceView();
                }}
                className={`flex-1 py-2.5 px-3 rounded-full font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  !isMobileView
                    ? 'bg-[#0077FF] text-white shadow-[0_4px_12px_rgba(0,119,255,0.4)]'
                    : 'text-[#1E293B] hover:text-[#111827]'
                }`}
              >
                <Monitor className="w-4 h-4" />
                <span>Desktop</span>
              </button>
            </div>
          </div>

          {/* SECTION 2: Live Support & Assistance */}
          <div className="space-y-3">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#111827] block px-1">
              Live Support & Assistance
            </span>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={openWhatsApp}
                className="py-3 px-3 rounded-2xl bg-gradient-to-br from-[#22C55E] to-[#16A34A] text-white font-bold text-xs shadow-[0_6px_16px_rgba(22,163,74,0.3)] hover:brightness-105 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span className="truncate">WhatsApp</span>
              </button>

              <button
                onClick={() => {
                  navigate('/assistant');
                  setIsOpen(false);
                }}
                className="py-3 px-3 rounded-2xl bg-gradient-to-br from-[#0F172A] to-[#1E3A8A] text-white font-bold text-xs shadow-[0_6px_16px_rgba(15,23,42,0.28)] hover:brightness-110 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Bot className="w-4 h-4 shrink-0" />
                <span className="truncate">AI Assistant</span>
              </button>
            </div>

            <a
              href="tel:03154256263"
              onClick={() => setIsOpen(false)}
              className="w-full p-3.5 neu-btn rounded-2xl flex items-center justify-between text-[#111827]"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl neu-inset-sm flex items-center justify-center text-[#111827]">
                  <Phone className="w-4 h-4" />
                </div>
                <span className="font-bold text-xs">Call Helpline 0315 425 6263</span>
              </div>
              <span className="text-[10px] font-bold text-white bg-[#22C55E] px-2.5 py-1 rounded-full shadow-sm">
                24/7
              </span>
            </a>
          </div>

          {/* SECTION 3: Pilgrim Portal Tools */}
          <div className="space-y-3">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#111827] block px-1">
              Pilgrim Portal Tools
            </span>

            <div className="grid grid-cols-2 gap-3">
              <Link
                to="/rituals"
                onClick={() => setIsOpen(false)}
                className="p-3.5 neu-btn rounded-2xl flex items-center justify-between gap-2"
              >
                <div>
                  <h6 className="font-bold text-[#111827] text-xs leading-tight">Ritual Guide</h6>
                  <p className="text-[10px] text-slate-500 mt-1 leading-snug">Step-by-step Umrah & Haj</p>
                </div>
                <BookOpen className="w-6 h-6 text-[#1E293B] shrink-0" />
              </Link>

              <Link
                to="/wallet"
                onClick={() => setIsOpen(false)}
                className="p-3.5 neu-btn rounded-2xl flex items-center justify-between gap-2"
              >
                <div>
                  <h6 className="font-bold text-[#111827] text-xs leading-tight">Document Wallet</h6>
                  <p className="text-[10px] text-slate-500 mt-1 leading-snug">Visas, passports & tickets</p>
                </div>
                <Wallet className="w-6 h-6 text-[#1E293B] shrink-0" />
              </Link>

              <Link
                to="/trip"
                onClick={() => setIsOpen(false)}
                className="p-3.5 neu-btn rounded-2xl flex items-center justify-between gap-2"
              >
                <div>
                  <h6 className="font-bold text-[#111827] text-xs leading-tight">My Itinerary</h6>
                  <p className="text-[10px] text-slate-500 mt-1 leading-snug">Flights, hotels & schedule</p>
                </div>
                <Plane className="w-6 h-6 text-[#1E293B] shrink-0" />
              </Link>

              <Link
                to="/visa-status"
                onClick={() => setIsOpen(false)}
                className="p-3.5 neu-btn rounded-2xl flex items-center justify-between gap-2"
              >
                <div>
                  <h6 className="font-bold text-[#111827] text-xs leading-tight">Visa Tracker</h6>
                  <p className="text-[10px] text-slate-500 mt-1 leading-snug">Live application progress</p>
                </div>
                <SearchCheck className="w-6 h-6 text-[#1E293B] shrink-0" />
              </Link>
            </div>
          </div>
        </div>

        {/* Footer Links */}
        <div className="px-5 py-3.5 border-t border-white/60 bg-[#E2E9F1] shrink-0 flex items-center justify-center gap-6 text-xs font-semibold text-[#1E293B]">
          <Link to="/contact" onClick={() => setIsOpen(false)} className="hover:text-[#F97316] transition-colors">
            Contact
          </Link>
          <Link to="/faq" onClick={() => setIsOpen(false)} className="hover:text-[#F97316] transition-colors">
            FAQ
          </Link>
          <Link to="/privacy" onClick={() => setIsOpen(false)} className="hover:text-[#F97316] transition-colors">
            Privacy
          </Link>
        </div>
      </div>
    </>
  );
}
