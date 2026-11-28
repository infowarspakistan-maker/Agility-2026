import { useState, useEffect, ChangeEvent } from 'react';
import Markdown from 'react-markdown';
import { auth, db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { collection, query, where, getDocs, doc, getDoc, updateDoc, setDoc } from 'firebase/firestore';
import { sendEmailVerification } from 'firebase/auth';
import { Booking, UserProfile, VisaRequest } from '@/src/types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, Mail, Phone, MapPin, Package, LogOut, ChevronRight, 
  Clock, CheckCircle2, ShieldCheck, FileText, Users, Edit3, 
  Save, X, Upload, Globe, Info, AlertTriangle, Loader2,
  Sparkles, Compass, Utensils, Baby, Accessibility, Printer, Heart, Camera, MessageCircle
} from 'lucide-react';
import { cn, formatCurrency } from '@/src/lib/utils';
import { Link, useNavigate } from 'react-router-dom';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '@/src/lib/firebase';
import { authorizeGoogleSheets, exportPersonalItinerarySheet } from '@/src/services/googleSheetsService';
import { useToast } from '@/src/components/layout/ToastContext';
import { useDeviceView } from '@/src/context/DeviceViewContext';
import MobileProfileView from '@/src/components/mobile/MobileProfileView';
import { NeumorphicCornerContours } from '@/src/components/ui/NeumorphicDecor';
import VisaApplicationForm from '@/src/components/VisaApplicationForm';
import {
  buildVisaQueryText,
  buildVisaWhatsAppUrl,
  evaluateVisaDocuments,
  VISA_DOCUMENT_SPECS,
  VisaDocKey,
} from '@/src/lib/visaRequirements';

