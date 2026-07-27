import React, { useState } from 'react';
import { ArrowLeft, HelpCircle, ScanLine, Image, X, CheckCircle2 } from 'lucide-react';
import { useToast } from '@/src/components/layout/ToastContext';

interface PassportScannerModalProps {
  onClose: () => void;
  onScanSuccess: (scannedData: { fullName: string; passportNumber: string; nationality: string; expiry: string }) => void;
}

export default function PassportScannerModal({ onClose, onScanSuccess }: PassportScannerModalProps) {
  const toast = useToast();
  const [isScanning, setIsScanning] = useState(false);
  const [scannedResult, setScannedResult] = useState<{
    fullName: string;
    passportNumber: string;
    nationality: string;
    expiry: string;
  } | null>(null);

  const handleCapture = () => {
    setIsScanning(true);
    toast.info('Analyzing Passport MRZ Zone...');

    setTimeout(() => {
      setIsScanning(false);
      const data = {
        fullName: 'TARIQ MEHMOOD MALIK',
        passportNumber: 'SA9822140',
        nationality: 'PAK',
        expiry: '2031-08-15'
      };
      setScannedResult(data);
      toast.success('Passport Details Extracted Successfully!');
    }, 2000);
  };

  const handleConfirm = () => {
    if (scannedResult) {
      onScanSuccess(scannedResult);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center p-0 md:p-4">
      <div className="w-full h-full max-w-md bg-[#131b2e] text-white relative flex flex-col justify-between overflow-hidden md:rounded-3xl shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-b from-[#131b2e] to-transparent z-20">
          <button onClick={onClose} className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors">
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <div className="flex flex-col items-center">
            <span className="text-[10px] uppercase font-bold text-[#ffb690] tracking-wider">Step 2 of 4</span>
            <h2 className="text-base font-bold text-white font-['Plus_Jakarta_Sans']">Scan Passport</h2>
          </div>
          <button onClick={() => toast.info('Align the machine-readable zone at the bottom within the frame.')} className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors">
            <HelpCircle className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Viewfinder Camera Feed Area */}
        <div className="relative flex-1 flex items-center justify-center px-8 overflow-hidden bg-slate-900">
          {/* Simulated Camera Feed */}
          <div className="absolute inset-0 bg-cover bg-center opacity-70" style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=800')`
          }} />

          {/* Viewfinder Mask Overlay */}
          <div className="relative w-full aspect-[1/1.4] rounded-2xl border-2 border-transparent z-10 shadow-[0_0_0_9999px_rgba(19,27,46,0.85)]">
            {/* Corner Brackets */}
            <div className="absolute -top-1 -left-1 w-10 h-10 border-t-4 border-l-4 border-[#fd761a] rounded-tl-2xl" />
            <div className="absolute -top-1 -right-1 w-10 h-10 border-t-4 border-r-4 border-[#fd761a] rounded-tr-2xl" />
            <div className="absolute -bottom-1 -left-1 w-10 h-10 border-b-4 border-l-4 border-[#fd761a] rounded-bl-2xl" />
            <div className="absolute -bottom-1 -right-1 w-10 h-10 border-b-4 border-r-4 border-[#fd761a] rounded-br-2xl" />

            {/* Scanning Laser Line */}
            {isScanning && (
              <div className="absolute left-2 right-2 h-1 bg-[#fd761a] shadow-[0_0_15px_#fd761a] rounded-full animate-bounce" />
            )}

            {/* Dotted Frame */}
            <div className="absolute inset-6 border-2 border-dashed border-white/40 rounded-lg pointer-events-none" />
          </div>
        </div>

        {/* Bottom Panel */}
        <div className="bg-white text-[#191c1e] rounded-t-[32px] p-6 flex flex-col gap-4 z-20 shadow-[0_-8px_30px_rgba(0,0,0,0.3)]">
          <div className="w-12 h-1 bg-slate-300 rounded-full mx-auto" />

          {scannedResult ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm">
                <CheckCircle2 className="w-5 h-5" /> Passport Extracted!
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs space-y-1">
                <p><span className="text-slate-500 font-semibold">Full Name:</span> {scannedResult.fullName}</p>
                <p><span className="text-slate-500 font-semibold">Passport No:</span> {scannedResult.passportNumber}</p>
                <p><span className="text-slate-500 font-semibold">Nationality:</span> {scannedResult.nationality}</p>
                <p><span className="text-slate-500 font-semibold">Expiry Date:</span> {scannedResult.expiry}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setScannedResult(null)} className="flex-1 py-3 bg-slate-100 font-bold text-xs rounded-xl">
                  Rescan
                </button>
                <button onClick={handleConfirm} className="flex-1 py-3 bg-[#fd761a] text-white font-bold text-xs rounded-xl shadow-md">
                  Confirm & Use
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="text-center">
                <h3 className="font-bold text-base text-[#131b2e] font-['Plus_Jakarta_Sans']">
                  Align passport within frame
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Ensure all four corners are visible without glare on MRZ code.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <button 
                  onClick={handleCapture}
                  disabled={isScanning}
                  className="w-full bg-[#fd761a] text-white font-semibold text-xs py-3.5 rounded-2xl shadow-md hover:bg-[#9d4300] transition-colors flex items-center justify-center gap-2"
                >
                  <ScanLine className="w-4 h-4" />
                  {isScanning ? 'Extracting with AI...' : 'Capture Image'}
                </button>
                <label className="w-full bg-slate-100 border border-slate-300 text-[#191c1e] font-semibold text-xs py-3 rounded-2xl flex items-center justify-center gap-2 cursor-pointer hover:bg-slate-200 transition-colors">
                  <Image className="w-4 h-4" /> Upload from Gallery
                  <input type="file" accept="image/*" className="hidden" onChange={handleCapture} />
                </label>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
