import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Search, 
  FileText, 
  CheckCircle2, 
  RefreshCw, 
  Eye, 
  Download, 
  BadgeCheck, 
  Hotel, 
  Syringe, 
  Plus,
  ScanLine
} from 'lucide-react';
import PassportScannerModal from '@/src/components/PassportScannerModal';
import { useToast } from '@/src/components/layout/ToastContext';

interface Document {
  id: string;
  title: string;
  subtitle: string;
  status: 'verified' | 'updating';
  icon: 'visa' | 'passport' | 'vaccine' | 'hotel';
  fileUrl?: string;
}

export default function DocumentWallet() {
  const navigate = useNavigate();
  const toast = useToast();
  const [offlineAccess, setOfflineAccess] = useState(true);
  const [showScannerModal, setShowScannerModal] = useState(false);

  const [documents, setDocuments] = useState<Document[]>([
    {
      id: 'doc-1',
      title: 'Umrah E-Visa',
      subtitle: 'Valid until Oct 25, 2026',
      status: 'verified',
      icon: 'visa'
    },
    {
      id: 'doc-2',
      title: 'Passport Copy',
      subtitle: 'Primary Traveler (Tariq)',
      status: 'verified',
      icon: 'passport'
    },
    {
      id: 'doc-3',
      title: 'Vaccination Cert',
      subtitle: 'Meningitis & COVID-19',
      status: 'updating',
      icon: 'vaccine'
    },
    {
      id: 'doc-4',
      title: 'Hotel Vouchers',
      subtitle: 'Makkah & Madinah',
      status: 'verified',
      icon: 'hotel'
    }
  ]);

  const handleDownload = (docTitle: string) => {
    toast.success(`${docTitle} downloaded for offline access!`);
  };

  const handleView = (docTitle: string) => {
    toast.info(`Opening ${docTitle}...`);
  };

  const handleScanSuccess = (data: any) => {
    setShowScannerModal(false);
    toast.success(`Scanned passport for ${data.fullName || 'Traveler'}! Document saved.`);
    setDocuments(prev => [
      ...prev,
      {
        id: `doc-${Date.now()}`,
        title: `Passport (${data.passportNumber || 'Scan'})`,
        subtitle: `Scanned for ${data.fullName || 'Tariq'}`,
        status: 'verified',
        icon: 'passport'
      }
    ]);
  };

  return (
    <div className="min-h-screen bg-[#f7f9fb] text-[#191c1e] pb-28">
      {/* Top App Bar */}
      <header className="sticky top-0 z-50 flex justify-between items-center px-5 h-14 bg-[#131b2e] text-white shadow-sm">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-1 hover:bg-white/10 rounded-full transition-colors">
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <span className="font-bold text-lg font-['Plus_Jakarta_Sans'] text-white">Document Wallet</span>
        </div>
        <button onClick={() => setShowScannerModal(true)} className="p-2 hover:bg-white/10 rounded-full text-white flex items-center gap-1">
          <ScanLine className="w-5 h-5" />
        </button>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Header & Offline Toggle Controls */}
        <section className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-3xl border border-[#e0e3e5] shadow-sm">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-[#131b2e] font-['Plus_Jakarta_Sans']">
              Document Wallet
            </h1>
            <p className="text-xs text-[#45464d] mt-1 font-medium">
              Securely access your essential travel documents offline anytime.
            </p>
          </div>
          <div className="flex items-center gap-3 bg-[#f2f4f6] px-4 py-2 rounded-full border border-[#c6c6cd]">
            <span className="text-xs font-bold text-[#191c1e]">Offline Sync</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={offlineAccess} 
                onChange={(e) => setOfflineAccess(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#fd761a]" />
            </label>
          </div>
        </section>

        {/* Action Banner to Scan Passport */}
        <div className="bg-[#dae2fd]/40 border border-[#bec6e0] rounded-2xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#131b2e] text-white flex items-center justify-center">
              <ScanLine className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#131b2e]">Scan Passport with AI</p>
              <p className="text-[11px] text-[#3f465c]">Instantly extract traveler details and store copy.</p>
            </div>
          </div>
          <button 
            onClick={() => setShowScannerModal(true)}
            className="px-4 py-2 bg-[#fd761a] text-white font-semibold text-xs rounded-xl shadow-sm hover:bg-[#9d4300] transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Scan New
          </button>
        </div>

        {/* Document Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {documents.map((doc) => (
            <article key={doc.id} className="bg-white border border-[#e0e3e5] rounded-[24px] p-6 flex flex-col gap-4 shadow-md hover:shadow-lg transition-shadow duration-300">
              <div className="flex justify-between items-start">
                <div className="p-3 bg-[#eceef0] rounded-xl text-[#9d4300]">
                  {doc.icon === 'visa' && <FileText className="w-6 h-6 text-[#9d4300]" />}
                  {doc.icon === 'passport' && <BadgeCheck className="w-6 h-6 text-[#131b2e]" />}
                  {doc.icon === 'vaccine' && <Syringe className="w-6 h-6 text-[#009668]" />}
                  {doc.icon === 'hotel' && <Hotel className="w-6 h-6 text-[#131b2e]" />}
                </div>

                {doc.status === 'verified' ? (
                  <span className="px-3 py-1 bg-[#6ffbbe] text-[#002113] rounded-full text-xs font-bold flex items-center gap-1 border border-emerald-300">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                  </span>
                ) : (
                  <span className="px-3 py-1 bg-[#e0e3e5] text-[#45464d] rounded-full text-xs font-bold flex items-center gap-1 border border-slate-300">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Updating
                  </span>
                )}
              </div>

              <div>
                <h3 className="text-lg font-bold text-[#131b2e] font-['Plus_Jakarta_Sans']">{doc.title}</h3>
                <p className="text-xs text-[#45464d] mt-1 font-medium">{doc.subtitle}</p>
              </div>

              <div className="mt-auto flex gap-3 pt-4 border-t border-[#e0e3e5]">
                <button 
                  onClick={() => handleView(doc.title)}
                  className="flex-1 py-2 bg-[#e6e8ea] hover:bg-[#e0e3e5] text-[#191c1e] rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-2 border border-slate-300"
                >
                  <Eye className="w-4 h-4" /> View
                </button>
                <button 
                  onClick={() => handleDownload(doc.title)}
                  className="flex-1 py-2 bg-[#fd761a] hover:bg-[#9d4300] text-white rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" /> Save
                </button>
              </div>
            </article>
          ))}
        </section>
      </main>

      {/* AI Passport Scanner Modal */}
      {showScannerModal && (
        <PassportScannerModal 
          onClose={() => setShowScannerModal(false)}
          onScanSuccess={handleScanSuccess}
        />
      )}
    </div>
  );
}