export default function Profile() {
  const { isMobileView } = useDeviceView();
  const toast = useToast();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [visaRequests, setVisaRequests] = useState<VisaRequest[]>([]);
  const [uploadingDocKey, setUploadingDocKey] = useState<VisaDocKey | null>(null);
  const [isRequestingVisa, setIsRequestingVisa] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    displayName: '',
    phoneNumber: '',
    address: ''
  });
  const [saving, setSaving] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);
  const [exportingBookingId, setExportingBookingId] = useState<string | null>(null);
  const navigate = useNavigate();

  // AI Personalized Itinerary States
  const [selectedBookingForItinerary, setSelectedBookingForItinerary] = useState<Booking | null>(null);
  const [itineraryModalOpen, setItineraryModalOpen] = useState(false);
  const [activeItinerary, setActiveItinerary] = useState('');
  const [itineraryLoading, setItineraryLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [itineraryPreferences, setItineraryPreferences] = useState({
    pace: 'Balanced',
    interest: 'Sightseeing & Landmarks',
    dietary: 'Halal Only',
    travelingWithKids: false,
    travelingWithElderly: false,
    extraNotes: ''
  });

  useEffect(() => {
    if (itineraryLoading) {
      const interval = setInterval(() => {
        setLoadingStep(prev => (prev + 1) % 4);
      }, 2500);
      return () => clearInterval(interval);
    }
  }, [itineraryLoading]);

  const loadingMessages = [
    "Analyzing booking details & travel duration...",
    "Consulting local attractions and optimizing sequence...",
    "Mapping dietary criteria and mobility parameters...",
    "Structuring premium markdown daily timeline..."
  ];

  const loadSavedItinerary = async (bookingId: string) => {
    try {
      const docRef = doc(db, 'personalizedItineraries', bookingId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        setActiveItinerary(data.text || '');
        if (data.preferences) {
          setItineraryPreferences({
            pace: data.preferences.pace || 'Balanced',
            interest: data.preferences.interest || 'Sightseeing & Landmarks',
            dietary: data.preferences.dietary || 'Halal Only',
            travelingWithKids: data.preferences.travelingWithKids || false,
            travelingWithElderly: data.preferences.travelingWithElderly || false,
            extraNotes: data.preferences.extraNotes || ''
          });
        }
      } else {
        setActiveItinerary('');
      }
    } catch (err) {
      console.error("Failed to load saved itinerary:", err);
    }
  };

  const handleOpenItineraryModule = async (booking: Booking) => {
    setSelectedBookingForItinerary(booking);
    setItineraryModalOpen(true);
    setItineraryLoading(true);
    
    let defaultInterest = "Sightseeing & Landmarks";
    if (booking.packageType === 'umrah' || booking.packageType === 'haj') {
      defaultInterest = "Spiritual & Pilgrimage Focus";
    } else if (booking.packageType === 'study-abroad') {
      defaultInterest = "Academic & Study Preparation";
    } else if (booking.packageType === 'expo' || booking.packageType === 'corporate') {
      defaultInterest = "Corporate & Business Networking";
    }
    
    setItineraryPreferences({
      pace: 'Balanced',
      interest: defaultInterest,
      dietary: 'Halal Only',
      travelingWithKids: false,
      travelingWithElderly: false,
      extraNotes: ''
    });

    await loadSavedItinerary(booking.id);
    setItineraryLoading(false);
  };

  const handleGeneratePersonalizedItinerary = async () => {
    if (!selectedBookingForItinerary) return;
    setItineraryLoading(true);
    try {
      const response = await fetch('/api/ai/generate-personalized-itinerary', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          packageName: selectedBookingForItinerary.packageName,
          packageType: selectedBookingForItinerary.packageType,
          duration: selectedBookingForItinerary.preferredStartDate && selectedBookingForItinerary.preferredEndDate
            ? "Custom Scheduled Dates" 
            : "Planned Duration",
          startDate: selectedBookingForItinerary.preferredStartDate,
          endDate: selectedBookingForItinerary.preferredEndDate,
          passengers: selectedBookingForItinerary.passengers,
          pace: itineraryPreferences.pace,
          interest: itineraryPreferences.interest,
          dietary: itineraryPreferences.dietary,
          travelingWithKids: itineraryPreferences.travelingWithKids,
          travelingWithElderly: itineraryPreferences.travelingWithElderly,
          extraNotes: itineraryPreferences.extraNotes
        })
      });

      if (!response.ok) {
        throw new Error("Failed to generate personalized itinerary");
      }

      const data = await response.json();
      if (data.success && data.text) {
        setActiveItinerary(data.text);
        
        const docRef = doc(db, 'personalizedItineraries', selectedBookingForItinerary.id);
        await setDoc(docRef, {
          text: data.text,
          updatedAt: new Date().toISOString(),
          preferences: itineraryPreferences,
          bookingId: selectedBookingForItinerary.id,
          userId: auth.currentUser?.uid
        });
        
        toast.success("AI Itinerary successfully generated and saved durably!");
      } else {
        toast.error("Generation failed. Please try again.");
      }
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to generate itinerary");
    } finally {
      setItineraryLoading(false);
    }
  };

  const handlePrintItinerary = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`
      <html>
        <head>
          <title>${selectedBookingForItinerary?.packageName} - AI Itinerary</title>
          <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet">
          <style>
            body { font-family: sans-serif; padding: 40px; color: #1e293b; line-height: 1.6; }
            h1, h2, h3 { color: #f97316; margin-top: 1.5em; margin-bottom: 0.5em; font-weight: bold; }
            h1 { font-size: 2em; border-bottom: 2px solid #f1f5f9; padding-bottom: 0.5em; }
            h2 { font-size: 1.5em; }
            h3 { font-size: 1.2em; }
            p { margin-bottom: 1em; }
            ul, ol { margin-left: 20px; margin-bottom: 1em; list-style-type: disc; }
            li { margin-bottom: 0.5em; }
          </style>
        </head>
        <body>
          <h1>Personalized AI Travel Itinerary</h1>
          <p><strong>Package Name:</strong> ${selectedBookingForItinerary?.packageName}</p>
          <p><strong>Duration:</strong> ${selectedBookingForItinerary?.preferredStartDate ? `${selectedBookingForItinerary.preferredStartDate} to ${selectedBookingForItinerary.preferredEndDate}` : 'Scheduled Duration'}</p>
          <p><strong>Pace:</strong> ${itineraryPreferences.pace} | <strong>Interest:</strong> ${itineraryPreferences.interest}</p>
          <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 30px 0;" />
          <div>${activeItinerary.replace(/\n/g, '<br/>')}</div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 500);
  };

  useEffect(() => {
    async function load() {
      if (!auth.currentUser) {
        setLoading(false);
        return;
      }

      try {
        const userRef = doc(db, 'users', auth.currentUser.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          const data = userSnap.data() as UserProfile;
          // Force admin role if it's a specific admin email
          const ADMIN_EMAILS = ['almalikaewan@gmail.com', 'agilitytravels29@gmail.com'];
          const isCurrentAdmin = auth.currentUser.email ? ADMIN_EMAILS.includes(auth.currentUser.email) : false;
          if (isCurrentAdmin && data.role !== 'admin') {
            data.role = 'admin';
            updateDoc(userRef, { role: 'admin' }).catch(console.error);
          }
          setProfile(data);
          setEditForm({
            displayName: data.displayName || '',
            phoneNumber: data.phoneNumber || '',
            address: data.address || ''
          });
        }

        const bookingsQuery = query(collection(db, 'bookings'), where('userId', '==', auth.currentUser.uid));
        const bookingsSnap = await getDocs(bookingsQuery);
        setBookings(bookingsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Booking[]);

        const visasQuery = query(collection(db, 'visaRequests'), where('userId', '==', auth.currentUser.uid));
        const visasSnap = await getDocs(visasQuery);
        setVisaRequests(visasSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as VisaRequest[]);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // handlePayment removed

  const handleSaveProfile = async () => {
    if (!auth.currentUser || !profile) return;
    setSaving(true);
    try {
      const userRef = doc(db, 'users', auth.currentUser.uid);
      await updateDoc(userRef, editForm);
      setProfile({ ...profile, ...editForm });
      setIsEditing(false);
      toast.success('Profile updated successfully!');
    } catch (e) {
      console.error(e);
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleSendVerification = async () => {
    if (!auth.currentUser) return;
    try {
      await sendEmailVerification(auth.currentUser);
      setVerificationSent(true);
      toast.info('Verification email sent! Please check your inbox.');
    } catch (e) {
      console.error(e);
      toast.error('Failed to send verification email. Please try again later.');
    }
  };

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/');
  };

  const handleExportItineraryToSheets = async (booking: Booking) => {
    setExportingBookingId(booking.id);
    try {
      let pkgDetail: any = null;
      if (booking.packageId) {
        const pkgDoc = await getDoc(doc(db, 'packages', booking.packageId));
        if (pkgDoc.exists()) {
          pkgDetail = pkgDoc.data();
        }
      }

      const token = await authorizeGoogleSheets();
      const spreadsheetUrl = await exportPersonalItinerarySheet(
        token,
        booking,
        booking.passengers || [],
        pkgDetail
      );
      toast.success("Itinerary successfully exported to Google Sheets!", 0, {
        label: "Open Sheet ↗",
        onClick: () => {
          window.open(spreadsheetUrl, '_blank');
        },
        url: spreadsheetUrl
      });
    } catch (e: any) {
      console.error(e);
      toast.error(e.message || "Failed to export itinerary. Please ensure authorization wasn't closed.");
    } finally {
      setExportingBookingId(null);
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        resolve(result.split(',')[1]); // Only data part
      };
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(file);
    });
  };

  const uploadFileToBackend = async (file: File): Promise<string> => {
    const base64 = await fileToBase64(file);
    const response = await fetch("/api/upload", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        fileName: file.name,
        fileType: file.type,
        base64,
      }),
    });

    if (!response.ok) {
      throw new Error(`Server upload returned status ${response.status}`);
    }

    const json = await response.json();
    if (!json.success || !json.url) {
      throw new Error(json.error || "Failed to upload to server");
    }

    return json.url;
  };

  const handleProfileDocUpload = async (docKey: VisaDocKey, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !auth.currentUser) return;

    setUploadingDocKey(docKey);
    try {
      let downloadURL = '';
      try {
        const storageRef = ref(
          storage,
          `clients/${auth.currentUser.uid}/documents/${docKey}-${Date.now()}`
        );
        const snapshot = await uploadBytes(storageRef, file);
        downloadURL = await getDownloadURL(snapshot.ref);
      } catch (storageError) {
        console.warn('Firebase Storage failed, trying server-side upload fallback:', storageError);
        downloadURL = await uploadFileToBackend(file);
      }

      const userRef = doc(db, 'users', auth.currentUser.uid);
      try {
        await updateDoc(userRef, { [docKey]: downloadURL });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${auth.currentUser.uid}`);
      }

      setProfile((prev) => (prev ? { ...prev, [docKey]: downloadURL } : null));
      toast.success(`${VISA_DOCUMENT_SPECS[docKey].shortLabel} uploaded successfully!`);
    } catch (error) {
      console.error(error);
      toast.error(`Failed to upload ${VISA_DOCUMENT_SPECS[docKey].shortLabel}`);
    } finally {
      setUploadingDocKey(null);
      e.target.value = '';
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-[#E6ECF2] pt-32 flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#F97316]"></div>
    </div>
  );
  
  if (!auth.currentUser) return (
    <div className="min-h-screen bg-[#E6ECF2] relative overflow-hidden pt-36 pb-20 px-4 flex items-center justify-center">
      <NeumorphicCornerContours />
      <div className="neu-surface-lg rounded-[2.5rem] p-10 max-w-md w-full text-center relative z-10">
        <h2 className="text-2xl font-extrabold text-[#111827] mb-3">Sign in to view your profile</h2>
        <p className="text-sm text-[#475569] mb-8">Access your bookings, visa requests, passport documents, and AI travel itineraries.</p>
        <button onClick={() => navigate('/login')} className="neu-orange-btn px-8 py-3.5 text-white rounded-full font-bold text-sm whitespace-nowrap shrink-0">
          Sign In
        </button>
      </div>
    </div>
  );

  if (isMobileView) {
    return (
      <MobileProfileView
        profile={profile}
        bookings={bookings}
        visaRequests={visaRequests}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#E6ECF2] relative overflow-hidden pt-28 pb-24">
      <NeumorphicCornerContours />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Verification Banner */}
        {!auth.currentUser?.emailVerified && !verificationSent && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-10 p-6 neu-surface rounded-[2rem] flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden"
          >
            <div className="flex items-center space-x-5 relative z-10">
              <div className="w-14 h-14 neu-orange-btn text-white rounded-2xl flex items-center justify-center shrink-0">
                <AlertTriangle size={26} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-[#111827]">Email Verification Pending</h3>
                <p className="text-[#475569] text-sm font-medium">Verify your email address to unlock full account and booking notifications.</p>
              </div>
            </div>
            <button 
              onClick={handleSendVerification}
              className="neu-orange-btn px-8 py-3.5 text-white rounded-full font-bold text-sm tracking-tight relative z-10 whitespace-nowrap shrink-0"
            >
              Send Verification Link
            </button>
          </motion.div>
        )}

        {verificationSent && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-10 p-6 neu-surface rounded-[2rem] flex items-center space-x-5"
          >
            <div className="w-14 h-14 bg-[#10B981] text-white rounded-2xl flex items-center justify-center shadow-md shrink-0">
              <CheckCircle2 size={26} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-[#111827]">Verification Link Sent</h3>
              <p className="text-[#475569] text-sm font-medium">Please check your inbox and spam folder to complete verification.</p>
            </div>
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Sidebar: Profile Info */}
          <div className="lg:col-span-4 space-y-8">
             <div className="neu-surface-lg p-8 md:p-10 rounded-[2.5rem] relative overflow-hidden group">
               <div className="relative z-10">
                 <div className="flex justify-between items-start mb-6">
                   <div className="w-20 h-20 rounded-[1.5rem] neu-orange-btn flex items-center justify-center text-white shrink-0">
                      <User size={38} />
                   </div>
                   {!isEditing ? (
                     <button 
                      onClick={() => setIsEditing(true)}
                      aria-label="Edit profile"
                      className="neu-btn p-3 text-[#475569] hover:text-[#EA580C] rounded-xl transition-all"
                     >
                       <Edit3 size={16} />
                     </button>
                   ) : (
                     <div className="flex space-x-2">
                       <button onClick={() => setIsEditing(false)} aria-label="Cancel edit" className="neu-btn p-3 text-[#475569] rounded-xl transition-all">
                          <X size={16} />
                       </button>
                       <button 
                        onClick={handleSaveProfile} 
                        disabled={saving}
                        aria-label="Save profile"
                        className="p-3 bg-[#10B981] text-white rounded-xl shadow-md hover:bg-[#059669] transition-all"
                       >
                          <Save size={16} />
                       </button>
                     </div>
                   )}
                 </div>

                 <AnimatePresence mode="wait">
                   {!isEditing ? (
                     <motion.div
                      key="view"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                     >
                       <h2 className="text-3xl font-extrabold text-[#111827] mb-1">{profile?.displayName || 'Traveler'}</h2>
                       <div className="flex items-center space-x-2 text-xs font-semibold text-[#475569] mb-8">
                          <span className={profile?.role === 'admin' ? "text-[#EA580C] font-bold" : "text-[#475569]"}>
                            {profile?.role === 'admin' ? 'Administrator' : 'Traveler Account'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>Agility Member</span>
                       </div>
                       
                       <div className="space-y-4">
                         <div className="flex items-center space-x-4 text-[#1E293B]">
                            <div className="neu-inset-sm p-2.5 rounded-xl text-[#EA580C]"><Mail size={16} /></div>
                            <span className="text-sm font-medium truncate">{profile?.email}</span>
                         </div>
                         <div className="flex items-center space-x-4 text-[#1E293B]">
                            <div className="neu-inset-sm p-2.5 rounded-xl text-[#EA580C]"><Phone size={16} /></div>
                            <span className="text-sm font-medium">{profile?.phoneNumber || 'No phone added'}</span>
                         </div>
                         <div className="flex items-center space-x-4 text-[#1E293B]">
                            <div className="neu-inset-sm p-2.5 rounded-xl text-[#EA580C]"><MapPin size={16} /></div>
                            <span className="text-sm font-medium truncate">{profile?.address || 'Lahore, Pakistan'}</span>
                         </div>
                       </div>
                     </motion.div>
                   ) : (
                     <motion.div
                      key="edit"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="space-y-4"
                     >
                       <div>
                         <label className="text-xs font-bold text-[#475569] mb-1.5 block">Display Name</label>
                         <input 
                           type="text" 
                           value={editForm.displayName}
                           onChange={e => setEditForm({...editForm, displayName: e.target.value})}
                           className="neu-inset w-full rounded-xl px-4 py-3 text-sm font-bold text-[#111827] outline-none focus:ring-2 focus:ring-[#F97316]/30"
                         />
                       </div>
                       <div>
                         <label className="text-xs font-bold text-[#475569] mb-1.5 block">Phone Number</label>
                         <input 
                           type="text" 
                           value={editForm.phoneNumber}
                           onChange={e => setEditForm({...editForm, phoneNumber: e.target.value})}
                           className="neu-inset w-full rounded-xl px-4 py-3 text-sm font-bold text-[#111827] outline-none focus:ring-2 focus:ring-[#F97316]/30"
                         />
                       </div>
                       <div>
                         <label className="text-xs font-bold text-[#475569] mb-1.5 block">Address</label>
                         <input 
                           type="text" 
                           value={editForm.address}
                           onChange={e => setEditForm({...editForm, address: e.target.value})}
                           className="neu-inset w-full rounded-xl px-4 py-3 text-sm font-bold text-[#111827] outline-none focus:ring-2 focus:ring-[#F97316]/30"
                         />
                       </div>
                     </motion.div>
                   )}
                 </AnimatePresence>

                 <button 
                   onClick={handleLogout}
                   className="neu-btn w-full mt-10 flex items-center justify-center space-x-2 py-3.5 text-[#475569] font-bold rounded-full hover:text-rose-600 transition-all text-sm whitespace-nowrap shrink-0"
                 >
                   <LogOut size={16} />
                   <span>Sign Out</span>
                 </button>
               </div>
             </div>

             {/* Admin Entry Point */}
             {profile?.role === 'admin' && (
               <motion.div 
                 initial={{ opacity: 0, y: 20 }}
                 animate={{ opacity: 1, y: 0 }}
                 className="neu-surface p-8 rounded-[2.5rem]"
               >
                  <div className="flex items-center space-x-3 mb-3 text-[#EA580C]">
                    <ShieldCheck size={22} />
                    <h3 className="text-xl font-extrabold text-[#111827]">System Admin</h3>
                  </div>
                  <p className="text-[#475569] text-sm mb-6 leading-relaxed">Manage packages, bookings, visa requests, and user records from the admin panel.</p>
                  <button 
                    onClick={() => navigate('/admin')}
                    className="neu-orange-btn w-full py-3.5 text-white rounded-full font-bold text-sm flex items-center justify-center space-x-2 whitespace-nowrap shrink-0"
                  >
                    <span>Open Admin Panel</span>
                    <ChevronRight size={16} />
                  </button>
               </motion.div>
             )}

             {/* Quick Actions */}
             <div className="neu-dark-panel p-8 rounded-[2.5rem] text-white relative overflow-hidden">
                <div className="flex items-center justify-between gap-2 mb-5 relative z-10">
                  <h3 className="text-lg font-bold text-[#FB923C]">Travel Documents &amp; Actions</h3>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/10 text-slate-200">
                    Umrah &amp; UAE Ready
                  </span>
                </div>
                 <div className="space-y-3.5 relative z-10">
                   {([
                     'passportCopyUrl',
                     'photoWhiteBgUrl',
                     'idCardUrl',
                     'bankStatementUrl',
                     'employmentLetterUrl',
                     'educationDegreeUrl',
                   ] as VisaDocKey[]).map((docKey) => {
                     const spec = VISA_DOCUMENT_SPECS[docKey];
                     const currentUrl = profile?.[docKey];
                     const isUploading = uploadingDocKey === docKey;
                     const inputId = `profile-upload-${docKey}`;
                     return (
                       <div key={docKey} className="relative space-y-1.5">
                         <button
                           type="button"
                           disabled={isUploading}
                           onClick={() => document.getElementById(inputId)?.click()}
                           className="neu-dark-card w-full flex justify-between items-center p-3.5 rounded-2xl hover:bg-white/10 transition-all group disabled:opacity-50 cursor-pointer text-left"
                         >
                           <div className="flex items-center space-x-3 min-w-0">
                             {spec.isPhotoSpec ? (
                               <Camera size={17} className="text-[#FB923C] shrink-0" />
                             ) : (
                               <FileText size={17} className="text-[#FB923C] shrink-0" />
                             )}
                             <div className="min-w-0">
                               <span className="text-xs font-bold block truncate text-white">
                                 {currentUrl ? `Update ${spec.shortLabel}` : `Upload ${spec.shortLabel}`}
                               </span>
                               {spec.isPhotoSpec && (
                                 <span className="text-[10px] text-slate-300 block truncate">
                                   1 Picture • White Background
                                 </span>
                               )}
                             </div>
                           </div>
                           {isUploading ? (
                             <div className="w-4 h-4 border-2 border-[#F97316] border-t-transparent rounded-full animate-spin shrink-0" />
                           ) : currentUrl ? (
                             <CheckCircle2 size={16} className="text-[#10B981] shrink-0" />
                           ) : (
                             <Upload size={16} className="text-white/50 group-hover:text-white shrink-0" />
                           )}
                         </button>
                         {currentUrl && (
                           <a
                             href={currentUrl}
                             target="_blank"
                             rel="noopener noreferrer"
                             className="flex items-center space-x-1.5 text-[11px] text-[#FB923C] font-semibold pl-4 hover:text-white transition-colors"
                           >
                             <Globe size={11} />
                             <span>View {spec.shortLabel}</span>
                           </a>
                         )}
                         <input
                           id={inputId}
                           type="file"
                           className="hidden"
                           accept={spec.accept}
                           onChange={(e) => handleProfileDocUpload(docKey, e)}
                         />
                       </div>
                     );
                   })}
                    <button
                      type="button"
                      onClick={() => {
                        if (!auth.currentUser) {
                          toast.error('Please log in first to submit a visa request.');
                          navigate('/login');
                          return;
                        }
                        setIsRequestingVisa(true);
                      }}
                      className="neu-orange-btn w-full flex justify-between items-center p-4 rounded-2xl text-white transition-all group cursor-pointer mt-2"
                    >
                       <div className="flex items-center space-x-3">
                          <ShieldCheck size={18} className="text-white" />
                          <span className="text-sm font-bold">New Umrah / UAE Visa Request</span>
                       </div>
                       <ChevronRight size={16} className="text-white" />
                    </button>
                 </div>
             </div>
          </div>

          {/* Main Content: Bookings & Visas */}
          <div className="lg:col-span-8 space-y-12">
             <div>
               <div className="mb-8 flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4">
                 <div>
                   <h2 className="text-3xl md:text-4xl font-extrabold mb-2 text-[#111827]">
                     Manage <span className="text-[#F97316]">Bookings</span>
                   </h2>
                   <p className="text-[#475569] text-sm font-medium">Track your upcoming and past journeys with Agility Travels.</p>
                 </div>
               </div>

               {bookings.length > 0 ? (
                 <div className="grid grid-cols-1 gap-6">
                    {bookings.map((booking, idx) => (
                       <motion.div
                         key={booking.id}
                         initial={{ opacity: 0, x: 20 }}
                         animate={{ opacity: 1, x: 0 }}
                         transition={{ delay: idx * 0.08 }}
                         className="neu-surface p-7 md:p-8 rounded-[2.5rem] flex flex-col md:flex-row md:items-center justify-between gap-8 group transition-all duration-300"
                       >
                          <div className="flex items-center space-x-5">
                             <div className={cn(
                               "w-16 h-16 neu-inset-sm rounded-2xl flex items-center justify-center shrink-0",
                               booking.status === 'pending' ? "text-amber-600" :
                               booking.status === 'confirmed' ? "text-sky-600" :
                               "text-[#10B981]"
                             )}>
                                <Package size={30} />
                             </div>
                             <div>
                                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#475569] mb-1">
                                   <span className="font-mono tabular-nums">#{booking.id.slice(0, 8).toUpperCase()}</span>
                                   <span aria-hidden="true">·</span>
                                   <span className={cn(
                                     "font-bold capitalize",
                                     booking.status === 'pending' ? "text-amber-700" :
                                     booking.status === 'confirmed' ? "text-sky-700" :
                                     "text-emerald-700"
                                   )}>
                                     {booking.status}
                                   </span>
                                </div>
                                <h3 className="text-xl md:text-2xl font-bold text-[#111827] group-hover:text-[#EA580C] transition-colors tracking-tight">{booking.packageName}</h3>
                                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-2.5 text-xs font-semibold text-[#475569] tabular-nums">
                                   <span className="flex items-center">
                                      <Clock size={14} className="mr-1.5 text-[#475569]" />
                                      {new Date(booking.bookingDate).toLocaleDateString()}
                                   </span>
                                   <span className="flex items-center">
                                      <Users size={14} className="mr-1.5 text-[#475569]" />
                                      {booking.passengers.length} {booking.packageType === 'study-abroad' ? 'Students' : (booking.packageType === 'corporate' || booking.packageType === 'expo') ? 'Delegates' : 'Travelers'}
                                   </span>
                                </div>
                             </div>
                          </div>

                          <div className="text-left md:text-right flex flex-col items-start md:items-end shrink-0">
                             <p className="text-xs font-semibold text-[#475569] mb-1">Total Amount</p>
                             <p className="text-2xl md:text-3xl font-extrabold text-[#111827] tabular-nums">{formatCurrency(booking.totalAmount)}</p>
                             <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mt-4 w-full sm:w-auto">
                                <button 
                                  onClick={() => handleExportItineraryToSheets(booking)}
                                  disabled={exportingBookingId === booking.id}
                                  className="neu-btn px-4 py-2.5 text-[#059669] rounded-full text-xs font-bold flex items-center justify-center space-x-1.5 transition-all shrink-0 disabled:opacity-50 whitespace-nowrap"
                                >
                                  {exportingBookingId === booking.id ? (
                                    <>
                                      <Loader2 size={13} className="animate-spin" />
                                      <span>Exporting...</span>
                                    </>
                                  ) : (
                                    <>
                                      <FileText size={13} />
                                      <span>Export Itinerary ↗</span>
                                    </>
                                  )}
                                </button>
                                <button 
                                  onClick={() => handleOpenItineraryModule(booking)}
                                  className="neu-orange-btn px-5 py-2.5 text-white rounded-full text-xs font-bold flex items-center justify-center space-x-1.5 shrink-0 whitespace-nowrap"
                                >
                                   <Sparkles size={13} />
                                   <span>AI Itinerary</span>
                                </button>
                             </div>
                          </div>
                       </motion.div>
                    ))}
                 </div>
               ) : (
                 <div className="py-20 px-6 text-center neu-surface rounded-[2.5rem]">
                    <div className="w-20 h-20 neu-inset-sm rounded-full flex items-center justify-center mx-auto mb-6 text-[#475569]">
                       <Package size={38} />
                    </div>
                    <h3 className="text-2xl font-bold text-[#111827] mb-2">No active bookings yet</h3>
                    <p className="text-[#475569] text-sm max-w-sm mx-auto mb-8 font-medium">Explore our curated Umrah, Visa, and international travel packages to get started.</p>
                    <button 
                      onClick={() => navigate('/')}
                      className="neu-orange-btn px-10 py-4 text-white rounded-full font-bold text-sm whitespace-nowrap shrink-0"
                    >
                      Discover Packages
                    </button>
                 </div>
               )}
             </div>

             {/* Visa Requests Section */}
             <div className="pt-10 border-t border-slate-300/60">
                <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <h2 className="text-3xl font-extrabold mb-2 text-[#111827]">Visa <span className="text-[#F97316]">Tracking</span></h2>
                    <p className="text-[#475569] text-sm font-medium">Track your Umrah, UAE, and global visa requests and complete any pending documents.</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to="/visa-application?type=umrah"
                      className="neu-orange-btn px-4 py-2.5 rounded-full text-xs font-extrabold text-white whitespace-nowrap"
                    >
                      Apply Online
                    </Link>
                    <Link
                      to="/visa-status"
                      className="neu-btn px-4 py-2.5 rounded-full text-xs font-extrabold text-[#111827] whitespace-nowrap"
                    >
                      Live Tracker
                    </Link>
                  </div>
                </div>

                {visaRequests.length > 0 ? (
                  <div className="space-y-6">
                    {visaRequests.map((visa) => {
                      const docEval = evaluateVisaDocuments(visa.visaType, {
                        passportCopyUrl: visa.passportCopyUrl || profile?.passportCopyUrl,
                        photoWhiteBgUrl: visa.photoWhiteBgUrl || profile?.photoWhiteBgUrl,
                        idCardUrl: visa.idCardUrl || profile?.idCardUrl,
                        vaccinationCertUrl: visa.vaccinationCertUrl || profile?.vaccinationCertUrl,
                        bankStatementUrl: visa.bankStatementUrl || profile?.bankStatementUrl,
                        employmentLetterUrl: visa.employmentLetterUrl || profile?.employmentLetterUrl,
                        educationDegreeUrl: visa.educationDegreeUrl || profile?.educationDegreeUrl,
                      });
                      const attachedSpecs = [...docEval.requiredSpecs, ...docEval.optionalSpecs].filter((s) => s.uploaded && s.url);
                      const waUrl = buildVisaWhatsAppUrl(
                        buildVisaQueryText({
                          visaType: visa.visaType,
                          visaDuration: visa.visaDuration,
                          applicantName: visa.applicantName || profile?.displayName,
                          applicantPhone: visa.applicantPhone || profile?.phoneNumber,
                          passportNumber: visa.passportNumber || profile?.passportNumber,
                          preferredTravelDate: visa.preferredTravelDate,
                          docs: {
                            passportCopyUrl: visa.passportCopyUrl || profile?.passportCopyUrl,
                            photoWhiteBgUrl: visa.photoWhiteBgUrl || profile?.photoWhiteBgUrl,
                            idCardUrl: visa.idCardUrl || profile?.idCardUrl,
                            vaccinationCertUrl: visa.vaccinationCertUrl || profile?.vaccinationCertUrl,
                            bankStatementUrl: visa.bankStatementUrl || profile?.bankStatementUrl,
                            employmentLetterUrl: visa.employmentLetterUrl || profile?.employmentLetterUrl,
                            educationDegreeUrl: visa.educationDegreeUrl || profile?.educationDegreeUrl,
                          },
                          notes: visa.notes,
                          requestId: visa.id,
                        })
                      );

                      return (
                        <div key={visa.id} className="neu-surface p-6 md:p-7 rounded-[2rem] space-y-5">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-center space-x-4">
                              <div className="w-12 h-12 rounded-2xl neu-inset-sm flex items-center justify-center text-[#EA580C] shrink-0">
                                <Globe size={22} />
                              </div>
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <h4 className="font-bold text-[#111827] text-base">{visa.visaType}</h4>
                                  {docEval.config.priority === 'high' && (
                                    <span className="px-2.5 py-0.5 rounded-full bg-orange-100 text-[#C2410C] text-[10px] font-extrabold uppercase">
                                      Priority
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-[#475569] font-medium mt-0.5 tabular-nums">
                                  {visa.visaDuration ? `${visa.visaDuration} · ` : ''}
                                  Submitted {new Date(visa.submissionDate).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className={cn(
                                "px-3.5 py-1.5 rounded-full text-xs font-bold capitalize",
                                docEval.isComplete ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                              )}>
                                {docEval.isComplete ? 'Docs Complete' : `${docEval.missingRequired.length} Docs Missing`}
                              </span>
                              <span className={cn(
                                "px-4 py-1.5 rounded-full text-xs font-bold capitalize",
                                visa.status === 'approved' ? "bg-emerald-100 text-emerald-800" :
                                visa.status === 'rejected' ? "bg-rose-100 text-rose-800" :
                                visa.status === 'processing' ? "bg-sky-100 text-sky-800" :
                                "bg-amber-100 text-amber-800"
                              )}>
                                {visa.status}
                              </span>
                            </div>
                          </div>

                          {!docEval.isComplete && (
                            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="text-xs text-amber-950 font-medium">
                                <strong className="font-extrabold block text-amber-900 mb-0.5">
                                  Action Needed — Upload Missing Documents:
                                </strong>
                                <span>
                                  {docEval.missingRequired.map((m) => m.label).join(', ')}
                                </span>
                              </div>
                              <Link
                                to="/visa-status"
                                className="neu-orange-btn px-4 py-2 rounded-full text-xs font-extrabold text-white whitespace-nowrap shrink-0 text-center"
                              >
                                Complete Missing Docs
                              </Link>
                            </div>
                          )}

                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 pt-4 border-t border-slate-300/50 text-xs">
                            <div>
                              <span className="text-[#475569] font-semibold block mb-0.5">Applicant Name</span>
                              <span className="font-bold text-[#111827]">{visa.applicantName || profile?.displayName || 'N/A'}</span>
                            </div>
                            <div>
                              <span className="text-[#475569] font-semibold block mb-0.5">Phone Number</span>
                              <span className="font-bold text-[#111827] tabular-nums">{visa.applicantPhone || profile?.phoneNumber || 'N/A'}</span>
                            </div>
                            <div>
                              <span className="text-[#475569] font-semibold block mb-1">Attached Documents ({attachedSpecs.length})</span>
                              {attachedSpecs.length > 0 ? (
                                <div className="flex flex-wrap gap-2">
                                  {attachedSpecs.map((docItem) => (
                                    <a
                                      key={docItem.key}
                                      href={docItem.url}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="font-bold text-[#EA580C] hover:underline inline-flex items-center space-x-1"
                                    >
                                      <FileText size={12} />
                                      <span>{docItem.shortLabel}</span>
                                    </a>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-[#475569] italic">No documents attached yet</span>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="neu-btn px-4 py-2 rounded-full text-xs font-extrabold text-[#111827] inline-flex items-center gap-1.5"
                            >
                              <MessageCircle size={13} className="text-emerald-600" />
                              <span>Follow Up on WhatsApp Query</span>
                            </a>
                            <Link
                              to="/visa-status"
                              className="text-xs font-extrabold text-[#C2410C] hover:underline"
                            >
                              Open Full Tracker &amp; Upload →
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="neu-inset rounded-3xl p-10 text-center space-y-4">
                     <p className="text-sm font-semibold text-[#475569]">No active visa requests found.</p>
                     <div className="flex flex-wrap justify-center gap-3">
                       <Link
                         to="/visa-application?type=umrah"
                         className="neu-orange-btn px-6 py-3 rounded-full text-xs font-extrabold text-white"
                       >
                         Apply Umrah Visa Online
                       </Link>
                       <Link
                         to="/visa-application?type=uae"
                         className="neu-btn px-6 py-3 rounded-full text-xs font-extrabold text-[#111827]"
                       >
                         Apply UAE / Dubai Visa
                       </Link>
                     </div>
                  </div>
                )}
             </div>
          </div>
        </div>
      </div>

      {/* Visa Request Modal */}
      <AnimatePresence>
        {isRequestingVisa && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0F172A]/60 backdrop-blur-md p-4">
             <motion.div 
               initial={{ scale: 0.94, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               exit={{ scale: 0.94, opacity: 0 }}
               className="neu-surface-lg w-full max-w-3xl rounded-[2.5rem] overflow-hidden max-h-[92vh] flex flex-col"
             >
                <div className="p-6 md:p-8 border-b border-slate-300/60 flex justify-between items-center shrink-0">
                   <div>
                     <h3 className="text-xl font-extrabold text-[#111827]">Online Visa Application &amp; Query</h3>
                     <p className="text-xs text-[#475569] font-medium">Priority Umrah &amp; UAE Visa desk with automatic required-document validation.</p>
                   </div>
                   <button type="button" onClick={() => setIsRequestingVisa(false)} aria-label="Close modal" className="neu-btn p-2.5 rounded-xl text-[#475569] cursor-pointer">
                      <X size={20} />
                   </button>
                </div>
                
                <div className="p-6 md:p-8 overflow-y-auto flex-grow">
                  <VisaApplicationForm
                    compact
                    profile={profile}
                    initialVisaType="Umrah Visa"
                    onProfileDocsUpdated={(updates) => {
                      setProfile((prev) => (prev ? { ...prev, ...updates } : null));
                    }}
                    onSubmitted={(created) => {
                      setVisaRequests((prev) => [created, ...prev]);
                      setIsRequestingVisa(false);
                    }}
                    onCancel={() => setIsRequestingVisa(false)}
                  />
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* AI Personalized Itinerary Modal */}
      <AnimatePresence>
        {itineraryModalOpen && selectedBookingForItinerary && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center bg-[#0F172A]/60 backdrop-blur-md p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="neu-surface-lg w-full max-w-4xl rounded-[2.5rem] overflow-hidden flex flex-col max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="p-7 md:p-8 border-b border-slate-300/60 flex justify-between items-center">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 neu-orange-btn text-white rounded-xl flex items-center justify-center">
                    <Sparkles size={20} />
                  </div>
                  <div>
                    <h3 className="text-xl font-extrabold text-[#111827]">Personalized Travel Itinerary</h3>
                    <p className="text-xs text-[#475569] font-semibold">{selectedBookingForItinerary.packageName}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setItineraryModalOpen(false)} 
                  aria-label="Close modal"
                  className="neu-btn p-2.5 rounded-xl text-[#475569]"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-7 md:p-8 overflow-y-auto flex-grow">
                {itineraryLoading ? (
                  <div className="py-20 flex flex-col items-center justify-center text-center">
                    <div className="relative mb-8">
                      <div className="w-20 h-20 rounded-full border-4 border-slate-300 border-t-[#F97316] animate-spin" />
                      <div className="absolute inset-0 flex items-center justify-center text-[#F97316]">
                        <Sparkles size={24} />
                      </div>
                    </div>
                    <h4 className="text-xl font-bold text-[#111827] mb-2">Building Your Itinerary</h4>
                    <p className="text-[#475569] text-sm font-medium max-w-md">
                      {loadingMessages[loadingStep]}
                    </p>
                  </div>
                ) : activeItinerary ? (
                  <div className="space-y-6">
                    <div className="p-5 neu-inset rounded-3xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div>
                        <span className="text-xs font-bold text-[#EA580C] mb-1 inline-block">Active Preferences</span>
                        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-semibold text-[#475569]">
                          <span>Pace: {itineraryPreferences.pace}</span>
                          <span>·</span>
                          <span>Focus: {itineraryPreferences.interest}</span>
                          <span>·</span>
                          <span>Dietary: {itineraryPreferences.dietary}</span>
                          {(itineraryPreferences.travelingWithKids || itineraryPreferences.travelingWithElderly) && (
                            <>
                              <span>·</span>
                              <span>With: {[
                                itineraryPreferences.travelingWithKids ? "Kids" : null,
                                itineraryPreferences.travelingWithElderly ? "Seniors" : null
                              ].filter(Boolean).join(" & ")}</span>
                            </>
                          )}
                        </div>
                      </div>
                      <button 
                        onClick={() => setActiveItinerary('')}
                        className="neu-btn px-5 py-2.5 text-[#111827] hover:text-[#EA580C] font-bold text-xs rounded-full shrink-0 flex items-center space-x-1.5"
                      >
                        <Compass size={14} />
                        <span>Re-Configure</span>
                      </button>
                    </div>

                    <div className="prose prose-orange max-w-none text-[#1E293B] neu-surface p-6 rounded-3xl max-h-[50vh] overflow-y-auto">
                      <Markdown>{activeItinerary}</Markdown>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-8 max-w-2xl mx-auto py-4">
                    <div className="text-center max-w-md mx-auto mb-6">
                      <h4 className="text-2xl font-extrabold text-[#111827] mb-2">Configure Your Journey</h4>
                      <p className="text-[#475569] text-sm font-medium">Set your preferred pace and interests to generate a tailored day-by-day plan.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <label className="text-xs font-bold text-[#475569] flex items-center">
                          <Compass size={14} className="mr-1.5 text-[#EA580C]" />
                          <span>Pace & Intensity</span>
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          {['Relaxed', 'Balanced', 'Intense'].map((p) => (
                            <button
                              key={p}
                              type="button"
                              onClick={() => setItineraryPreferences({...itineraryPreferences, pace: p})}
                              className={cn(
                                "py-3 rounded-xl text-xs font-bold transition-all",
                                itineraryPreferences.pace === p 
                                  ? "neu-dark-panel text-white" 
                                  : "neu-btn text-[#475569]"
                              )}
                            >
                              {p}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-3">
                        <label className="text-xs font-bold text-[#475569] flex items-center">
                          <Utensils size={14} className="mr-1.5 text-[#EA580C]" />
                          <span>Dietary Focus</span>
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          {['Halal Only', 'Vegetarian', 'Standard'].map((d) => (
                            <button
                              key={d}
                              type="button"
                              onClick={() => setItineraryPreferences({...itineraryPreferences, dietary: d})}
                              className={cn(
                                "py-3 rounded-xl text-xs font-bold transition-all",
                                itineraryPreferences.dietary === d
                                  ? "neu-dark-panel text-white"
                                  : "neu-btn text-[#475569]"
                              )}
                            >
                              {d.split(' ')[0]}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="text-xs font-bold text-[#475569] flex items-center">
                        <Heart size={14} className="mr-1.5 text-[#EA580C]" />
                        <span>Daytime Exploration Focus</span>
                      </label>
                      <select
                        value={itineraryPreferences.interest}
                        onChange={e => setItineraryPreferences({...itineraryPreferences, interest: e.target.value})}
                        className="neu-inset w-full rounded-2xl px-5 py-4 text-sm font-bold text-[#111827] outline-none focus:ring-2 focus:ring-[#F97316]/30 appearance-none"
                      >
                        <option>Sightseeing & Landmarks</option>
                        <option>Spiritual & Pilgrimage Focus</option>
                        <option>Local Food & Culinary</option>
                        <option>Academic & Campus Prep</option>
                        <option>Corporate & Business Networking</option>
                        <option>Shopping & Leisure Focus</option>
                        <option>Adventure & Outdoor Activities</option>
                      </select>
                    </div>

                    <div className="space-y-3">
                      <label className="text-xs font-bold text-[#475569] block">Travel Party Considerations</label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <label className={cn(
                          "p-4 rounded-2xl flex items-center space-x-3 cursor-pointer transition-all",
                          itineraryPreferences.travelingWithKids ? "neu-surface ring-2 ring-[#F97316]/40" : "neu-inset-sm"
                        )}>
                          <input 
                            type="checkbox"
                            checked={itineraryPreferences.travelingWithKids}
                            onChange={e => setItineraryPreferences({...itineraryPreferences, travelingWithKids: e.target.checked})}
                            className="rounded text-[#F97316] focus:ring-[#F97316]/20 w-4 h-4"
                          />
                          <div className="flex items-center space-x-2">
                            <Baby size={16} className="text-[#EA580C]" />
                            <span className="text-xs font-bold text-[#111827]">Traveling with children</span>
                          </div>
                        </label>

                        <label className={cn(
                          "p-4 rounded-2xl flex items-center space-x-3 cursor-pointer transition-all",
                          itineraryPreferences.travelingWithElderly ? "neu-surface ring-2 ring-[#F97316]/40" : "neu-inset-sm"
                        )}>
                          <input 
                            type="checkbox"
                            checked={itineraryPreferences.travelingWithElderly}
                            onChange={e => setItineraryPreferences({...itineraryPreferences, travelingWithElderly: e.target.checked})}
                            className="rounded text-[#F97316] focus:ring-[#F97316]/20 w-4 h-4"
                          />
                          <div className="flex items-center space-x-2">
                            <Accessibility size={16} className="text-[#EA580C]" />
                            <span className="text-xs font-bold text-[#111827]">Traveling with seniors</span>
                          </div>
                        </label>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="text-xs font-bold text-[#475569] block">Special Requests / Preferences</label>
                      <textarea
                        value={itineraryPreferences.extraNotes}
                        onChange={e => setItineraryPreferences({...itineraryPreferences, extraNotes: e.target.value})}
                        placeholder="e.g., 'Celebrating an anniversary. We prefer walking tours and visiting historic mosques.'"
                        className="neu-inset w-full rounded-2xl px-5 py-4 text-sm font-medium text-[#111827] outline-none focus:ring-2 focus:ring-[#F97316]/30 h-28 resize-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="p-6 md:p-8 border-t border-slate-300/60 flex flex-col sm:flex-row justify-between items-center gap-4">
                <p className="text-xs text-[#475569] font-medium">
                  {activeItinerary ? "Save, print, or regenerate your itinerary anytime." : "Custom travel planning powered by Agility Concierge."}
                </p>
                <div className="flex space-x-3 w-full sm:w-auto justify-end">
                  {activeItinerary && !itineraryLoading && (
                    <button
                      onClick={handlePrintItinerary}
                      className="neu-btn px-6 py-3 text-[#111827] font-bold text-sm rounded-full flex items-center space-x-2"
                    >
                      <Printer size={16} />
                      <span>Print / PDF</span>
                    </button>
                  )}
                  <button
                    disabled={itineraryLoading}
                    onClick={activeItinerary ? () => setItineraryModalOpen(false) : handleGeneratePersonalizedItinerary}
                    className="neu-orange-btn px-8 py-3 text-white rounded-full font-bold text-sm disabled:opacity-50 flex items-center justify-center space-x-2 whitespace-nowrap shrink-0"
                  >
                    {itineraryLoading ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        <span>Creating Plan...</span>
                      </>
                    ) : activeItinerary ? (
                      <span>Done</span>
                    ) : (
                      <>
                        <Sparkles size={16} />
                        <span>Generate Itinerary</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
