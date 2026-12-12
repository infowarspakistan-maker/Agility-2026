import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import React, { useEffect, useState, Suspense, lazy } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, db } from '@/src/lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { UserProfile } from '@/src/types';
import { ToastProvider } from '@/src/components/layout/ToastContext';
import { DeviceViewProvider } from '@/src/context/DeviceViewContext';
import { ShieldCheck, FileText, Landmark, ArrowRight, Phone, MapPin, MessageCircle } from 'lucide-react';

import Navbar from '@/src/components/layout/Navbar';
import Footer from '@/src/components/layout/Footer';
import MobileBottomNav from '@/src/components/layout/MobileBottomNav';
import SupportChat from '@/src/components/SupportChat';
import ControlCenterTray from '@/src/components/layout/ControlCenterTray';
import Home from '@/src/pages/Home';
import ScrollToTop from '@/src/components/ScrollToTop';
import SEOHandler from '@/src/components/SEOHandler';
import ContextWhatsAppButton from '@/src/components/ContextWhatsAppButton';

// Lazy-loaded routes for code splitting & fast initial paint
const Packages = lazy(() => import('@/src/pages/Packages'));
const PackageDetails = lazy(() => import('@/src/pages/PackageDetails'));
const Auth = lazy(() => import('@/src/pages/Auth'));
const Profile = lazy(() => import('@/src/pages/Profile'));
const Admin = lazy(() => import('@/src/pages/Admin'));
const FAQ = lazy(() => import('@/src/pages/FAQ'));
const Contact = lazy(() => import('@/src/pages/Contact'));
const Blog = lazy(() => import('@/src/pages/Blog'));
const News = lazy(() => import('@/src/pages/News'));
const BlogPost = lazy(() => import('@/src/pages/BlogPost'));
const RitualGuide = lazy(() => import('@/src/pages/RitualGuide'));
const DocumentWallet = lazy(() => import('@/src/pages/DocumentWallet'));
const TripItinerary = lazy(() => import('@/src/pages/TripItinerary'));
const VisaTracking = lazy(() => import('@/src/pages/VisaTracking'));
const VisaApplication = lazy(() => import('@/src/pages/VisaApplication'));
const Assistant = lazy(() => import('@/src/pages/Assistant'));
const UmrahGoldenVisa = lazy(() => import('@/src/pages/UmrahGoldenVisa'));
const UmrahWithoutTicket = lazy(() => import('@/src/pages/UmrahWithoutTicket'));
const UmrahSuspensionPolicy = lazy(() => import('@/src/pages/UmrahSuspensionPolicy'));
const NusukGuide2026 = lazy(() => import('@/src/pages/NusukGuide2026'));
const UmrahPackagesPrices = lazy(() => import('@/src/pages/UmrahPackagesPrices'));
const CityUmrahLanding = lazy(() => import('@/src/pages/CityUmrahLanding'));
const SeasonalUmrahCluster = lazy(() => import('@/src/pages/SeasonalUmrahCluster'));
const DubaiViaUmrahVisa = lazy(() => import('@/src/pages/DubaiViaUmrahVisa'));
const SkarduTourPackages = lazy(() => import('@/src/pages/SkarduTourPackages'));

const RouteFallback = () => (
  <div className="min-h-[60vh] flex items-center justify-center bg-[#E6ECF2]">
    <div className="relative flex flex-col items-center gap-3">
      <div className="w-14 h-14 rounded-2xl neu-surface flex items-center justify-center">
        <div className="animate-spin rounded-full h-7 w-7 border-[3px] border-[#DCE3EC] border-t-[#F97316]" />
      </div>
      <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Loading...</span>
    </div>
  </div>
);

type InfoPageKind = 'about' | 'terms' | 'privacy';

const INFO_CONTENT: Record<
  InfoPageKind,
  {
    badge: string;
    title: string;
    subtitle: string;
    sections: { heading: string; body: string }[];
  }
