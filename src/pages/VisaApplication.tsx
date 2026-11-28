import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { ArrowLeft, CheckCircle2, MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { UserProfile } from '@/src/types';
import VisaApplicationForm from '@/src/components/VisaApplicationForm';
import FAQSchema, { FAQSchemaItem } from '@/src/components/FAQSchema';
import { NeumorphicCornerContours } from '@/src/components/ui/NeumorphicDecor';

const VISA_APPLICATION_FAQS: FAQSchemaItem[] = [
  {
    question: 'What documents are required for an Umrah Visa or Dubai Visit Visa online application?',
    answer:
      'For both Umrah Visa and Dubai / UAE Visit Visa applications from Pakistan, upload a clear scanned passport copy (minimum 6 months validity), 1 recent passport-size photograph with a pure white background, and your CNIC front and back scan.'
  },
  {
    question: 'What if my documents are incomplete when applying online?',
    answer:
      'You can still submit your application to our priority visa query queue. Our form clearly highlights missing required uploads—such as your passport scan or white-background picture—so our Lahore visa desk can guide completion on WhatsApp.'
  },
  {
    question: 'How to apply for a 1-year multiple-entry Umrah visa?',
    answer:
      'Select Saudi Arab E-Visa in the online form and upload your passport copy, 1 white-background photograph, and CNIC. Eligible applicants receive 365-day multiple-entry clearance in 3–4 working days.'
  }
];

export default function VisaApplication() {
  const [searchParams] = useSearchParams();
  const typeParam = searchParams.get('type') || 'umrah';

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState<boolean>(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (u) {
        try {
          const snap = await getDoc(doc(db, 'users', u.uid));
          if (snap.exists()) {
            setProfile(snap.data() as UserProfile);
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, `users/${u.uid}`);
        }
      } else {
        setProfile(null);
      }
      setLoadingProfile(false);
    });
    return () => unsub();
  }, []);

  return (
    <main className="min-h-screen bg-[#E6ECF2] pt-28 pb-24 px-4 relative overflow-hidden">
      <NeumorphicCornerContours />
      <FAQSchema items={VISA_APPLICATION_FAQS} id="faq-visa-application-schema" />
      <div className="max-w-5xl mx-auto relative z-10 space-y-8">
        {/* Top Back & Quick Status Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/packages/visa"
            className="neu-btn px-4 py-2.5 rounded-full text-xs font-extrabold text-[#1E293B] inline-flex items-center gap-2"
          >
            <ArrowLeft size={14} />
            <span>Visa Services</span>
          </Link>
          <div className="flex items-center gap-2.5">
            <Link
              to="/visa-status"
              className="neu-btn px-4 py-2.5 rounded-full text-xs font-extrabold text-[#C2410C]"
            >
              Track Existing Application
            </Link>
            <a
              href="https://wa.me/923154256263"
              target="_blank"
              rel="noopener noreferrer"
              className="neu-btn px-4 py-2.5 rounded-full text-xs font-extrabold text-emerald-700 inline-flex items-center gap-1.5"
            >
              <MessageCircle size={14} />
              <span>WhatsApp Desk</span>
            </a>
          </div>
        </div>

        {/* Hero Heading */}
        <div className="neu-dark-panel rounded-[2.2rem] p-7 md:p-10 text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 neu-dark-card rounded-full text-[11px] font-extrabold uppercase tracking-widest text-orange-300">
              <ShieldCheck size={14} />
              <span>Umrah &amp; UAE Visa Priority Desk</span>
            </span>
            <h1 className="text-2xl md:text-4xl font-black tracking-tight">
              Online Visa Application &amp; Document Checklist
            </h1>
            <p className="text-sm text-slate-300 font-medium leading-relaxed">
              Submit your <strong>Umrah Visa</strong>, <strong>UAE / Dubai Visit Visa</strong>, or
              international visa file online. Upload your Passport scan, 1 white-background photograph,
              and required documents or send directly to our query queue.
            </p>
          </div>
          <div className="neu-dark-card rounded-2xl p-4 space-y-2 shrink-0 text-xs">
            <div className="flex items-center gap-2 font-bold text-emerald-300">
              <CheckCircle2 size={14} />
              <span>UAE Visa: 24–48 Hours</span>
            </div>
            <div className="flex items-center gap-2 font-bold text-orange-300">
              <CheckCircle2 size={14} />
              <span>Umrah Visa: 3–4 Days</span>
            </div>
            <a
              href="tel:+923154256263"
              className="flex items-center gap-2 text-slate-200 hover:text-white pt-1"
            >
              <Phone size={13} className="text-orange-400" />
              <span>0315 425 6263 (Lahore)</span>
            </a>
          </div>
        </div>

        {/* Main Application Card */}
        <section className="neu-surface-lg rounded-[2.2rem] p-6 md:p-10">
          {loadingProfile ? (
            <div className="py-16 flex flex-col items-center gap-3">
              <div className="w-10 h-10 rounded-full border-4 border-[#DCE3EC] border-t-[#F97316] animate-spin" />
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                Loading your saved documents...
              </span>
            </div>
          ) : (
            <VisaApplicationForm
              profile={profile}
              initialVisaType={typeParam}
              onProfileDocsUpdated={(updates) =>
                setProfile((prev) => (prev ? { ...prev, ...updates } : prev))
              }
            />
          )}
        </section>

        {/* Bottom Lahore Office Assistance */}
        <div className="neu-surface rounded-3xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-xs text-slate-600 font-medium">
            <MapPin size={18} className="text-[#EA580C] shrink-0" />
            <span>
              Prefer in-person submission? Visit <strong>2nd Floor 315 Block N, Johar Town, Lahore</strong>{' '}
              (Mon–Sat, 9 AM – 6 PM).
            </span>
          </div>
          <a
            href="https://maps.app.goo.gl/24hdbwgyJhLuvWg97"
            target="_blank"
            rel="noopener noreferrer"
            className="neu-btn px-5 py-2.5 rounded-full text-xs font-extrabold text-blue-700 whitespace-nowrap"
          >
            Open Google Maps
          </a>
        </div>
      </div>
    </main>
  );
}
