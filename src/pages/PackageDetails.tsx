import { useState, useEffect, useRef, ChangeEvent } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { db, auth } from '@/src/lib/firebase';
import { doc, getDoc, addDoc, collection } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '@/src/lib/firebase';
import { TravelPackage, Booking, Passenger, ExpoPass } from '@/src/types';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, Clock, Users, ArrowLeft, ArrowRight, CheckCircle2, ShieldCheck, CreditCard, ChevronRight, Landmark, ScanFace, Sparkles, Loader2, Upload, User, Calendar, Download, Info, Facebook, MessageCircle, GraduationCap, Phone, Tag, Share2 } from 'lucide-react';
import { cn, formatCurrency, optimizeImageUrl, compressImage, ensureItineraryArray } from '@/src/lib/utils';
import { extractPassengerFromPassport } from '@/src/services/aiService';
import { useToast } from '@/src/components/layout/ToastContext';
import DynamicPassengerFields from '@/src/components/DynamicPassengerFields';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { jsPDF } from 'jspdf';
import Markdown from 'react-markdown';
import TourPackageSchema from '@/src/components/TourPackageSchema';
import { NeumorphicCornerContours } from '@/src/components/ui/NeumorphicDecor';

import { PackageDetailsSkeleton } from '@/src/components/SkeletonLoaders';
import { useDeviceView } from '@/src/context/DeviceViewContext';
import MobilePackageDetailsView from '@/src/components/mobile/MobilePackageDetailsView';