> = {
  about: {
    badge: 'Trusted Since 2018 • Lahore',
    title: 'About Agility Travels',
    subtitle:
      'Licensed pilgrimage, visa advisory, study abroad, corporate expo, and Northern Pakistan expedition specialists based in Johar Town, Lahore.',
    sections: [
      {
        heading: 'Our Mission & Standards',
        body: 'Founded in 2018, Agility Travels (Pvt) Ltd delivers transparent pricing, verified hotel allotments within walking distance of Masjid al-Haram and Masjid an-Nabawi, and dedicated visa desk case managers.'
      },
      {
        heading: 'Core Specialties',
        body: 'We coordinate customized Umrah and Haj 2026 packages, express Saudi and UAE visit visas, European study abroad admissions (including Finland), global business expo delegations, and guided family tours across Hunza and Skardu.'
      },
      {
        heading: 'Visit Our Lahore Office',
        body: 'Meet our consultants in person at 2nd Floor 315 Block N, Johar Town, Lahore, Pakistan 54782, or call +92 315 425 6263 / +92 42 3233 4872 Monday through Saturday, 9:00 AM to 6:00 PM.'
      }
    ]
  },
  terms: {
    badge: 'Booking Guidelines',
    title: 'Terms of Service',
    subtitle:
      'Clear booking, documentation, and cancellation policies governing reservations with Agility Travels (Pvt) Ltd.',
    sections: [
      {
        heading: '1. Bookings & Verification',
        body: 'All package reservations require accurate passport details matching the machine-readable zone (at least 6 months validity from departure) and payment proof submission within 48 hours of reservation.'
      },
      {
        heading: '2. Visa Processing Responsibility',
        body: 'While our visa desk reviews every document against current embassy checklists, final visa issuance and processing timelines remain at the discretion of the respective embassy or consulate.'
      },
      {
        heading: '3. Cancellations & Refunds',
        body: 'Standard refundable bookings cancelled 30+ days before departure qualify for up to a 75% refund, and 15–30 days prior qualify for up to 50%, subject to airline and hotel supplier rules.'
      }
    ]
  },
  privacy: {
    badge: 'Data Protection',
    title: 'Privacy Policy',
    subtitle:
      'How Agility Travels protects your passport scans, travel records, and personal contact information.',
    sections: [
      {
        heading: '1. Information We Collect',
        body: 'We collect passenger identity details, passport copies, photographs, and contact information strictly for booking flights, hotels, visas, and university applications requested by you.'
      },
      {
        heading: '2. Secure Storage & Access',
        body: 'Documents uploaded to your traveler profile or digital wallet are transmitted over encrypted TLS connections and accessed solely by authorized case managers processing your application.'
      },
      {
        heading: '3. Data Inquiries',
        body: 'You may request updates or deletion of your traveler profile records at any time by emailing contact@agilitytravels.com or calling +92 315 425 6263.'
      }
    ]
  }
};

