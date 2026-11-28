import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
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
import { NeumorphicCornerContours } from '@/src/components/ui/NeumorphicDecor';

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
    <div className="min-h-screen bg-[#E6ECF2] text-[#111827] pt-28 pb-28 relative overflow-hidden">
      <NeumorphicCornerContours />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8 relative z-10">
        {/* Header & Offline Toggle Controls */}
        <section className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 neu-surface p-6 md:p-8">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="w-10 h-10 neu-btn flex items-center justify-center text-[#1E293B] shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-[#111827]">
                Document Wallet
              </h1>
              <p className="text-xs md:text-sm text-[#475569] mt-0.5 font-medium">
                Securely access your essential travel documents offline anytime.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 neu-inset-sm px-4 py-2 rounded-full">
            <span className="text-xs font-extrabold text-[#111827]">Offline Sync</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={offlineAccess}
                onChange={(e) => setOfflineAccess(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#F97316]" />
            </label>
          </div>
        </section>

        {/* Action Banner to Scan Passport */}
        <div className="neu-dark-panel rounded-[28px] p-5 md:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-white">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl neu-dark-card text-orange-400 flex items-center justify-center shrink-0">
              <ScanLine className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-white">Scan Passport with AI</p>
              <p className="text-xs text-slate-300 font-medium">Instantly extract traveler details and store a verified digital copy.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowScannerModal(true)}
            className="px-5 py-3 neu-orange-btn text-xs font-extrabold flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Scan New
          </button>
        </div>

        {/* Document Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {documents.map((doc) => (
            <article key={doc.id} className="neu-surface p-6 flex flex-col gap-5">
              <div className="flex justify-between items-start">
                <div className="w-12 h-12 neu-inset-sm rounded-2xl flex items-center justify-center">
                  {doc.icon === 'visa' && <FileText className="w-6 h-6 text-orange-600" />}
                  {doc.icon === 'passport' && <BadgeCheck className="w-6 h-6 text-[#111827]" />}
                  {doc.icon === 'vaccine' && <Syringe className="w-6 h-6 text-emerald-600" />}
                  {doc.icon === 'hotel' && <Hotel className="w-6 h-6 text-blue-600" />}
                </div>

                {doc.status === 'verified' ? (
                  <span className="px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-extrabold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                  </span>
                ) : (
                  <span className="px-3 py-1 neu-inset-sm text-slate-600 rounded-full text-xs font-extrabold flex items-center gap-1">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-orange-500" /> Updating
                  </span>
                )}
              </div>

              <div>
                <h2 className="text-lg font-extrabold text-[#111827]">{doc.title}</h2>
                <p className="text-xs text-[#475569] mt-1 font-medium">{doc.subtitle}</p>
              </div>

              <div className="mt-auto flex gap-3 pt-4 border-t border-slate-300/60">
                <button
                  type="button"
                  onClick={() => handleView(doc.title)}
                  className="flex-1 py-2.5 neu-btn text-[#1E293B] text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Eye className="w-4 h-4" /> View
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload(doc.title)}
                  className="flex-1 py-2.5 neu-orange-btn text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" /> Save
                </button>
              </div>
            </article>
          ))}
        </section>
      </main>

      {showScannerModal && (
        <PassportScannerModal
          onClose={() => setShowScannerModal(false)}
          onScanSuccess={handleScanSuccess}
        />
      )}
    </div>
  );
}
