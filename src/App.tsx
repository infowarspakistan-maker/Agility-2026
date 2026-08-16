import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import React, { useEffect, useState, Suspense, lazy } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, db } from '@/src/lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { UserProfile } from '@/src/types';
import { ToastProvider } from '@/src/components/layout/ToastContext';
import { DeviceViewProvider } from '@/src/context/DeviceViewContext';

import Navbar from '@/src/components/layout/Navbar';
import Footer from '@/src/components/layout/Footer';
import MobileBottomNav from '@/src/components/layout/MobileBottomNav';
import SupportChat from '@/src/components/SupportChat';
import ControlCenterTray from '@/src/components/layout/ControlCenterTray';
import Home from '@/src/pages/Home';
import ScrollToTop from '@/src/components/ScrollToTop';
import SEOHandler from '@/src/components/SEOHandler';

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
const Assistant = lazy(() => import('@/src/pages/Assistant'));

const RouteFallback = () => (
  <div className="min-h-[60vh] flex items-center justify-center bg-white">
    <div className="relative flex flex-col items-center gap-3">
      <div className="animate-spin rounded-full h-12 w-12 border-[3px] border-slate-100 border-t-orange-500 shadow-lg" />
      <span className="text-xs font-bold text-slate-400 uppercase tracking-widest animate-pulse">Loading...</span>
    </div>
  </div>
);

const Placeholder = ({ name }: { name: string }) => (
  <div className="min-h-screen flex flex-col items-center justify-center pt-32 pb-20 px-4 text-center">
    <div className="w-24 h-24 bg-orange-100 text-orange-600 rounded-[2rem] flex items-center justify-center mb-8">
       <span className="text-4xl">🚀</span>
    </div>
    <h1 className="text-5xl font-bold mb-4">{name}</h1>
    <p className="text-slate-500 max-w-md mx-auto text-lg">We are finalizing this module to ensure a premium experience. Stay tuned!</p>
    <button onClick={() => window.history.back()} className="mt-10 px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold">Go Back</button>
  </div>
);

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
            // Also update Firestore to keep it in sync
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
          // And create it in Firestore
          setDoc(docRef, newProfile).catch(console.error);
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-[3px] border-slate-100 border-t-orange-500 shadow-xl"></div>
          <div className="absolute inset-0 flex items-center justify-center">
             <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <ToastProvider>
      <DeviceViewProvider>
        <Router>
          <ScrollToTop />
          <SEOHandler />
          <div className="min-h-screen flex flex-col bg-white font-sans selection:bg-orange-100 selection:text-orange-900">
            <Navbar />
            <main className="flex-grow pb-24 md:pb-0">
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
                  <Route path="/assistant" element={<Assistant />} />
                  <Route path="/profile" element={user ? <Profile /> : <Navigate to="/login" />} />
                  <Route path="/admin" element={profile?.role === 'admin' ? <Admin /> : <Navigate to="/" />} />
                  <Route path="/login" element={<Auth />} />
                  <Route path="/about" element={<Placeholder name="Our Story" />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/placeholder/:name" element={<Placeholder name="System Update" />} />
                  <Route path="*" element={<Navigate to="/" />} />
                </Routes>
              </Suspense>
            </main>
            <div className="mt-auto">
              <Footer />
            </div>
            <MobileBottomNav />
            <SupportChat />
            <ControlCenterTray />
          </div>
        </Router>
      </DeviceViewProvider>
    </ToastProvider>
  );
}