export default function PackageDetails() {
  const { isMobileView } = useDeviceView();
  const toast = useToast();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [pkg, setPkg] = useState<TravelPackage | null>(null);
  const [university, setUniversity] = useState<any | null>(null);
  const [programs, setPrograms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(1);
  const [createdBookingId, setCreatedBookingId] = useState<string>('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [scanningIndex, setScanningIndex] = useState<number | null>(null);
  const scanInputRef = useRef<HTMLInputElement>(null);
  const [activeImageIdx, setActiveImageIdx] = useState<number>(0);

  const generatePDF = () => {
    if (!pkg) return;
    
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      const primaryColor = [249, 115, 22]; // Orange-500 (#f97316)
      const secondaryColor = [30, 41, 59]; // Slate-800 (#1e293b)
      const grayColor = [100, 116, 139]; // Slate-500 (#64748b)
      const lightGrayColor = [241, 245, 249]; // Slate-100 (#f1f5f9)
      
      const bookingId = createdBookingId || Math.random().toString(36).substr(2, 9).toUpperCase();
      
      // Page setup & borders
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      
      // Accent top bar
      doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.rect(0, 0, pageWidth, 8, 'F');
      
      // Header: Logo / Company Name
      doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(26);
      doc.text('AGILITY TRAVELS', 15, 25);
      
      doc.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(10);
      doc.text('Umrah, Pilgrimage, Visa & Bespoke Corporate Tours', 15, 31);
      
      // Right header: Invoice details
      doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(14);
      doc.text('BOOKING TICKET', pageWidth - 15, 23, { align: 'right' });
      
      doc.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(9);
      doc.text(`Booking ID: #${bookingId}`, pageWidth - 15, 28, { align: 'right' });
      doc.text(`Date: ${new Date().toLocaleDateString()}`, pageWidth - 15, 33, { align: 'right' });
      
      // Horizontal Line
      doc.setDrawColor(226, 232, 240); // border-slate-200
      doc.setLineWidth(0.5);
      doc.line(15, 38, pageWidth - 15, 38);
      
      // Spiritual blessing if Umrah/Haj
      let yOffset = 46;
      if (pkg.type === 'umrah' || pkg.type === 'haj') {
        doc.setFillColor(250, 250, 249); // Warm stone
        doc.setDrawColor(231, 229, 228);
        doc.rect(15, yOffset, pageWidth - 30, 12, 'FD');
        
        doc.setFont('Helvetica', 'italic');
        doc.setFontSize(9);
        doc.setTextColor(120, 113, 108);
        doc.text('"May Allah accept your intentions and make your journey full of blessings."', pageWidth / 2, yOffset + 7.5, { align: 'center' });
        yOffset += 18;
      }
      
      // Main columns
      const leftColX = 15;
      const rightColX = pageWidth / 2 + 5;
      const colWidth = (pageWidth - 30 - 10) / 2;
      
      // Box 1: Booking Summary (Left)
      doc.setFillColor(248, 250, 252); // slate-50
      doc.rect(leftColX, yOffset, colWidth, 48, 'F');
      
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
      doc.text('PACKAGE INFORMATION', leftColX + 5, yOffset + 6);
      
      doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.setLineWidth(1);
      doc.line(leftColX + 5, yOffset + 8, leftColX + 25, yOffset + 8);
      
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
      doc.text('Selected Package:', leftColX + 5, yOffset + 15);
      doc.setFont('Helvetica', 'bold');
      doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
      doc.text(pkg.title, leftColX + 5, yOffset + 20);
      
      doc.setFont('Helvetica', 'normal');
      doc.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
      doc.text('Category Type:', leftColX + 5, yOffset + 27);
      doc.setFont('Helvetica', 'bold');
      doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
      doc.text(pkg.category.toUpperCase(), leftColX + 5, yOffset + 32);
      
      if (startDate && endDate) {
        doc.setFont('Helvetica', 'normal');
        doc.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
        doc.text('Travel Dates:', leftColX + 5, yOffset + 39);
        doc.setFont('Helvetica', 'bold');
        doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        doc.text(`${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}`, leftColX + 5, yOffset + 44);
      } else if (pkg.duration) {
        doc.setFont('Helvetica', 'normal');
        doc.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
        doc.text('Duration:', leftColX + 5, yOffset + 39);
        doc.setFont('Helvetica', 'bold');
        doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
        doc.text(pkg.duration, leftColX + 5, yOffset + 44);
      }
      
      // Box 2: Customer details (Right)
      doc.setFillColor(248, 250, 252);
      doc.rect(rightColX, yOffset, colWidth, 48, 'F');
      
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
      doc.text('CONTACT DETAILS', rightColX + 5, yOffset + 6);
      
      doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.setLineWidth(1);
      doc.line(rightColX + 5, yOffset + 8, rightColX + 25, yOffset + 8);
      
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
      doc.text('Contact Name:', rightColX + 5, yOffset + 15);
      doc.setFont('Helvetica', 'bold');
      doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
      doc.text(contactInfo.name || 'Valued Customer', rightColX + 5, yOffset + 20);
      
      doc.setFont('Helvetica', 'normal');
      doc.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
      doc.text('Email Address:', rightColX + 5, yOffset + 27);
      doc.setFont('Helvetica', 'bold');
      doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
      doc.text(contactInfo.email || 'N/A', rightColX + 5, yOffset + 32);
      
      doc.setFont('Helvetica', 'normal');
      doc.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
      doc.text('Phone Number:', rightColX + 5, yOffset + 39);
      doc.setFont('Helvetica', 'bold');
      doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
      doc.text(contactInfo.phone || 'N/A', rightColX + 5, yOffset + 44);
      
      yOffset += 56;
      
      // Payment block
      doc.setFillColor(255, 247, 237); // Light orange bg
      doc.setDrawColor(254, 215, 170); // border
      doc.rect(15, yOffset, pageWidth - 30, 18, 'FD');
      
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
      doc.text('PAYMENT SUMMARY', 20, yOffset + 7);
      
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(9);
      doc.text(`Method: ${paymentMethod === 'bank' ? 'Bank Transfer' : 'Credit/Debit Card'}${pkg.type === 'expo' && selectedExpoPass ? ` | Pass: ${selectedExpoPass.title}` : ''}`, 20, yOffset + 13);
      
      // Total amount
      const totalAmt = (pkg.price + (pkg.type === 'expo' && selectedExpoPass ? selectedExpoPass.price : 0)) * passengers.length;
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text(`Total Price: ${totalAmt.toLocaleString()} PKR`, pageWidth - 20, yOffset + 11, { align: 'right' });
      
      yOffset += 26;
      
      // Passenger list header
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
      doc.text('PASSENGER MANIFEST', 15, yOffset);
      
      doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.setLineWidth(1);
      doc.line(15, yOffset + 2, 35, yOffset + 2);
      
      yOffset += 7;
      
      // Passenger Table Header
      doc.setFillColor(241, 245, 249); // slate-100
      doc.rect(15, yOffset, pageWidth - 30, 8, 'F');
      
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(47, 55, 69);
      doc.text('No.', 18, yOffset + 5.5);
      doc.text('Full Name', 30, yOffset + 5.5);
      doc.text('Passport Number', 90, yOffset + 5.5);
      doc.text('Nationality', 135, yOffset + 5.5);
      doc.text('Gender / Age', 170, yOffset + 5.5);
      
      yOffset += 8;
      
      // Passenger rows
      passengers.forEach((passenger, index) => {
        // Draw alternate rows
        if (index % 2 === 1) {
          doc.setFillColor(248, 250, 252);
          doc.rect(15, yOffset, pageWidth - 30, 8, 'F');
        }
        
        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
        doc.text(`${index + 1}`, 18, yOffset + 5.5);
        doc.setFont('Helvetica', 'bold');
        doc.text(passenger.name || 'N/A', 30, yOffset + 5.5);
        doc.setFont('Helvetica', 'normal');
        doc.text(passenger.passportNumber || 'N/A', 90, yOffset + 5.5);
        doc.text(passenger.nationality || 'N/A', 135, yOffset + 5.5);
        doc.text(`${passenger.gender || 'N/A'} / ${passenger.age || 'N/A'}`, 170, yOffset + 5.5);
        
        yOffset += 8;
      });
      
      // Footer block
      const footerY = pageHeight - 40;
      doc.setDrawColor(241, 245, 249);
      doc.setLineWidth(0.5);
      doc.line(15, footerY, pageWidth - 15, footerY);
      
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
      doc.text('IMPORTANT INSTRUCTIONS:', 15, footerY + 6);
      
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
      doc.text('1. Please submit the proof of payment within 48 hours to confirm this booking reservation.', 15, footerY + 11);
      doc.text('2. Ensure your passport is valid for at least 6 months from the date of travel.', 15, footerY + 15);
      doc.text('3. Support and inquiries: contact@agilitytravels.pk | +92 315 425 6263', 15, footerY + 19);
      
      // Branding bottom
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text('Thank you for trusting Agility Travels.', pageWidth / 2, pageHeight - 10, { align: 'center' });
      
      doc.save(`AgilityTravels-BookingTicket-${bookingId}.pdf`);
      toast.success("PDF Invoice downloaded successfully!");
    } catch (err) {
      console.error("PDF Generation error:", err);
      toast.error("Failed to generate PDF. Please try again.");
    }
  };
  
  // Form State
  const [passengers, setPassengers] = useState<Passenger[]>([{ 
    name: '', 
    passportNumber: '', 
    age: 0, 
    dob: '', 
    gender: '', 
    nationality: '', 
    passportExpiry: '', 
    passportIssueDate: '', 
    issuingCountry: '' 
  }]);
  const [contactInfo, setContactInfo] = useState({ name: '', email: '', phone: '', address: '' });
  const [paymentMethod, setPaymentMethod] = useState('bank');
  const [passportFile, setPassportFile] = useState<File | null>(null);
  const [idCardFile, setIdCardFile] = useState<File | null>(null);
  const [educationDegreeFile, setEducationDegreeFile] = useState<File | null>(null);
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [selectedExpoPass, setSelectedExpoPass] = useState<ExpoPass | null>(null);
  
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatusText, setUploadStatusText] = useState('');

  useEffect(() => {
    async function load() {
      if (!id) return;
      const docRef = doc(db, 'packages', id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const pkgData = { id: docSnap.id, ...docSnap.data() } as TravelPackage;
        setPkg(pkgData);
        
        // Fetch university data if present
        if (pkgData.universityId) {
          const univRef = doc(db, 'universities', pkgData.universityId);
          const univSnap = await getDoc(univRef);
          if (univSnap.exists()) {
            setUniversity({ id: univSnap.id, ...univSnap.data() });
          }
          
          import('firebase/firestore').then(({ collection, query, where, getDocs }) => {
            const q = query(collection(db, 'studyPrograms'), where('universityId', '==', pkgData.universityId));
            getDocs(q).then((snapshot) => {
              const progs: any[] = [];
              snapshot.forEach((doc) => progs.push({ id: doc.id, ...doc.data() }));
              setPrograms(progs);
            });
          });
        }
      }
      setLoading(false);
    }
    load();
  }, [id]);

  useEffect(() => {
    if (pkg) {
      document.title = `${pkg.title} | Agility Travels`;
      if (pkg.expoPasses && pkg.expoPasses.length > 0 && !selectedExpoPass) {
        setSelectedExpoPass(pkg.expoPasses[0]);
      }
      
      const description = `Discover our premium ${pkg.title} package. Duration: ${pkg.duration}. Starting at ${pkg.price} ${pkg.currency}. View daily itineraries and book your spot today!`;
      
      const setMeta = (name: string, content: string, isProperty = false) => {
        const attr = isProperty ? 'property' : 'name';
        let meta = document.querySelector(`meta[${attr}="${name}"]`);
        if (!meta) {
          meta = document.createElement('meta');
          meta.setAttribute(attr, name);
          document.head.appendChild(meta);
        }
        meta.setAttribute('content', content);
      };

      setMeta('description', description);
      
      const baseKeywords = "Dubai Visit visa, Umrah Visa, malaysia visa, study abroad, Agility Travels";
      const dynamicKeywords = `${pkg.category}, ${pkg.title}, ${pkg.type}, ${pkg.locations || ''}`;
      const keywords = `${dynamicKeywords}, ${baseKeywords}`.split(',').map(k => k.trim()).filter(Boolean).join(', ');
      setMeta('keywords', keywords);
      
      setMeta('og:title', `${pkg.title} | Agility Travels`, true);
      setMeta('og:description', description, true);
      setMeta('og:type', 'product', true);
      
      const imageUrl = pkg.images && pkg.images.length > 0 ? pkg.images[0] : 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=1200';
      setMeta('og:image', imageUrl, true);
      
      setMeta('twitter:card', 'summary_large_image');
      setMeta('twitter:title', `${pkg.title} | Agility Travels`);
      setMeta('twitter:description', description);
      setMeta('twitter:image', imageUrl);
      
      let canonical = document.querySelector('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.setAttribute('rel', 'canonical');
        document.head.appendChild(canonical);
      }
      canonical.setAttribute('href', window.location.href);

      // Inject Product / Offer Structured Data Schema for Google Rich Snippets
      const oldJsonLd = document.getElementById('seo-structured-data-package');
      if (oldJsonLd) oldJsonLd.remove();
      
      const script = document.createElement('script');
      script.id = 'seo-structured-data-package';
      script.type = 'application/ld+json';
      
      // Generate Product Schema
      const productSchema = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        'name': pkg.title,
        'image': pkg.images && pkg.images.length > 0 ? pkg.images : [imageUrl],
        'description': description,
        'category': pkg.category,
        'offers': {
          '@type': 'Offer',
          'url': window.location.href,
          'price': pkg.price,
          'priceCurrency': pkg.currency || 'PKR',
          'availability': 'https://schema.org/InStock',
          'seller': {
            '@type': 'TravelAgency',
            'name': 'Agility Travels',
            'url': window.location.origin
          }
        },
        'additionalProperty': [
          {
            '@type': 'PropertyValue',
            'name': 'Duration',
            'value': pkg.duration
          },
          {
            '@type': 'PropertyValue',
            'name': 'Category',
            'value': pkg.category
          }
        ]
      };

      // Generate Breadcrumb Schema
      const breadcrumbSchema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        'itemListElement': [
          {
            '@type': 'ListItem',
            'position': 1,
            'name': 'Home',
            'item': window.location.origin
          },
          {
            '@type': 'ListItem',
            'position': 2,
            'name': 'Packages',
            'item': `${window.location.origin}/packages/all`
          },
          {
            '@type': 'ListItem',
            'position': 3,
            'name': pkg.title,
            'item': window.location.href
          }
        ]
      };
      
      // Combine schemas in an array for Google
      script.text = JSON.stringify([productSchema, breadcrumbSchema]);
      document.head.appendChild(script);
    }
    
    return () => {
      const oldJsonLd = document.getElementById('seo-structured-data-package');
      if (oldJsonLd) oldJsonLd.remove();
    };
  }, [pkg]);

  const addPassenger = () => {
    setPassengers([...passengers, { 
      name: '', 
      passportNumber: '', 
      age: 0, 
      dob: '', 
      gender: '', 
      nationality: '', 
      passportExpiry: '', 
      passportIssueDate: '', 
      issuingCountry: '' 
    }]);
  };

  const removePassenger = (index: number) => {
    if (passengers.length > 1) {
      setPassengers(passengers.filter((_, i) => i !== index));
    }
  };

  const handlePassengerChange = (index: number, field: string, value: string | number) => {
    const updated = [...passengers];
    updated[index] = { ...updated[index], [field]: value };
    setPassengers(updated);
  };

  const handleAIScan = async (index: number, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setScanningIndex(index);
    
    try {
      // Compress image client-side before sending to AI (faster and fits body limits perfectly)
      const { base64, mimeType } = await compressImage(file, 1200, 0.85);

      const result = await extractPassengerFromPassport(base64, mimeType);
      if (result) {
        handlePassengerChange(index, 'name', result.name);
        handlePassengerChange(index, 'passportNumber', result.passportNumber);
        handlePassengerChange(index, 'age', result.age);
        if (result.dob) handlePassengerChange(index, 'dob', result.dob);
        if (result.gender) handlePassengerChange(index, 'gender', result.gender);
        if (result.nationality) handlePassengerChange(index, 'nationality', result.nationality);
        if (result.passportExpiry) handlePassengerChange(index, 'passportExpiry', result.passportExpiry);
        if (result.passportIssueDate) handlePassengerChange(index, 'passportIssueDate', result.passportIssueDate);
        if (result.issuingCountry) handlePassengerChange(index, 'issuingCountry', result.issuingCountry);
        toast.success("Passport scanned! All fields auto-completed by AI ✨");
      } else {
        toast.error("AI could not extract details. Please enter manually.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Extraction failed.");
    } finally {
      setScanningIndex(null);
      if (e.target) e.target.value = '';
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
    // Compress image client-side before uploading (faster, saves storage and bandwidth)
    const { base64, mimeType } = await compressImage(file, 1500, 0.85);
    const response = await fetch("/api/upload", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        fileName: file.type.startsWith('image/') ? `${file.name.split('.')[0]}.jpg` : file.name,
        fileType: mimeType,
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

  const handleBookingSubmit = async () => {
    if (!auth.currentUser || !pkg) {
      toast.error("Please sign in to book a package");
      navigate('/login');
      return;
    }

    setBookingLoading(true);
    try {
      let driveFileIds: string[] = [];
      let passportUrl = '';
      let idCardUrl = '';
      let educationDegreeUrl = '';
      const filesToUpload: File[] = [];
      if (passportFile) filesToUpload.push(passportFile);
      if (idCardFile) filesToUpload.push(idCardFile);
      if (educationDegreeFile) filesToUpload.push(educationDegreeFile);

      const userId = auth.currentUser.uid;

      if (passportFile) {
        setUploadProgress(10);
        setUploadStatusText("Uploading Passport Copy...");
        try {
          const storageRef = ref(storage, `clients/${userId}/documents/passport-${Date.now()}`);
          const snapshot = await uploadBytes(storageRef, passportFile);
          passportUrl = await getDownloadURL(snapshot.ref);
        } catch (err) {
          console.warn("Firebase Storage failed for passport, trying fallback:", err);
          passportUrl = await uploadFileToBackend(passportFile).catch(() => '');
        }
      }

      if (idCardFile) {
        setUploadProgress(30);
        setUploadStatusText("Uploading ID Card Copy...");
        try {
          const storageRef = ref(storage, `clients/${userId}/documents/idcard-${Date.now()}`);
          const snapshot = await uploadBytes(storageRef, idCardFile);
          idCardUrl = await getDownloadURL(snapshot.ref);
        } catch (err) {
          console.warn("Firebase Storage failed for ID card, trying fallback:", err);
          idCardUrl = await uploadFileToBackend(idCardFile).catch(() => '');
        }
      }

      if (educationDegreeFile) {
        setUploadProgress(45);
        setUploadStatusText("Uploading Education Degree...");
        try {
          const storageRef = ref(storage, `clients/${userId}/documents/education_degree-${Date.now()}`);
          const snapshot = await uploadBytes(storageRef, educationDegreeFile);
          educationDegreeUrl = await getDownloadURL(snapshot.ref);
        } catch (err) {
          console.warn("Firebase Storage failed for education degree, trying fallback:", err);
          educationDegreeUrl = await uploadFileToBackend(educationDegreeFile).catch(() => '');
        }
      }

      // 2. Upload to Google Drive as additional backup if required
      if (filesToUpload.length > 0) {
        const { uploadBookingDocuments } = await import('@/src/services/googleDriveService');
        const catFolder = pkg.type === 'study-abroad' ? 'Study Abroad' : 
                          (pkg.type === 'expo' || pkg.type === 'corporate') ? 'Expo Bookings' : 
                          pkg.type === 'umrah' ? 'Umrah' : 'General Bookings';
        
        try {
           driveFileIds = await uploadBookingDocuments(
             catFolder,
             new Date().toISOString().split('T')[0],
             contactInfo.name || passengers[0].name || auth.currentUser.displayName || 'Unknown Client',
             filesToUpload,
             (progress, statusText) => {
               setUploadProgress(50 + Math.floor(progress / 2));
               setUploadStatusText(`Google Drive Sync: ${statusText}`);
             }
           );
        } catch(e) {
           console.error("Failed to upload to Google Drive:", e);
           // Allow booking to proceed without Google Drive, since we have backend upload!
        }
      }

      const bookingData: any = {
        userId: auth.currentUser.uid,
        packageId: pkg.id,
        packageName: pkg.title,
        packageType: pkg.type,
        status: 'pending',
        paymentStatus: 'unpaid',
        paymentMethod: paymentMethod,
        totalAmount: (pkg.price + (pkg.type === 'expo' && selectedExpoPass ? selectedExpoPass.price : 0)) * passengers.length,
        amountPaid: 0,
        bookingDate: new Date().toISOString(),
        passengers: passengers,
        contactName: contactInfo.name,
        contactEmail: contactInfo.email,
        contactPhone: contactInfo.phone,
        contactAddress: contactInfo.address,
        ...(passportUrl ? { passportUrl } : {}),
        ...(idCardUrl ? { idCardUrl } : {}),
        ...(educationDegreeUrl ? { educationDegreeUrl } : {}),
        notes: (driveFileIds.length > 0 ? `Uploaded ${driveFileIds.length} document(s) to Google Drive. ` : '') + 
               (pkg.type === 'expo' && selectedExpoPass ? `Selected Pass: ${selectedExpoPass.title} (+${formatCurrency(selectedExpoPass.price)}).` : ''),
        preferredStartDate: startDate ? startDate.toISOString().split('T')[0] : '',
        preferredEndDate: endDate ? endDate.toISOString().split('T')[0] : '',
        ...(pkg.type === 'expo' && selectedExpoPass ? { selectedExpoPassTitle: selectedExpoPass.title, selectedExpoPassPrice: selectedExpoPass.price } : {}),
      };

      const docRef = await addDoc(collection(db, 'bookings'), bookingData);
      setCreatedBookingId(docRef.id);

      // Trigger automated booking confirmation email
      try {
        await fetch('/api/booking-confirmation', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: contactInfo.email || auth.currentUser.email,
            booking: {
              ...bookingData,
              preferredStartDate: startDate ? startDate.toLocaleDateString() : '',
              preferredEndDate: endDate ? endDate.toLocaleDateString() : '',
            }
          })
        });
      } catch (emailErr) {
        console.error("Failed to send booking confirmation email:", emailErr);
      }

      setStep(4); // Success
      toast.success("Package booked successfully!");
    } catch (e) {
      console.error(e);
      toast.error("Booking failed. Please check your connection.");
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) return <div className="bg-[#E6ECF2] min-h-screen"><PackageDetailsSkeleton /></div>;
  if (!pkg) return <div className="pt-32 min-h-screen bg-[#E6ECF2] text-center text-red-600 font-bold">Package not found.</div>;

  if (isMobileView) {
    return (
      <MobilePackageDetailsView
        pkg={pkg}
        bookingLoading={bookingLoading}
      />
    );
  }

  const totalAmount = (pkg.price + (pkg.type === 'expo' && selectedExpoPass ? selectedExpoPass.price : 0)) * passengers.length;

  return (
    <main className="bg-[#E6ECF2] min-h-screen pt-28 pb-20 relative overflow-hidden" aria-label={`Package details for ${pkg.title}`}>
      <NeumorphicCornerContours />
      <TourPackageSchema pkg={pkg} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <Link
          to={`/packages/${pkg.type}`}
          className="inline-flex items-center gap-2 neu-btn px-5 py-2.5 rounded-full text-xs font-extrabold text-[#111827] mb-7"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Results</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column */}
          <div className="lg:col-span-8">
            <div className="mb-7">
              <div className="flex items-center space-x-2 text-[#111827] mb-3">
                <Tag size={13} className="text-[#F97316]" />
                <span className="text-[11px] uppercase font-extrabold tracking-widest">
                  {pkg.type?.replace('-', ' ')}
                </span>
                <span className="text-slate-400">•</span>
                <span className="text-[11px] uppercase font-extrabold tracking-widest text-slate-600">
                  {pkg.category}
                </span>
              </div>

              <h1 className="text-3xl md:text-5xl font-black text-[#111827] leading-tight mb-5">
                {pkg.title}
              </h1>

              {/* Share Buttons */}
              <div className="flex items-center gap-3 mb-6">
                <span className="text-[10px] font-extrabold text-slate-600 uppercase tracking-widest">
                  Share this package:
                </span>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 flex items-center justify-center neu-btn text-[#1877F2] rounded-xl"
                  title="Share on Facebook"
                >
                  <Facebook size={15} />
                </a>
                <a
                  href={`https://api.whatsapp.com/send?text=${encodeURIComponent(pkg.title + ' - Check this out: ' + window.location.href)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 flex items-center justify-center neu-btn text-[#10B981] rounded-xl"
                  title="Share on WhatsApp"
                >
                  <MessageCircle size={15} />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(window.location.href);
                    toast.success('Package link copied!');
                  }}
                  className="w-9 h-9 flex items-center justify-center neu-btn text-[#111827] rounded-xl cursor-pointer"
                  title="Copy Link"
                >
                  <Share2 size={14} />
                </button>
              </div>

              {/* Meta Row */}
              <div className="flex flex-wrap gap-6 items-center text-xs text-slate-700 font-bold mb-6">
                <div className="flex items-center gap-1.5">
                  <MapPin size={15} className="text-[#1E293B]" />
                  <span>{pkg.locations || 'Various Locations'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock size={15} className="text-[#1E293B]" />
                  <span>{pkg.duration}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Users size={15} className="text-[#1E293B]" />
                  <span>Up to {pkg.inventoryCount} Slots</span>
                </div>
              </div>
            </div>

            {/* 3-Step Neumorphic Stepper */}
            {step < 4 && (
              <div className="flex items-center justify-between mb-9 max-w-md">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center flex-grow">
                    <button
                      type="button"
                      onClick={() => i < step && setStep(i)}
                      className={cn(
                        'w-10 h-10 rounded-full flex items-center justify-center font-extrabold text-sm transition-all',
                        step >= i
                          ? 'neu-orange-btn text-white cursor-pointer'
                          : 'neu-surface-sm text-slate-600 cursor-default'
                      )}
                    >
                      {step > i ? <CheckCircle2 size={17} /> : i}
                    </button>
                    {i < 3 && (
                      <div
                        className={cn(
                          'h-1.5 flex-grow mx-3 rounded-full',
                          step > i ? 'bg-[#F97316]' : 'neu-inset-sm'
                        )}
                      />
                    )}
                  </div>
                ))}
              </div>
            )}

            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 16 }}
                  key="step1"
                >
                  {/* Raised Neumorphic Image Gallery Frame */}
                  <div className="space-y-4 mb-8">
                    <div className="neu-surface-lg rounded-[28px] p-2 relative group">
                      <div className="rounded-[22px] overflow-hidden h-[290px] md:h-[420px] bg-[#111827] relative">
                        <img
                          src={optimizeImageUrl(
                            pkg.images?.[activeImageIdx] ||
                              pkg.images?.[0] ||
                              'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa',
                            1200,
                            80
                          )}
                          alt={`${pkg.title || 'Package'} - View ${activeImageIdx + 1}`}
                          className="w-full h-full object-cover transition-all duration-500"
                          referrerPolicy="no-referrer"
                        />
                        {pkg.images && pkg.images.length > 1 && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                setActiveImageIdx((prev) =>
                                  prev === 0 ? pkg.images.length - 1 : prev - 1
                                )
                              }
                              className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 neu-btn rounded-full text-[#111827] opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer"
                            >
                              <ArrowLeft size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setActiveImageIdx((prev) =>
                                  prev === pkg.images.length - 1 ? 0 : prev + 1
                                )
                              }
                              className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 neu-btn rounded-full text-[#111827] opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer"
                            >
                              <ArrowRight size={16} />
                            </button>
                          </>
                        )}

                        <div className="absolute bottom-4 right-4 bg-[#111827]/85 backdrop-blur-md text-white text-[10px] font-extrabold uppercase tracking-widest px-3.5 py-1.5 rounded-full border border-white/15">
                          {(pkg.type || 'VIEW').toUpperCase()} {pkg.images && pkg.images.length > 0 ? activeImageIdx + 1 : 0} OF {(pkg.images && pkg.images.length) || 0}
                        </div>
                      </div>
                    </div>

                    {pkg.images && pkg.images.length > 1 && (
                      <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                        {pkg.images.map((img, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setActiveImageIdx(idx)}
                            className={cn(
                              'w-24 h-16 rounded-2xl overflow-hidden flex-shrink-0 p-1 transition-all cursor-pointer',
                              activeImageIdx === idx
                                ? 'neu-orange-btn'
                                : 'neu-surface-sm opacity-80 hover:opacity-100'
                            )}
                          >
                            <img
                              src={optimizeImageUrl(img, 150, 100)}
                              alt={`${pkg.title || 'Package'} thumbnail ${idx + 1}`}
                              className="w-full h-full object-cover rounded-xl"
                              referrerPolicy="no-referrer"
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Dark Navy Conversion Banner */}
                  <div className="neu-dark-panel rounded-[26px] p-7 md:p-8 mb-10 text-white">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                      <div>
                        <h3 className="text-xl font-extrabold mb-2">Have questions about this package?</h3>
                        <p className="text-slate-300 text-xs md:text-sm max-w-md font-medium leading-relaxed">
                          Inquire about <strong className="text-white">Saudi Arab Visa</strong>,{' '}
                          <strong className="text-white">Umrah Visa</strong>, or{' '}
                          <strong className="text-white">Dubai Visit Visa (UAE)</strong>. We process all documents fast from Lahore with 24/7 support.
                        </p>
                      </div>
                      <div className="flex flex-col gap-3 shrink-0 w-full md:w-56">
                        <a
                          href="tel:03154256263"
                          className="bg-white text-[#111827] px-5 py-3 rounded-full font-extrabold text-xs hover:bg-orange-50 transition-all flex items-center justify-center gap-2 shadow-md"
                        >
                          <Phone size={14} /> <span>0315 425 6263</span>
                        </a>
                        <a
                          href={`https://wa.me/923154256263?text=${encodeURIComponent(`Inquiry about: ${pkg.title}`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-[#10B981] hover:bg-[#059669] text-white px-5 py-3 rounded-full font-extrabold text-xs transition-all flex items-center justify-center gap-2 shadow-[0_6px_16px_rgba(16,185,129,0.35)]"
                        >
                          <MessageCircle size={14} /> <span>WhatsApp Inquiry</span>
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Package Overview & Details */}
                  <div className="space-y-8">
                    <div className="neu-surface rounded-[28px] p-7 md:p-8">
                      <h3 className="text-2xl font-black text-[#111827] mb-3">About this package</h3>
                      <p className="text-slate-700 leading-relaxed text-sm md:text-base">{pkg.description}</p>

                      {pkg.programFocus && (
                        <div className="mt-6">
                          <h4 className="text-sm font-extrabold uppercase tracking-wider text-slate-600 mb-2">
                            Program Focus
                          </h4>
                          <div className="inline-flex items-center gap-2.5 neu-inset px-5 py-3 rounded-2xl font-bold text-sm text-[#EA580C]">
                            <CheckCircle2 size={18} />
                            <span>{pkg.programFocus}</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {university && (
                      <div className="neu-surface rounded-[28px] p-7 md:p-8">
                        <h3 className="text-2xl font-black text-[#111827] mb-5 flex items-center gap-2.5">
                          <GraduationCap size={24} className="text-[#F97316]" />
                          <span>Partner University</span>
                        </h3>
                        <div className="neu-inset p-6 rounded-2xl flex flex-col md:flex-row gap-6 items-start">
                          {university.logoUrl && (
                            <img
                              src={university.logoUrl}
                              alt={university.name}
                              className="w-24 h-24 object-contain bg-white rounded-2xl p-2 shadow-sm shrink-0"
                            />
                          )}
                          <div>
                            <h4 className="text-xl font-extrabold text-[#111827] mb-1">{university.name}</h4>
                            <p className="text-xs font-bold text-slate-600 flex items-center gap-1 mb-3">
                              <MapPin size={14} /> {university.city ? `${university.city}, ` : ''}
                              {university.country}
                            </p>
                            {university.website && (
                              <a
                                href={university.website}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#2563EB] hover:underline font-extrabold text-xs uppercase tracking-wider inline-block"
                              >
                                Visit Official Website
                              </a>
                            )}
                          </div>
                        </div>

                        {programs.length > 0 && (
                          <div className="mt-6">
                            <h4 className="text-base font-extrabold text-[#111827] mb-3">
                              Available Study Programs
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {programs.map((prog) => (
                                <div key={prog.id} className="neu-surface-sm rounded-2xl p-5">
                                  <div className="flex justify-between items-start gap-2 mb-2">
                                    <h5 className="font-extrabold text-[#111827] text-sm">{prog.name}</h5>
                                    <span className="text-[10px] font-extrabold neu-inset-sm text-[#EA580C] px-2.5 py-1 rounded-full uppercase">
                                      {prog.level}
                                    </span>
                                  </div>
                                  <p className="text-xs font-bold text-slate-600 mb-3">
                                    {prog.field} • {prog.duration}
                                  </p>
                                  <div>
                                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                                      Est. Tuition
                                    </p>
                                    <p className="text-sm font-black text-emerald-700">
                                      {prog.tuitionFee?.toLocaleString()} {prog.currency}
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {pkg.includedServices && pkg.includedServices.length > 0 && (
                      <div className="neu-surface rounded-[28px] p-7 md:p-8">
                        <h3 className="text-2xl font-black text-[#111827] mb-5">Included Services</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                          {pkg.includedServices.map((service, idx) => (
                            <div
                              key={idx}
                              className="flex items-center space-x-2.5 neu-inset-sm text-emerald-800 px-4 py-3 rounded-2xl font-bold text-xs"
                            >
                              <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                              <span>{service}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {pkg.itineraryDetails && pkg.itineraryDetails.length > 0 ? (
                      <div className="neu-surface rounded-[28px] p-7 md:p-8">
                        <h3 className="text-2xl font-black text-[#111827] mb-5">Detailed Itinerary</h3>
                        <div className="space-y-4">
                          {pkg.itineraryDetails.map((detail, idx) => (
                            <div key={idx} className="neu-inset p-5 rounded-2xl">
                              <h4 className="font-extrabold text-[#111827] text-base mb-2 flex items-center">
                                <span className="w-7 h-7 rounded-full neu-orange-btn text-white flex items-center justify-center text-xs font-bold mr-3 shrink-0">
                                  {idx + 1}
                                </span>
                                {detail.title}
                              </h4>
                              <p className="text-slate-700 text-sm ml-10 whitespace-pre-wrap leading-relaxed">
                                {detail.description}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="neu-surface rounded-[28px] p-7 md:p-8">
                        <h3 className="text-2xl font-black text-[#111827] mb-4">Itinerary</h3>
                        {pkg.itinerary && typeof pkg.itinerary === 'string' ? (
                          <div className="prose prose-slate max-w-none neu-inset p-6 rounded-2xl leading-relaxed text-slate-700 whitespace-pre-line text-sm">
                            <Markdown>{pkg.itinerary}</Markdown>
                          </div>
                        ) : (
                          <ul className="space-y-3">
                            {ensureItineraryArray(pkg.itinerary).map((item, idx) => (
                              <li key={idx} className="flex items-start">
                                <span className="w-6 h-6 rounded-full neu-orange-btn text-white flex items-center justify-center text-[10px] font-bold mr-3 shrink-0 mt-0.5">
                                  {idx + 1}
                                </span>
                                <span className="text-slate-700 text-sm font-medium">{item}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}

                    {pkg.additionalInfo && pkg.additionalInfo.length > 0 && (
                      <div>
                        <h3 className="text-2xl font-black text-[#111827] mb-5 tracking-tight flex items-center gap-2">
                          <Sparkles className="text-[#F97316] w-5 h-5" />
                          <span>Key Terms & Essential Info</span>
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {pkg.additionalInfo.map((info, idx) => {
                            const lines = info.description.split('\n').filter((line) => line.trim() !== '');
                            return (
                              <div key={idx} className="neu-surface rounded-[24px] p-6">
                                <div className="flex items-center space-x-3 mb-4">
                                  <div className="w-9 h-9 neu-inset-sm rounded-xl flex items-center justify-center text-[#EA580C] shrink-0">
                                    <Info size={16} />
                                  </div>
                                  <h4 className="font-extrabold text-[#111827] text-sm">{info.title}</h4>
                                </div>
                                <div className="space-y-2">
                                  {lines.map((line, lIdx) => {
                                    const cleanLine = line.replace(/^[•\-\*\s]+/, '');
                                    return (
                                      <div key={lIdx} className="flex items-start text-xs text-slate-700 leading-relaxed gap-2.5">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#F97316] mt-1.5 shrink-0" />
                                        <span className="font-medium">{cleanLine}</span>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Tiers & Passes */}
                    {pkg.expoPasses && pkg.expoPasses.length > 0 && (
                      <div>
                        <h3 className="text-2xl font-black text-[#111827] mb-2 tracking-tight flex items-center gap-2">
                          <CreditCard className="text-[#F97316] w-5 h-5" />
                          <span>Choose Your Package Tier / Pass</span>
                        </h3>
                        <p className="text-xs text-slate-600 font-medium mb-6 leading-relaxed">
                          Select the option below that best suits your needs. The selected tier price is calculated per delegate.
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {pkg.expoPasses.map((pass, idx) => {
                            const isSelected = selectedExpoPass?.id === pass.id;
                            return (
                              <button
                                type="button"
                                key={pass.id || idx}
                                onClick={() => setSelectedExpoPass(pass)}
                                className={cn(
                                  'w-full text-left rounded-[26px] p-6 transition-all flex flex-col justify-between cursor-pointer',
                                  isSelected
                                    ? 'neu-inset border-2 border-[#F97316]'
                                    : 'neu-surface hover:-translate-y-0.5'
                                )}
                              >
                                <div className="space-y-3.5">
                                  <div className="flex justify-between items-start gap-2">
                                    <div>
                                      <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full neu-surface-sm text-[#EA580C]">
                                        {pass.badgeColor || 'Pass'}
                                      </span>
                                      <h4 className="font-black text-[#111827] text-base mt-2 leading-tight">
                                        {pass.title}
                                      </h4>
                                    </div>
                                    <div className="text-right shrink-0">
                                      <span className="text-[10px] text-slate-500 font-bold block uppercase">
                                        Pass price
                                      </span>
                                      <span className="font-extrabold text-[#111827] text-sm">
                                        {pass.price === 0 ? 'Free / Incl.' : `+ ${formatCurrency(pass.price)}`}
                                      </span>
                                    </div>
                                  </div>

                                  <p className="text-xs text-slate-600 leading-relaxed font-medium">
                                    {pass.description}
                                  </p>

                                  {pass.features && pass.features.length > 0 && (
                                    <div className="space-y-1.5 pt-2 border-t border-slate-300/60">
                                      {pass.features.map((feat, fIdx) => (
                                        <div key={fIdx} className="flex items-center text-[11px] text-slate-700 font-bold gap-2">
                                          <CheckCircle2
                                            size={12}
                                            className={isSelected ? 'text-[#F97316]' : 'text-slate-500'}
                                          />
                                          <span>{feat}</span>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>

                                <div className="flex justify-between items-center mt-5 pt-4 border-t border-slate-300/60">
                                  <span className="text-[10px] font-extrabold text-slate-600 uppercase">
                                    {pass.slotsAvailable !== undefined && pass.slotsTotal !== undefined
                                      ? pass.slotsAvailable <= 0
                                        ? 'Fully Booked'
                                        : `${pass.slotsAvailable} / ${pass.slotsTotal} Left`
                                      : 'Unlimited Access'}
                                  </span>
                                  <span
                                    className={cn(
                                      'px-3.5 py-1.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider',
                                      isSelected
                                        ? 'neu-orange-btn text-white'
                                        : 'neu-surface-sm text-slate-700'
                                    )}
                                  >
                                    {isSelected ? 'Selected' : 'Select'}
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 16 }}
                  key="step2"
                  className="space-y-7"
                >
                  <h3 className="text-2xl font-black text-[#111827]">
                    {pkg.type === 'study-abroad'
                      ? 'Student & Contact Details'
                      : pkg.type === 'corporate' || pkg.type === 'expo'
                      ? 'Delegate & Contact Details'
                      : 'Passenger & Contact Details'}
                  </h3>

                  {/* Primary Contact Info */}
                  <div className="neu-surface p-6 md:p-7 rounded-[26px] space-y-4">
                    <h4 className="text-xs font-extrabold text-[#111827] uppercase tracking-wider mb-2 flex items-center">
                      <User size={15} className="mr-2 text-[#F97316]" />
                      Primary Contact Information
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-extrabold text-slate-600 uppercase tracking-wider mb-2">
                          Full Name
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Primary Contact Name"
                          className="w-full neu-inset rounded-xl px-4 py-3 text-sm font-semibold text-[#111827] placeholder:text-slate-500 outline-none focus:ring-2 focus:ring-orange-500/30"
                          value={contactInfo.name}
                          onChange={(e) => setContactInfo({ ...contactInfo, name: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-extrabold text-slate-600 uppercase tracking-wider mb-2">
                          Email Address
                        </label>
                        <input
                          type="email"
                          required
                          placeholder="Email Address"
                          className="w-full neu-inset rounded-xl px-4 py-3 text-sm font-semibold text-[#111827] placeholder:text-slate-500 outline-none focus:ring-2 focus:ring-orange-500/30"
                          value={contactInfo.email}
                          onChange={(e) => setContactInfo({ ...contactInfo, email: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-extrabold text-slate-600 uppercase tracking-wider mb-2">
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          required
                          placeholder="Phone / WhatsApp"
                          className="w-full neu-inset rounded-xl px-4 py-3 text-sm font-semibold text-[#111827] placeholder:text-slate-500 outline-none focus:ring-2 focus:ring-orange-500/30"
                          value={contactInfo.phone}
                          onChange={(e) => setContactInfo({ ...contactInfo, phone: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-extrabold text-slate-600 uppercase tracking-wider mb-2">
                          Residential Address
                        </label>
                        <input
                          type="text"
                          placeholder="City, Country"
                          className="w-full neu-inset rounded-xl px-4 py-3 text-sm font-semibold text-[#111827] placeholder:text-slate-500 outline-none focus:ring-2 focus:ring-orange-500/30"
                          value={contactInfo.address}
                          onChange={(e) => setContactInfo({ ...contactInfo, address: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Preferred Travel Dates */}
                  <div className="neu-surface p-6 md:p-7 rounded-[26px] space-y-4">
                    <h4 className="text-xs font-extrabold text-[#111827] uppercase tracking-wider mb-1 flex items-center">
                      <Calendar size={15} className="mr-2 text-[#F97316]" />
                      Preferred Travel Dates
                    </h4>
                    <p className="text-xs text-slate-600 font-medium">
                      Select your preferred departure and return dates for this{' '}
                      {pkg.type === 'umrah' || pkg.type === 'haj' ? 'spiritual journey' : 'trip'}.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-extrabold text-slate-600 uppercase tracking-wider mb-2">
                          Departure Date
                        </label>
                        <DatePicker
                          selected={startDate}
                          onChange={(date: Date | null) => setStartDate(date)}
                          selectsStart
                          startDate={startDate}
                          endDate={endDate}
                          minDate={new Date()}
                          placeholderText="Select Departure Date"
                          className="w-full neu-inset rounded-xl px-4 py-3 outline-none text-sm font-semibold text-[#111827] cursor-pointer"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-extrabold text-slate-600 uppercase tracking-wider mb-2">
                          Return Date
                        </label>
                        <DatePicker
                          selected={endDate}
                          onChange={(date: Date | null) => setEndDate(date)}
                          selectsEnd
                          startDate={startDate}
                          endDate={endDate}
                          minDate={startDate || new Date()}
                          placeholderText="Select Return Date"
                          className="w-full neu-inset rounded-xl px-4 py-3 outline-none text-sm font-semibold text-[#111827] cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 p-4 neu-surface-sm rounded-2xl">
                    <Sparkles className="text-[#F97316] shrink-0" size={18} />
                    <p className="text-xs font-bold text-[#111827]">
                      Save time by scanning your passport image. Our AI extracts passenger fields automatically.
                    </p>
                  </div>

                  <div className="space-y-6">
                    {passengers.map((p, i) => (
                      <div key={i} className="p-6 md:p-7 neu-surface rounded-[26px] relative">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                          <span className="text-xs font-black text-[#111827] uppercase tracking-wider">
                            Traveler #{i + 1}
                          </span>
                          <button
                            type="button"
                            disabled={scanningIndex !== null}
                            onClick={() => {
                              setScanningIndex(i);
                              scanInputRef.current?.click();
                            }}
                            className="neu-orange-btn flex items-center space-x-2 text-[10px] font-extrabold text-white px-4 py-2 rounded-full uppercase tracking-wider cursor-pointer"
                          >
                            {scanningIndex === i ? (
                              <Loader2 size={12} className="animate-spin" />
                            ) : (
                              <ScanFace size={13} />
                            )}
                            <span>{scanningIndex === i ? 'Scanning...' : 'Scan Passport'}</span>
                          </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                          <div>
                            <div className="flex justify-between items-center mb-2">
                              <label className="block text-[10px] font-extrabold text-slate-600 uppercase tracking-wider">
                                Full Name (Passport)
                              </label>
                              {p.name && (
                                <span className="text-[9px] text-[#EA580C] font-black uppercase flex items-center gap-0.5">
                                  <Sparkles size={8} /> AI
                                </span>
                              )}
                            </div>
                            <input
                              type="text"
                              className="w-full neu-inset rounded-xl px-4 py-3 text-sm font-semibold text-[#111827] outline-none"
                              value={p.name}
                              onChange={(e) => handlePassengerChange(i, 'name', e.target.value)}
                            />
                          </div>
                          <div>
                            <div className="flex justify-between items-center mb-2">
                              <label className="block text-[10px] font-extrabold text-slate-600 uppercase tracking-wider">
                                Passport Number
                              </label>
                            </div>
                            <input
                              type="text"
                              className="w-full neu-inset rounded-xl px-4 py-3 text-sm font-semibold text-[#111827] outline-none"
                              value={p.passportNumber}
                              onChange={(e) => handlePassengerChange(i, 'passportNumber', e.target.value)}
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-extrabold text-slate-600 uppercase tracking-wider mb-2">
                              Date of Birth
                            </label>
                            <input
                              type="date"
                              className="w-full neu-inset rounded-xl px-4 py-3 text-sm font-semibold text-[#111827] outline-none"
                              value={p.dob || ''}
                              onChange={(e) => {
                                handlePassengerChange(i, 'dob', e.target.value);
                                if (e.target.value) {
                                  const birthDate = new Date(e.target.value);
                                  const today = new Date();
                                  let calculatedAge = today.getFullYear() - birthDate.getFullYear();
                                  const m = today.getMonth() - birthDate.getMonth();
                                  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
                                    calculatedAge--;
                                  }
                                  handlePassengerChange(i, 'age', calculatedAge > 0 ? calculatedAge : 0);
                                }
                              }}
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-extrabold text-slate-600 uppercase tracking-wider mb-2">
                              Age
                            </label>
                            <input
                              type="number"
                              className="w-full neu-inset rounded-xl px-4 py-3 text-sm font-semibold text-[#111827] outline-none"
                              value={p.age}
                              onChange={(e) => handlePassengerChange(i, 'age', parseInt(e.target.value) || 0)}
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-extrabold text-slate-600 uppercase tracking-wider mb-2">
                              Gender
                            </label>
                            <select
                              className="w-full neu-inset rounded-xl px-4 py-3 text-sm font-semibold text-[#111827] outline-none"
                              value={p.gender || ''}
                              onChange={(e) => handlePassengerChange(i, 'gender', e.target.value)}
                            >
                              <option value="">Select Gender</option>
                              <option value="Male">Male</option>
                              <option value="Female">Female</option>
                              <option value="Other">Other</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[10px] font-extrabold text-slate-600 uppercase tracking-wider mb-2">
                              Nationality
                            </label>
                            <input
                              type="text"
                              placeholder="Nationality"
                              className="w-full neu-inset rounded-xl px-4 py-3 text-sm font-semibold text-[#111827] outline-none"
                              value={p.nationality || ''}
                              onChange={(e) => handlePassengerChange(i, 'nationality', e.target.value)}
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-extrabold text-slate-600 uppercase tracking-wider mb-2">
                              Passport Expiry Date
                            </label>
                            <input
                              type="date"
                              className="w-full neu-inset rounded-xl px-4 py-3 text-sm font-semibold text-[#111827] outline-none"
                              value={p.passportExpiry || ''}
                              onChange={(e) => handlePassengerChange(i, 'passportExpiry', e.target.value)}
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-extrabold text-slate-600 uppercase tracking-wider mb-2">
                              Passport Issue Date
                            </label>
                            <input
                              type="date"
                              className="w-full neu-inset rounded-xl px-4 py-3 text-sm font-semibold text-[#111827] outline-none"
                              value={p.passportIssueDate || ''}
                              onChange={(e) => handlePassengerChange(i, 'passportIssueDate', e.target.value)}
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-extrabold text-slate-600 uppercase tracking-wider mb-2">
                              Issuing Country
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. Pakistan"
                              className="w-full neu-inset rounded-xl px-4 py-3 text-sm font-semibold text-[#111827] outline-none"
                              value={p.issuingCountry || ''}
                              onChange={(e) => handlePassengerChange(i, 'issuingCountry', e.target.value)}
                            />
                          </div>
                          <DynamicPassengerFields
                            packageType={pkg.type}
                            passenger={p}
                            onChange={(field, value) => handlePassengerChange(i, field, value)}
                          />
                        </div>

                        {passengers.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removePassenger(i)}
                            className="mt-4 text-[11px] font-extrabold text-red-600 hover:underline uppercase tracking-wider cursor-pointer"
                          >
                            Remove{' '}
                            {pkg.type === 'study-abroad'
                              ? 'Student'
                              : pkg.type === 'corporate' || pkg.type === 'expo'
                              ? 'Delegate'
                              : 'Passenger'}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={addPassenger}
                    className="w-full py-4 neu-btn rounded-2xl text-[#111827] font-extrabold text-xs uppercase tracking-wider cursor-pointer"
                  >
                    + Add Another{' '}
                    {pkg.type === 'study-abroad'
                      ? 'Student'
                      : pkg.type === 'corporate' || pkg.type === 'expo'
                      ? 'Delegate'
                      : 'Passenger'}
                  </button>

                  <input
                    ref={scanInputRef}
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={(e) => scanningIndex !== null && handleAIScan(scanningIndex, e)}
                  />

                  <div className="neu-surface rounded-[26px] p-6 md:p-7 space-y-6">
                    <div>
                      <h4 className="text-lg font-extrabold text-[#111827] flex items-center gap-2">
                        <ShieldCheck className="text-[#F97316]" size={20} />
                        <span>Application Documents</span>
                      </h4>
                      <p className="text-xs text-slate-600 mt-1 font-medium">
                        Upload primary documents for this travel group. You can also manage them in your Document Wallet.
                      </p>
                    </div>

                    <div className={cn('grid grid-cols-1 gap-5', pkg.type === 'study-abroad' ? 'md:grid-cols-3' : 'md:grid-cols-2')}>
                      <div className="space-y-2">
                        <label className="text-[10px] font-extrabold text-slate-600 uppercase tracking-widest">
                          Passport Copy
                        </label>
                        <div
                          className={cn(
                            'relative w-full aspect-video rounded-2xl flex flex-col items-center justify-center transition-all cursor-pointer p-4 text-center',
                            passportFile ? 'neu-inset border-2 border-emerald-500' : 'neu-inset hover:border hover:border-[#F97316]'
                          )}
                          onClick={() => document.getElementById('pass-up')?.click()}
                        >
                          {passportFile ? (
                            <>
                              <CheckCircle2 size={28} className="text-emerald-600 mb-1.5" />
                              <p className="text-xs font-extrabold text-emerald-800 truncate max-w-full">
                                {passportFile.name}
                              </p>
                              <p className="text-[10px] text-emerald-700 mt-1 uppercase font-bold">Document Attached</p>
                            </>
                          ) : (
                            <>
                              <Upload size={28} className="text-slate-500 mb-1.5" />
                              <p className="text-xs font-bold text-slate-600">Click to upload Passport</p>
                            </>
                          )}
                          <input
                            id="pass-up"
                            type="file"
                            className="hidden"
                            accept="image/*,.pdf"
                            onChange={(e) => setPassportFile(e.target.files?.[0] || null)}
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] font-extrabold text-slate-600 uppercase tracking-widest">
                          ID Card (Front/Back)
                        </label>
                        <div
                          className={cn(
                            'relative w-full aspect-video rounded-2xl flex flex-col items-center justify-center transition-all cursor-pointer p-4 text-center',
                            idCardFile ? 'neu-inset border-2 border-emerald-500' : 'neu-inset hover:border hover:border-[#F97316]'
                          )}
                          onClick={() => document.getElementById('id-up')?.click()}
                        >
                          {idCardFile ? (
                            <>
                              <CheckCircle2 size={28} className="text-emerald-600 mb-1.5" />
                              <p className="text-xs font-extrabold text-emerald-800 truncate max-w-full">
                                {idCardFile.name}
                              </p>
                              <p className="text-[10px] text-emerald-700 mt-1 uppercase font-bold">Document Attached</p>
                            </>
                          ) : (
                            <>
                              <Upload size={28} className="text-slate-500 mb-1.5" />
                              <p className="text-xs font-bold text-slate-600">Click to upload ID Card</p>
                            </>
                          )}
                          <input
                            id="id-up"
                            type="file"
                            className="hidden"
                            accept="image/*,.pdf"
                            onChange={(e) => setIdCardFile(e.target.files?.[0] || null)}
                          />
                        </div>
                      </div>

                      {pkg.type === 'study-abroad' && (
                        <div className="space-y-2">
                          <label className="text-[10px] font-extrabold text-slate-600 uppercase tracking-widest">
                            Education Degree
                          </label>
                          <div
                            className={cn(
                              'relative w-full aspect-video rounded-2xl flex flex-col items-center justify-center transition-all cursor-pointer p-4 text-center',
                              educationDegreeFile
                                ? 'neu-inset border-2 border-emerald-500'
                                : 'neu-inset hover:border hover:border-[#F97316]'
                            )}
                            onClick={() => document.getElementById('edu-up')?.click()}
                          >
                            {educationDegreeFile ? (
                              <>
                                <CheckCircle2 size={28} className="text-emerald-600 mb-1.5" />
                                <p className="text-xs font-extrabold text-emerald-800 truncate max-w-full">
                                  {educationDegreeFile.name}
                                </p>
                                <p className="text-[10px] text-emerald-700 mt-1 uppercase font-bold">Document Attached</p>
                              </>
                            ) : (
                              <>
                                <Upload size={28} className="text-slate-500 mb-1.5" />
                                <p className="text-xs font-bold text-slate-600">Click to upload Degree</p>
                              </>
                            )}
                            <input
                              id="edu-up"
                              type="file"
                              className="hidden"
                              accept="image/*,.pdf"
                              onChange={(e) => setEducationDegreeFile(e.target.files?.[0] || null)}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 16 }}
                  key="step3"
                  className="space-y-7"
                >
                  <h3 className="text-2xl font-black text-[#111827]">Review & Payment</h3>
                  <div className="neu-dark-panel rounded-[26px] p-7 md:p-8 text-white">
                    <h4 className="text-xs font-extrabold text-orange-400 uppercase tracking-widest mb-5 border-b border-white/10 pb-3">
                      Booking Summary
                    </h4>
                    <div className="space-y-3.5 text-sm">
                      <div className="flex justify-between items-center gap-4">
                        <span className="text-slate-300">Package</span>
                        <span className="font-extrabold text-right">{pkg.title}</span>
                      </div>
                      <div className="flex justify-between items-center gap-4">
                        <span className="text-slate-300">
                          {pkg.type === 'study-abroad'
                            ? 'Students'
                            : pkg.type === 'corporate' || pkg.type === 'expo'
                            ? 'Delegates'
                            : 'Passengers'}
                        </span>
                        <span className="font-extrabold">
                          {passengers.length}{' '}
                          {pkg.type === 'study-abroad'
                            ? 'Students'
                            : pkg.type === 'corporate' || pkg.type === 'expo'
                            ? 'Delegates'
                            : 'Persons'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center gap-4">
                        <span className="text-slate-300">Base Price</span>
                        <span className="font-extrabold">{formatCurrency(pkg.price)}</span>
                      </div>
                      {startDate && endDate && (
                        <div className="flex justify-between items-center gap-4">
                          <span className="text-slate-300">Preferred Dates</span>
                          <span className="font-bold text-orange-300">
                            {startDate.toLocaleDateString()} - {endDate.toLocaleDateString()}
                          </span>
                        </div>
                      )}
                      <div className="pt-4 border-t border-white/10 flex justify-between items-center text-lg md:text-xl">
                        <span className="font-extrabold">Total Amount</span>
                        <span className="font-black text-[#FB923C]">{formatCurrency(totalAmount)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="neu-surface rounded-[26px] p-6 md:p-7 space-y-4">
                    <h4 className="text-xs font-extrabold uppercase tracking-widest text-[#111827]">
                      Select Payment Method
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('bank')}
                        className={cn(
                          'p-5 rounded-2xl text-left transition-all cursor-pointer',
                          paymentMethod === 'bank'
                            ? 'neu-orange-btn text-white'
                            : 'neu-btn text-[#111827]'
                        )}
                      >
                        <Landmark className="mb-2" size={20} />
                        <p className="font-extrabold text-sm">Bank Transfer</p>
                        <p className={cn('text-xs mt-0.5', paymentMethod === 'bank' ? 'text-orange-50' : 'text-slate-600')}>
                          Easypaisa, JazzCash, HBL
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('card')}
                        className={cn(
                          'p-5 rounded-2xl text-left transition-all cursor-pointer',
                          paymentMethod === 'card'
                            ? 'neu-orange-btn text-white'
                            : 'neu-btn text-[#111827]'
                        )}
                      >
                        <CreditCard className="mb-2" size={20} />
                        <p className="font-extrabold text-sm">Credit/Debit Card</p>
                        <p className={cn('text-xs mt-0.5', paymentMethod === 'card' ? 'text-orange-50' : 'text-slate-600')}>
                          Mastercard, VISA (Coming Soon)
                        </p>
                      </button>
                    </div>
                  </div>

                  <div className="neu-surface-sm p-5 rounded-2xl flex items-start space-x-3.5">
                    <ShieldCheck className="text-[#EA580C] shrink-0 mt-0.5" size={20} />
                    <div>
                      <p className="text-sm font-extrabold text-[#111827] mb-1">Local Payment Verification</p>
                      <p className="text-xs text-slate-600 font-medium leading-relaxed">
                        After submitting your booking, our team will share bank details on WhatsApp for proof of transfer. Your status remains 'Pending' until verified.
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 4 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  key="step4"
                  className="text-center py-14 px-6 neu-surface-lg rounded-[32px]"
                >
                  <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_10px_24px_rgba(16,185,129,0.3)]">
                    <CheckCircle2 className="text-white w-10 h-10" />
                  </div>
                  <h2 className="text-3xl font-black text-[#111827] mb-3">Booking Successfully Submitted!</h2>
                  <p className="text-slate-600 mb-8 max-w-md mx-auto text-sm font-medium">
                    Thank you for choosing Agility Travels. Your booking ID is{' '}
                    <strong className="font-mono text-[#EA580C] font-bold neu-inset-sm px-2.5 py-1 rounded-lg">
                      #{createdBookingId || 'PENDING'}
                    </strong>
                    . One of our agents will contact you shortly for verification.
                  </p>

                  <div className="neu-inset p-6 rounded-3xl max-w-lg mx-auto mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="text-left">
                      <h4 className="font-extrabold text-[#111827] text-sm">Download Confirmation Ticket</h4>
                      <p className="text-xs text-slate-600 font-medium mt-0.5">
                        Get a printable PDF containing your manifest, pricing, and instructions.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={generatePDF}
                      className="w-full md:w-auto flex items-center justify-center gap-2 px-6 py-3 neu-orange-btn text-white rounded-full font-extrabold text-xs uppercase tracking-wider shrink-0 cursor-pointer"
                    >
                      <Download size={15} />
                      <span>Download PDF</span>
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row justify-center gap-4">
                    <Link
                      to="/profile"
                      className="px-8 py-3.5 bg-[#111827] text-white rounded-full font-extrabold text-xs uppercase tracking-wider hover:bg-slate-800 transition-all"
                    >
                      View My Bookings
                    </Link>
                    <Link
                      to="/"
                      className="neu-btn px-8 py-3.5 text-[#111827] rounded-full font-extrabold text-xs uppercase tracking-wider"
                    >
                      Return Home
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Stepper Footer Navigation */}
            {step < 4 && (
              <div className="mt-10 flex justify-between items-center gap-4">
                <button
                  type="button"
                  onClick={() => step > 1 && setStep(step - 1)}
                  disabled={step === 1}
                  className="neu-btn px-6 py-3 rounded-full font-extrabold text-xs uppercase tracking-wider text-slate-700 disabled:opacity-0 cursor-pointer"
                >
                  Previous Step
                </button>
                {step < 3 ? (
                  <button
                    type="button"
                    onClick={() => setStep(step + 1)}
                    className="neu-orange-btn text-white px-8 py-3.5 rounded-full font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer"
                  >
                    <span>
                      Next:{' '}
                      {step === 1
                        ? pkg.type === 'study-abroad'
                          ? 'Student Info'
                          : pkg.type === 'corporate' || pkg.type === 'expo'
                          ? 'Delegate Info'
                          : 'Guest Info'
                        : 'Review'}
                    </span>
                    <ChevronRight size={16} />
                  </button>
                ) : (
                  <div className="flex flex-col items-end space-y-3">
                    {bookingLoading && uploadProgress > 0 && (
                      <div className="w-full max-w-sm">
                        <div className="flex justify-between text-xs font-bold text-slate-600 mb-1.5">
                          <span>{uploadStatusText}</span>
                          <span>{uploadProgress}%</span>
                        </div>
                        <div className="w-full neu-inset-sm rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-[#F97316] h-2 rounded-full transition-all duration-300"
                            style={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={handleBookingSubmit}
                      disabled={bookingLoading}
                      className="neu-orange-btn text-white px-10 py-3.5 rounded-full font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                    >
                      {bookingLoading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white" />
                          <span>Processing...</span>
                        </>
                      ) : (
                        <>
                          <span>Confirm & Submit Booking</span>
                          <ArrowRight size={16} />
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Sticky Pricing Sidebar (matches reference image_3efd8088_3fcb45e6.jpeg) */}
          <div className="lg:col-span-4 lg:sticky lg:top-28 h-fit">
            <div className="neu-surface-lg rounded-[28px] p-7">
              <div className="mb-6">
                <p className="text-[10px] text-slate-600 font-extrabold uppercase tracking-widest mb-1.5">
                  Starting From
                </p>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-black text-[#111827] leading-none">
                    Rs. {pkg.price.toLocaleString()}
                  </span>
                  <span className="text-slate-600 text-xs font-semibold">/person</span>
                </div>
              </div>

              <div className="space-y-3.5 mb-7">
                <div className="flex items-center space-x-3.5 p-3.5 neu-surface-sm rounded-2xl">
                  <div className="w-10 h-10 neu-inset-sm text-[#1E293B] rounded-xl flex items-center justify-center shrink-0">
                    <Clock size={18} />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider">Duration</p>
                    <p className="text-sm font-extrabold text-[#111827]">{pkg.duration}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3.5 p-3.5 neu-surface-sm rounded-2xl">
                  <div className="w-10 h-10 neu-inset-sm text-[#1E293B] rounded-xl flex items-center justify-center shrink-0">
                    <MapPin size={18} />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider">Category</p>
                    <p className="text-sm font-extrabold text-[#111827]">{pkg.category}</p>
                  </div>
                </div>
              </div>

              <a
                href={`https://wa.me/923154256263?text=${encodeURIComponent(`Hi, I would like to inquire about the package: ${pkg.title}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 mb-7 bg-[#10B981] hover:bg-[#059669] text-white rounded-full font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-[0_8px_20px_rgba(16,185,129,0.35)]"
              >
                <MessageCircle size={16} />
                <span>Direct Inquiry via WhatsApp</span>
              </a>

              <div className="pt-6 border-t border-slate-300/60 space-y-3">
                <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#111827]">
                  Booking Help?
                </p>
                <a
                  href="tel:03205004446"
                  className="flex items-center space-x-3.5 p-3.5 neu-btn rounded-2xl"
                >
                  <div className="w-10 h-10 neu-inset-sm rounded-xl flex items-center justify-center text-[#1E293B] shrink-0">
                    <MessageCircle size={18} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-500">WhatsApp Support</p>
                    <p className="text-sm font-extrabold text-[#111827]">0320 500 4446</p>
                  </div>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