function InfoPage({ kind }: { kind: InfoPageKind }) {
  const data = INFO_CONTENT[kind];
  const Icon = kind === 'about' ? Landmark : kind === 'terms' ? FileText : ShieldCheck;

  return (
    <div className="min-h-screen bg-[#E6ECF2] pt-28 pb-20 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="neu-surface-lg rounded-[2rem] p-8 md:p-12">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 neu-surface-sm rounded-full text-[11px] font-extrabold uppercase tracking-widest text-[#C2410C] mb-5">
            <Icon size={14} />
            <span>{data.badge}</span>
          </span>
          <h1 className="text-3xl md:text-5xl font-black text-[#111827] tracking-tight mb-4">
            {data.title}
          </h1>
          <p className="text-slate-600 text-base md:text-lg font-medium leading-relaxed">
            {data.subtitle}
          </p>

          <div className="mt-8 space-y-5">
            {data.sections.map((section) => (
              <section key={section.heading} className="neu-inset-sm rounded-2xl p-6">
                <h2 className="text-lg font-extrabold text-[#111827] mb-2">{section.heading}</h2>
                <p className="text-sm text-slate-600 leading-relaxed font-medium">{section.body}</p>
              </section>
            ))}
          </div>

          <div className="mt-10 pt-8 border-t border-slate-300/60 flex flex-wrap items-center gap-4">
            <Link
              to="/packages/all"
              className="neu-orange-btn px-7 py-3.5 rounded-full text-white text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2"
            >
              <span>Explore Packages</span>
              <ArrowRight size={14} />
            </Link>
            <a
              href="https://wa.me/923154256263"
              target="_blank"
              rel="noopener noreferrer"
              className="neu-btn px-6 py-3.5 rounded-full text-[#111827] text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2"
            >
              <MessageCircle size={14} className="text-emerald-600" />
              <span>WhatsApp 0315 425 6263</span>
            </a>
            <a
              href="https://maps.app.goo.gl/24hdbwgyJhLuvWg97"
              target="_blank"
              rel="noopener noreferrer"
              className="neu-btn px-6 py-3.5 rounded-full text-[#111827] text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2"
            >
              <MapPin size={14} className="text-blue-600" />
              <span>Lahore Office Map</span>
            </a>
            <a
              href="tel:+923154256263"
              className="neu-btn px-6 py-3.5 rounded-full text-[#111827] text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2"
            >
              <Phone size={14} className="text-[#EA580C]" />
              <span>Call Desk</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

function PlaceholderRoute() {
  const { pathname } = useLocation();
  const slug = pathname.split('/').pop()?.toLowerCase() || '';
  if (slug.includes('term')) return <InfoPage kind="terms" />;
  if (slug.includes('privacy')) return <InfoPage kind="privacy" />;
  return <InfoPage kind="about" />;
}

function NotFoundPage() {
  return (
    <div className="min-h-[75vh] bg-[#E6ECF2] pt-28 pb-20 px-4 flex items-center justify-center">
      <div className="max-w-xl w-full neu-surface-lg rounded-[2rem] p-8 md:p-12 text-center space-y-6">
        <span className="inline-flex items-center gap-2 px-4 py-1.5 neu-surface-sm rounded-full text-[11px] font-extrabold uppercase tracking-widest text-[#C2410C]">
          404 • Page Not Found
        </span>
        <h1 className="text-3xl md:text-4xl font-black text-[#111827] tracking-tight">
          We couldn&apos;t find that route
        </h1>
        <p className="text-sm text-slate-600 font-medium leading-relaxed">
          The page you requested may have moved or expired. Explore our 2026 Umrah packages, Dubai &amp; Saudi visit visas, or speak directly with our Lahore desk.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/"
            className="neu-orange-btn px-6 py-3 rounded-full text-white text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2"
          >
            <span>Return Home</span>
            <ArrowRight size={14} />
          </Link>
          <Link
            to="/packages/umrah"
            className="neu-btn px-6 py-3 rounded-full text-[#111827] text-xs font-extrabold uppercase tracking-wider"
          >
            Umrah Packages
          </Link>
          <Link
            to="/packages/visa"
            className="neu-btn px-6 py-3 rounded-full text-[#111827] text-xs font-extrabold uppercase tracking-wider"
          >
            Dubai &amp; Saudi Visas
          </Link>
        </div>
      </div>
    </div>
  );
}

function AppShell({
  user,
  profile,
  authLoading,
}: {
  user: User | null;
  profile: UserProfile | null;
  authLoading: boolean;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#E6ECF2] text-[#1E293B] font-sans selection:bg-orange-100 selection:text-orange-900 overflow-x-clip">
      <Navbar />
      <main className="flex-grow pb-28 lg:pb-0">
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/packages/:type" element={<Packages />} />
            <Route path="/package/:id" element={<PackageDetails />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:id" element={<BlogPost />} />
            <Route path="/news" element={<News />} />
            <Route path="/rituals" element={<RitualGuide />} />
            <Route path="/wallet" element={<DocumentWallet />} />
            <Route path="/trip" element={<TripItinerary />} />
            <Route path="/visa-status" element={<VisaTracking />} />
            <Route path="/visa-application" element={<VisaApplication />} />
            <Route path="/umrah-golden-visa" element={<UmrahGoldenVisa />} />
            <Route path="/umrah-without-ticket" element={<UmrahWithoutTicket />} />
            <Route path="/umrah-suspension-2026" element={<UmrahSuspensionPolicy />} />
            <Route path="/nusuk-umrah-2026" element={<NusukGuide2026 />} />
            <Route path="/umrah-packages-prices" element={<UmrahPackagesPrices />} />
            <Route path="/umrah-packages-lahore" element={<CityUmrahLanding city="lahore" />} />
            <Route path="/umrah-packages-islamabad" element={<CityUmrahLanding city="islamabad" />} />
            <Route path="/umrah-packages-karachi" element={<CityUmrahLanding city="karachi" />} />
            <Route path="/umrah-packages-sargodha" element={<CityUmrahLanding city="sargodha" />} />
            <Route path="/umrah-packages-sialkot" element={<CityUmrahLanding city="sialkot" />} />
            <Route path="/umrah-packages-faisalabad" element={<CityUmrahLanding city="faisalabad" />} />
            <Route path="/umrah-packages-rawalpindi" element={<CityUmrahLanding city="rawalpindi" />} />
            <Route path="/umrah-packages-multan" element={<CityUmrahLanding city="multan" />} />
            <Route path="/umrah-packages-azad-kashmir" element={<CityUmrahLanding city="azad-kashmir" />} />
            <Route path="/umrah-packages-sindh" element={<CityUmrahLanding city="sindh" />} />
            <Route path="/umrah-packages-peshawar" element={<CityUmrahLanding city="peshawar" />} />
            <Route path="/umrah-packages-kpk" element={<CityUmrahLanding city="kpk" />} />
            <Route path="/ramzan-umrah-packages" element={<SeasonalUmrahCluster cluster="ramzan" />} />
            <Route path="/21-days-umrah-package" element={<SeasonalUmrahCluster cluster="21-days" />} />
            <Route path="/budget-umrah-packages" element={<SeasonalUmrahCluster cluster="budget" />} />
            <Route path="/hajj-packages-2026-2027" element={<SeasonalUmrahCluster cluster="hajj-2026-2027" />} />
            <Route path="/dubai-via-umrah-visa" element={<DubaiViaUmrahVisa />} />
            <Route path="/skardu-tour-packages" element={<SkarduTourPackages />} />
            <Route path="/assistant" element={<Assistant />} />
            <Route
              path="/profile"
              element={
                authLoading ? (
                  <RouteFallback />
                ) : user ? (
                  <Profile />
                ) : (
                  <Navigate to="/login" />
                )
              }
            />
            <Route
              path="/admin"
              element={
                authLoading ? (
                  <RouteFallback />
                ) : profile?.role === 'admin' ? (
                  <Admin />
                ) : (
                  <Navigate to="/" />
                )
              }
            />
            <Route path="/login" element={<Auth />} />
            <Route path="/about" element={<InfoPage kind="about" />} />
            <Route path="/terms" element={<InfoPage kind="terms" />} />
            <Route path="/privacy" element={<InfoPage kind="privacy" />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/placeholder/:name" element={<PlaceholderRoute />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
      <div className="mt-auto">
        <Footer />
      </div>
      <MobileBottomNav />
      <SupportChat />
      <ContextWhatsAppButton />
      <ControlCenterTray />
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const ADMIN_EMAILS = ['almalikaewan@gmail.com', 'agilitytravels29@gmail.com'];
        const isCurrentAdmin = u.email ? ADMIN_EMAILS.includes(u.email) : false;

        const docRef = doc(db, 'users', u.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const profileData = docSnap.data() as UserProfile;
          if (isCurrentAdmin && profileData.role !== 'admin') {
            profileData.role = 'admin';
            setDoc(docRef, { role: 'admin' }, { merge: true }).catch(console.error);
          }
          setProfile(profileData);
        } else if (isCurrentAdmin) {
          const newProfile: UserProfile = {
            uid: u.uid,
            email: u.email || '',
            displayName: u.displayName || 'Head Admin',
            role: 'admin',
            createdAt: new Date().toISOString()
          };
          setProfile(newProfile);
          setDoc(docRef, newProfile).catch(console.error);
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <ToastProvider>
      <DeviceViewProvider>
        <Router>
          <ScrollToTop />
          <SEOHandler />
          <AppShell user={user} profile={profile} authLoading={loading} />
        </Router>
      </DeviceViewProvider>
    </ToastProvider>
  );
}
