import React, { Suspense, useState, useEffect, useRef } from "react";
import PackageCard from '@/src/components/PackageCard';
import QuoteEstimator from '@/src/components/QuoteEstimator';
import Testimonials from "@/src/components/Testimonials";
import InteractiveTourPlanner from "@/src/components/InteractiveTourPlanner";
import PricingComparisonTable from "@/src/components/PricingComparisonTable";
import { motion, AnimatePresence, useReducedMotion, useScroll, useTransform, useSpring } from "motion/react";
import {
  Search,
  ArrowRight,
  Plane,
  Landmark,
  Compass,
  ShieldCheck,
  Map,
  Briefcase,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  FileText,
  Play,
  Pause,
  Globe,
  Mountain,
  MessageSquare,
  MessageCircle,
  Phone,
  CheckCircle2,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { cn, optimizeImageUrl } from "@/src/lib/utils";
import { packageService } from "@/src/services/api";
import { TravelPackage, HeroSlide } from "@/src/types";
import { db } from "@/src/lib/firebase";
import { collection, onSnapshot } from "firebase/firestore";
import { useToast } from "@/src/components/layout/ToastContext";
import { NeumorphicCornerContours } from '@/src/components/ui/NeumorphicDecor';
import { getVisaConfig, VISA_DOCUMENT_SPECS } from '@/src/lib/visaRequirements';
import { buildSlideImageAlt } from '@/src/lib/storageSeo';

const CATEGORIES = [
  { id: "umrah", title: "Umrah Visa", icon: Landmark, href: "/packages/umrah" },
  { id: "haj", title: "Haj 2026", icon: Landmark, href: "/packages/haj" },
  { id: "domestic", title: "Northern Pakistan", icon: Compass, href: "/packages/domestic-group" },
  { id: "visas", title: "Saudi & Dubai Visa", icon: ShieldCheck, href: "/packages/visa" },
  { id: "expo", title: "Global EXPO Deals", icon: Briefcase, href: "/packages/expo" },
  { id: "study-abroad", title: "Study in Finland", icon: GraduationCap, href: "/packages/study-abroad" },
  { id: "faq", title: "FAQ & Documents", icon: HelpCircle, href: "/faq" },
];

const HERO_SLIDES = [
  {
    tagline: "Sacred Journeys & Global Tours",
    title: "Sacred Journeys & Global Tours",
    description:
      "Agility Travels offers premium Umrah, Haj, Corporate Expo delegations, and Northern Pakistan tour packages from Lahore.",
    image:
      "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=75&w=1200&auto=format&fit=crop",
    actionText: "Book Now",
    href: "/packages/umrah",
  },
  {
    tagline: "Global Visit & Business Entry",
    title: "Dubai Visit Visa & UAE Entry Services",
    description:
      "Get your Dubai Visit Visa (UAE) and Saudi E-Visa processed fast and hassle-free with transparent pricing and group discounts.",
    image:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=75&w=1200&auto=format&fit=crop",
    actionText: "Get Dubai Visa",
    href: "/packages/visa",
  },
  {
    tagline: "World-Class European Education",
    title: "Study in Finland: Admission Support 2027",
    description:
      "Unlock your future with Study in Finland. Seamless university admission support, documentation profiling, and study visa coaching.",
    image:
      "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=75&w=1200&auto=format&fit=crop",
    actionText: "Study in Finland",
    href: "/packages/study-abroad",
  },
];

const VISA_DESTINATIONS = [
  {
    country: "Umrah Visa (Priority)",
    time: "3–4 Days",
    success: "99%",
    priceLabel: "From PKR 56,000",
    whatsappPrompt: "Hi, I need details on Umrah Visa processing (from PKR 56,000) from Lahore.",
    id: "umrah",
    icon: Landmark,
  },
  {
    country: "UAE / Dubai Visit (Priority)",
    time: "24–48 Hours",
    success: "100%",
    priceLabel: "From PKR 29,500",
    whatsappPrompt: "Hi, I need details on the Dubai Tourist Visa (from PKR 29,500) from Lahore.",
    id: "uae",
    icon: Briefcase,
  },
  {
    country: "Saudi Arab E-Visa",
    time: "3–4 Days",
    success: "99%",
    priceLabel: "From PKR 45,000",
    whatsappPrompt: "Hi, I need details on the 1-Year Saudi Tourist & Umrah E-Visa (PKR 45,000) from Lahore.",
    id: "saudi-evisa",
    icon: ShieldCheck,
  },
  {
    country: "Study in Finland Support",
    time: "14 Days",
    success: "98%",
    priceLabel: "Free Assessment",
    whatsappPrompt: "Hi, I need Study in Finland admission and student visa guidance from Lahore.",
    id: "student",
    icon: GraduationCap,
  },
  {
    country: "Schengen / UK / USA Visit",
    time: "14–21 Days",
    success: "95%",
    priceLabel: "Custom Quote",
    whatsappPrompt: "Hi, I need visit visa documentation guidance for Schengen / UK / USA from Lahore.",
    id: "visit",
    icon: Globe,
  },
];

interface HeroSlideSwitcherProps {
  totalSlides: number;
  currentSlide: number;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSelect: (idx: number) => void;
}

function HeroSlideSwitcher({
  totalSlides,
  currentSlide,
  isPlaying,
  onTogglePlay,
  onPrev,
  onNext,
  onSelect,
}: HeroSlideSwitcherProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setProgress(0);
  }, [currentSlide]);

  useEffect(() => {
    if (totalSlides <= 1 || !isPlaying) return;
    const interval = 100;
    const duration = 7000;
    const increment = (interval / duration) * 100;

    const timer = setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 100 : Math.min(100, prev + increment)));
    }, interval);

    return () => clearInterval(timer);
  }, [totalSlides, isPlaying]);

  useEffect(() => {
    if (progress >= 100 && isPlaying && totalSlides > 1) {
      setProgress(0);
      onNext();
    }
  }, [progress, isPlaying, totalSlides, onNext]);

  return (
    <div className="mt-8 flex items-center gap-2.5 neu-surface-sm px-3.5 py-2 rounded-full">
      <button
        type="button"
        onClick={onPrev}
        className="w-7 h-7 rounded-full neu-btn flex items-center justify-center text-[#111827] cursor-pointer"
        aria-label="Previous Slide"
      >
        <ChevronLeft size={14} />
      </button>
      <button
        type="button"
        onClick={onTogglePlay}
        className="w-7 h-7 rounded-full neu-btn flex items-center justify-center text-[#111827] cursor-pointer"
        aria-label={isPlaying ? "Pause Slideshow" : "Play Slideshow"}
      >
        {isPlaying ? <Pause size={11} /> : <Play size={11} className="ml-0.5" />}
      </button>
      <div className="flex items-center gap-1.5 px-1">
        {Array.from({ length: totalSlides }).map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onSelect(idx)}
            className="relative h-1.5 rounded-full bg-slate-300 transition-all duration-300 cursor-pointer overflow-hidden"
            style={{ width: currentSlide === idx ? "28px" : "8px" }}
            aria-label={`Go to slide ${idx + 1}`}
          >
            {currentSlide === idx && (
              <div
                className="absolute left-0 top-0 bottom-0 bg-[#F97316] rounded-full transition-all duration-100 ease-linear"
                style={{ width: `${progress}%` }}
              />
            )}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={onNext}
        className="w-7 h-7 rounded-full neu-btn flex items-center justify-center text-[#111827] cursor-pointer"
        aria-label="Next Slide"
      >
        <ChevronRight size={14} />
      </button>
    </div>
  );
}

function KaabaIcon({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <path d="M24 6L40 13V35L24 42L8 35V13L24 6Z" fill="#1E293B" />
      <path d="M8 13L24 20L40 13L24 6L8 13Z" fill="#334155" />
      <path d="M8 18L24 25L40 18V21.5L24 28.5L8 21.5V18Z" fill="#F97316" />
      <path d="M29 29V39.5L33.5 37.5V27L29 29Z" fill="#94A3B8" opacity="0.55" />
    </svg>
  );
}

function NeumorphicAeroplane({ className = "w-16 h-16" }: { className?: string }) {
  return (
    <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
      <defs>
        <filter id="neuToyPlaneRelief" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="2" dy="4" stdDeviation="3" floodColor="#334155" floodOpacity="0.32" />
          <feDropShadow dx="-1.5" dy="-1.5" stdDeviation="2" floodColor="#FFFFFF" floodOpacity="0.88" />
        </filter>
        <linearGradient id="neuToyFuselage" x1="18" y1="30" x2="84" y2="66" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="48%" stopColor="#E8EEF4" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </linearGradient>
        <linearGradient id="neuToyWings" x1="40" y1="10" x2="54" y2="86" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="50%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#B8C4D4" />
        </linearGradient>
        <linearGradient id="neuToyAccent" x1="12" y1="36" x2="88" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
      </defs>

      {/* Top-down rounded neumorphic toy aeroplane pointing right (+X / 0deg) */}
      <g filter="url(#neuToyPlaneRelief)">
        {/* Rounded Toy Main Wings */}
        <path
          d="M54 41L43 13C41.8 10 37.5 10.2 36.2 13.4L34.5 18L42 44L54 41Z"
          fill="url(#neuToyWings)"
        />
        <path
          d="M54 55L43 83C41.8 86 37.5 85.8 36.2 82.6L34.5 78L42 52L54 55Z"
          fill="url(#neuToyWings)"
        />

        {/* Twin Soft-Rounded Toy Wing Pods */}
        <rect x="44" y="25" width="11" height="5.5" rx="2.75" fill="#1E293B" />
        <rect x="44" y="65.5" width="11" height="5.5" rx="2.75" fill="#1E293B" />

        {/* Rear Toy Stabilizers */}
        <path
          d="M27 44L17 31C15.8 29.4 13.2 30.2 13 32.4L15.5 46L27 44Z"
          fill="url(#neuToyAccent)"
        />
        <path
          d="M27 52L17 65C15.8 66.6 13.2 65.8 13 63.6L15.5 50L27 52Z"
          fill="url(#neuToyAccent)"
        />

        {/* Chunky Molded Toy Fuselage */}
        <path
          d="M15 48C15 43.2 21 40.5 34 40.2L69 40.6C79 41 85 44.2 85 48C85 51.8 79 55 69 55.4L34 55.8C21 55.5 15 52.8 15 48Z"
          fill="url(#neuToyFuselage)"
        />

        {/* Playful Toy Nose Cone */}
        <path
          d="M78 42.4C82.6 43.8 85 45.8 85 48C85 50.2 82.6 52.2 78 53.6V42.4Z"
          fill="url(#neuToyAccent)"
        />

        {/* Rounded Bubble Canopy Visor */}
        <rect x="57" y="43.5" width="13" height="9" rx="4.5" fill="#1E293B" />
        <rect x="60" y="45" width="6.5" height="2.4" rx="1.2" fill="#94A3B8" opacity="0.55" />

        {/* Molded Vertical Toy Tail Fin */}
        <rect x="16" y="46.2" width="13" height="3.6" rx="1.8" fill="url(#neuToyAccent)" />
      </g>
    </svg>
  );
}

// Precompute beetle-like circular trajectory from top to bottom across page sections
const PLANE_BEETLE_PATH = (() => {
  const steps = 48;
  const rawPts: Array<{ xVw: number; yVh: number }> = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const theta = t * Math.PI * 2 * 3.25;
    const driftVw = 50 + 18 * Math.sin(t * Math.PI * 2.15);
    const xVw = driftVw + 14.5 * Math.cos(theta);
    const yVh = 14 + t * 66 + 9 * Math.sin(theta);
    rawPts.push({ xVw, yVh });
  }

  const input: number[] = [];
  const xStops: string[] = [];
  const yStops: string[] = [];
  const rotateStops: number[] = [];
  let prevDeg: number | null = null;

  for (let i = 0; i <= steps; i++) {
    input.push(i / steps);
    xStops.push(`${rawPts[i].xVw.toFixed(2)}vw`);
    yStops.push(`${rawPts[i].yVh.toFixed(2)}vh`);

    const prev = rawPts[Math.max(0, i - 1)];
    const next = rawPts[Math.min(steps, i + 1)];
    const dx = (next.xVw - prev.xVw) * 1.25;
    const dy = next.yVh - prev.yVh;
    let deg = (Math.atan2(dy, dx) * 180) / Math.PI;
    if (prevDeg !== null) {
      while (deg - prevDeg > 180) deg -= 360;
      while (deg - prevDeg < -180) deg += 360;
    }
    prevDeg = deg;
    rotateStops.push(Number(deg.toFixed(2)));
  }

  return { input, xStops, yStops, rotateStops };
})();

export default function Home() {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState("packages");
  const [featuredPackages, setFeaturedPackages] = useState<TravelPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Interactive Search States
  const [destinationInput, setDestinationInput] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Visa Hub Interactive State
  const [selectedVisaCountry, setSelectedVisaCountry] = useState("umrah");

  // Newsletter state
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  const [dbSlides, setDbSlides] = useState<HeroSlide[]>([]);
  const [allPackages, setAllPackages] = useState<TravelPackage[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);

  // Hero Slider & Full-Page Circular Toy Aeroplane States
  const mainRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [isPlaying, setIsPlaying] = useState(true);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [slideImgFailed, setSlideImgFailed] = useState(false);

  const { scrollYProgress: pageScrollProgress } = useScroll({
    target: mainRef,
    offset: ["start start", "end end"],
  });
  const smoothPlaneProgress = useSpring(pageScrollProgress, {
    stiffness: 95,
    damping: 22,
    mass: 0.45,
  });
  const planeX = useTransform(smoothPlaneProgress, PLANE_BEETLE_PATH.input, PLANE_BEETLE_PATH.xStops);
  const planeY = useTransform(smoothPlaneProgress, PLANE_BEETLE_PATH.input, PLANE_BEETLE_PATH.yStops);
  const planeRotate = useTransform(smoothPlaneProgress, PLANE_BEETLE_PATH.input, PLANE_BEETLE_PATH.rotateStops);
  const planeOpacity = useTransform(smoothPlaneProgress, [0, 0.05, 0.92, 1], [0.88, 0.96, 0.92, 0]);

  useEffect(() => {
    const q = collection(db, "slides");
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const slideList = snap.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as HeroSlide[];
        setDbSlides(slideList.sort((a, b) => (a.order || 0) - (b.order || 0)));
      },
      (error) => {
        console.error(
          "Failed to load slides from firebase, falling back to static",
          error,
        );
      },
    );
    return () => unsubscribe();
  }, []);

  const activeSlides = dbSlides.length > 0 ? dbSlides : HERO_SLIDES;
  const currentHeroSlide = activeSlides[currentSlide] as HeroSlide | undefined;

  useEffect(() => {
    setSlideImgFailed(false);
  }, [currentSlide, currentHeroSlide?.image]);

  const handlePrevSlide = React.useCallback(() => {
    if (activeSlides.length === 0) return;
    setCurrentSlide((prev) => (prev - 1 + activeSlides.length) % activeSlides.length);
  }, [activeSlides.length]);

  const handleNextSlide = React.useCallback(() => {
    if (activeSlides.length === 0) return;
    setCurrentSlide((prev) => (prev + 1) % activeSlides.length);
  }, [activeSlides.length]);

  const handleIndicatorClick = React.useCallback((idx: number) => {
    setCurrentSlide(idx);
  }, []);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) handleNextSlide();
      else handlePrevSlide();
    }
    setTouchStartX(null);
  };

  useEffect(() => {
    async function fetchFeatured() {
      try {
        const data = await packageService.getFeatured();
        setFeaturedPackages(data.slice(0, 3));
        const allData = await packageService.getAll();
        setAllPackages(allData);
      } catch (error) {
        console.error("Failed to fetch featured packages:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchFeatured();
  }, []);

  const handleOpenSupportChat = () => {
    const el = document.getElementById("support-chat-fab-toggle");
    if (el) {
      el.click();
    } else {
      window.dispatchEvent(new Event("open-support-chat"));
    }
    toast.info("Opening live agency consultant desk...");
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || !newsletterEmail.includes("@")) {
      toast.error("Please enter a valid email address.");
      return;
    }
    setNewsletterSubscribed(true);
    setNewsletterEmail("");
    toast.success("Subscribed to Agility Travels exclusive deals!");
  };

  return (
    <main ref={mainRef} className="relative bg-[#E6ECF2] text-[#1E293B]" aria-label="Home page content">
      {/* Scroll-Driven Toy Aeroplane Moving in Beetle Circles Top-to-Bottom Behind Content */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none fixed inset-0 z-[15] overflow-hidden"
      >
        <motion.div
          style={
            prefersReducedMotion
              ? { x: "72vw", y: "18vh", opacity: 0.85 }
              : {
                  x: planeX,
                  y: planeY,
                  opacity: planeOpacity,
                }
          }
          className="absolute left-0 top-0 -ml-9 -mt-9 sm:-ml-11 sm:-mt-11 will-change-transform"
        >
          {/* Detached Cast Floor Shadow Underneath Toy Plane */}
          <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 translate-y-4 w-12 h-5 sm:w-14 sm:h-6 rounded-full bg-slate-900/30 blur-md" />
          <motion.div
            style={prefersReducedMotion ? undefined : { rotate: planeRotate }}
            className="will-change-transform drop-shadow-[0_10px_14px_rgba(15,23,42,0.34)]"
          >
            <NeumorphicAeroplane className="w-[72px] h-[72px] sm:w-[88px] sm:h-[88px]" />
          </motion.div>
        </motion.div>
      </div>

      {/* 1. SOFT NEUMORPHIC HERO SECTION */}
      <section
        ref={heroRef}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        aria-roledescription="carousel"
        aria-label="Promotional highlights carousel"
        className="relative pt-24 sm:pt-28 md:pt-32 pb-14 md:pb-16 overflow-hidden select-none"
      >
        <NeumorphicCornerContours className="absolute inset-0 z-[1]" />

        {/* Hero Slide Background Image: Pure 0% Center to 100% Right Opacity Fade (No Overlay) */}
        {currentHeroSlide && (
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-y-0 right-0 w-full sm:w-[68%] lg:w-[54%] z-[5] overflow-hidden"
            style={{
              WebkitMaskImage:
                "linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,0.06) 14%, rgba(0,0,0,0.28) 32%, rgba(0,0,0,0.68) 54%, rgba(0,0,0,0.94) 74%, rgba(0,0,0,1) 88%, rgba(0,0,0,1) 100%)",
              maskImage:
                "linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,0.06) 14%, rgba(0,0,0,0.28) 32%, rgba(0,0,0,0.68) 54%, rgba(0,0,0,0.94) 74%, rgba(0,0,0,1) 88%, rgba(0,0,0,1) 100%)",
            }}
          >
            <AnimatePresence mode="sync">
              <motion.div
                key={`hero-clean-bg-${currentSlide}`}
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, x: 42, scale: 1.08, filter: "blur(10px)" }
                }
                animate={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : { opacity: 1, x: 0, scale: 1.01, filter: "blur(0px)" }
                }
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, x: -24, scale: 0.985, filter: "blur(6px)" }
                }
                transition={{
                  duration: 1.05,
                  ease: [0.22, 1, 0.36, 1],
                  opacity: { duration: 0.9, ease: "easeInOut" },
                }}
                className="absolute inset-0 will-change-[transform,opacity,filter]"
              >
                {!slideImgFailed && currentHeroSlide.image ? (
                  <motion.img
                    src={optimizeImageUrl(currentHeroSlide.image, 1600, 92)}
                    alt={buildSlideImageAlt(currentHeroSlide.title, currentHeroSlide.tagline)}
                    loading="eager"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setSlideImgFailed(true)}
                    animate={
                      prefersReducedMotion
                        ? undefined
                        : { scale: [1, 1.055], x: [0, -14] }
                    }
                    transition={
                      prefersReducedMotion
                        ? undefined
                        : { duration: 8.5, ease: "easeOut" }
                    }
                    className="w-full h-full object-cover object-center contrast-[1.05] saturate-[1.06]"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-l from-slate-700/50 via-slate-400/25 to-transparent" />
                )}

                {/* Subtle mobile-only left readability feather; desktop remains crisp 0% -> 100% */}
                <div className="sm:hidden absolute inset-0 bg-gradient-to-r from-[#E6ECF2]/80 via-[#E6ECF2]/20 to-transparent" />
              </motion.div>
            </AnimatePresence>
          </div>
        )}

        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left Column: Hero Headline & CTAs */}
            <div className="lg:col-span-6 text-center lg:text-left flex flex-col items-center lg:items-start">
              <AnimatePresence mode="wait">
                {activeSlides.length > 0 && (
                  <motion.div
                    key={currentSlide}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.35 }}
                    className="flex flex-col items-center lg:items-start"
                  >
                    <span className="inline-flex items-center gap-2 px-4 py-1.5 neu-surface-sm text-[#EA580C] text-[10px] font-extrabold tracking-[0.16em] uppercase rounded-full mb-5">
                      {activeSlides[currentSlide]?.tagline || "Sacred Journeys & Global Tours"}
                    </span>

                    <h1 className="text-3xl sm:text-5xl lg:text-[56px] font-black text-[#111827] mb-5 leading-[1.08] tracking-tight max-w-xl">
                      {activeSlides[currentSlide]?.title}
                    </h1>

                    <p className="text-sm md:text-base text-slate-600 mb-8 max-w-lg font-medium leading-relaxed">
                      {activeSlides[currentSlide]?.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 justify-center lg:justify-start">
                      <Link
                        to={activeSlides[currentSlide]?.href || "/packages/all"}
                        className="neu-orange-btn px-8 py-3.5 text-white font-extrabold uppercase text-xs tracking-wider rounded-full flex items-center gap-2 whitespace-nowrap shrink-0"
                      >
                        <span>{activeSlides[currentSlide]?.actionText || "Book Now"}</span>
                        <ArrowRight size={14} />
                      </Link>
                      <a
                        href="#section-interactive-planner"
                        className="neu-btn px-8 py-3.5 text-[#111827] font-extrabold uppercase text-xs tracking-wider rounded-full whitespace-nowrap shrink-0"
                      >
                        Get A Quote
                      </a>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Isolated Neumorphic Slide Switcher */}
              {activeSlides.length > 1 && (
                <HeroSlideSwitcher
                  totalSlides={activeSlides.length}
                  currentSlide={currentSlide}
                  isPlaying={isPlaying}
                  onTogglePlay={() => setIsPlaying((p) => !p)}
                  onPrev={handlePrevSlide}
                  onNext={handleNextSlide}
                  onSelect={handleIndicatorClick}
                />
              )}
            </div>

            {/* Right Column: Radial Neumorphic Orbital Travel Emblem */}
            <div className="lg:col-span-6 flex items-center justify-center py-4">
              <div className="relative w-[268px] h-[268px] sm:w-[350px] sm:h-[350px] flex items-center justify-center">
                {/* Outer Neumorphic Ring */}
                <div className="absolute inset-7 sm:inset-8 rounded-full neu-inset opacity-85" />
                <div className="absolute inset-[30px] sm:inset-[34px] rounded-full border-2 border-white/60 pointer-events-none" />

                {/* Center Compass Medallion */}
                <Link
                  to="/packages/all"
                  aria-label="Explore all travel services"
                  className="relative z-10 w-24 h-24 sm:w-32 sm:h-32 rounded-full neu-surface-lg flex items-center justify-center hover:scale-105 transition-transform duration-300"
                >
                  <Compass className="w-12 h-12 sm:w-16 sm:h-16 text-[#1E293B]" strokeWidth={1.6} />
                </Link>

                {/* Top Node: Kaaba / Umrah & Haj */}
                <Link
                  to="/packages/umrah"
                  title="Umrah & Haj Packages"
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full neu-btn flex items-center justify-center z-20"
                >
                  <KaabaIcon className="w-9 h-9" />
                </Link>

                {/* Right Node: Northern Pakistan Mountains */}
                <Link
                  to="/packages/domestic-group"
                  title="Northern Pakistan Tours"
                  className="absolute right-0 top-1/2 -translate-y-1/2 w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full neu-btn flex items-center justify-center z-20 text-[#1E293B]"
                >
                  <Mountain className="w-8 h-8" strokeWidth={1.8} />
                </Link>

                {/* Bottom Node: Global Visas & Flights */}
                <Link
                  to="/packages/visa"
                  title="Global Visas & Study Abroad"
                  className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full neu-btn flex items-center justify-center z-20 text-[#1E293B]"
                >
                  <div className="relative flex items-center justify-center">
                    <Globe className="w-8 h-8" strokeWidth={1.6} />
                    <Plane className="w-4 h-4 text-[#F97316] absolute -top-1 -right-1.5" strokeWidth={2.2} />
                  </div>
                </Link>

                {/* Left Node: Corporate Expo Travel */}
                <Link
                  to="/packages/expo"
                  title="Corporate Expo Travel"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full neu-btn flex items-center justify-center z-20 text-[#1E293B]"
                >
                  <Briefcase className="w-8 h-8" strokeWidth={1.7} />
                </Link>
              </div>
            </div>
          </div>

          {/* 3 Raised Neumorphic Service Summary Cards (matching Hero Reference) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
            <Link
              to="/packages/umrah"
              className="neu-surface rounded-[24px] p-6 flex items-center justify-between gap-4 hover:-translate-y-1 transition-transform duration-200 group"
            >
              <div className="min-w-0">
                <h3 className="text-lg font-extrabold text-[#111827] leading-snug">
                  Umrah & Haj Packages
                </h3>
                <p className="text-xs text-slate-600 font-medium mt-1.5 line-clamp-2">
                  5-star hotels steps from Haram with full pilgrimage & visa guidance.
                </p>
                <span className="inline-flex items-center gap-1.5 mt-3 text-[11px] font-extrabold uppercase tracking-wider text-[#C2410C] group-hover:translate-x-1 transition-transform">
                  <span>Explore Umrah</span>
                  <ArrowRight size={13} />
                </span>
              </div>
              <KaabaIcon className="w-12 h-12 shrink-0" />
            </Link>

            <Link
              to="/packages/domestic-group"
              className="neu-surface rounded-[24px] p-6 flex items-center justify-between gap-4 hover:-translate-y-1 transition-transform duration-200 group"
            >
              <div className="min-w-0">
                <h3 className="text-lg font-extrabold text-[#111827] leading-snug">
                  Northern Pakistan Tours
                </h3>
                <p className="text-xs text-slate-600 font-medium mt-1.5 line-clamp-2">
                  Skardu 7-day Prado charters, Deosai, Shangrila boating &amp; Hunza tours.
                </p>
                <span className="inline-flex items-center gap-1.5 mt-3 text-[11px] font-extrabold uppercase tracking-wider text-[#C2410C] group-hover:translate-x-1 transition-transform">
                  <span>Explore North Tours</span>
                  <ArrowRight size={13} />
                </span>
              </div>
              <Mountain className="w-12 h-12 text-[#1E293B] shrink-0" strokeWidth={1.6} />
            </Link>

            <Link
              to="/packages/expo"
              className="neu-surface rounded-[24px] p-6 flex items-center justify-between gap-4 hover:-translate-y-1 transition-transform duration-200 group"
            >
              <div className="min-w-0">
                <h3 className="text-lg font-extrabold text-[#111827] leading-snug">
                  Corporate Expo Travel
                </h3>
                <p className="text-xs text-slate-600 font-medium mt-1.5 line-clamp-2">
                  Seamless business travel, exhibitor stalls, and VIP trade delegations.
                </p>
                <span className="inline-flex items-center gap-1.5 mt-3 text-[11px] font-extrabold uppercase tracking-wider text-[#C2410C] group-hover:translate-x-1 transition-transform">
                  <span>View Expo Deals</span>
                  <ArrowRight size={13} />
                </span>
              </div>
              <Briefcase className="w-12 h-12 text-[#1E293B] shrink-0" strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </section>

      {/* 2. DEDICATED NEUMORPHIC SEARCH PILL */}
      <div className="relative z-40 max-w-4xl mx-auto px-4 mb-10">
        <div className="neu-surface-lg rounded-[2rem] md:rounded-full p-2.5 relative z-40 flex flex-col md:flex-row items-center gap-2 md:gap-0 justify-between">
          <div className="flex neu-inset rounded-full p-1 w-full md:w-auto flex-shrink-0 md:mr-3">
            {["Packages", "Visas"].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setActiveTab(tab.toLowerCase());
                  if (tab === "Visas") {
                    setDestinationInput("Visa");
                  } else {
                    setDestinationInput("");
                  }
                }}
                className={cn(
                  "flex-1 md:flex-none px-5 py-2 text-[11px] font-extrabold uppercase tracking-wider rounded-full transition-all cursor-pointer text-center whitespace-nowrap",
                  activeTab === tab.toLowerCase()
                    ? "bg-[#111827] text-white shadow-sm"
                    : "text-slate-600 hover:text-[#111827]",
                )}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex-1 flex items-center px-3 relative w-full h-11 md:h-auto">
            <Search className="text-slate-500 w-4 h-4 mr-3 shrink-0" />
            <input
              type="text"
              className="bg-transparent text-[#111827] border-none outline-none text-sm placeholder:text-slate-500 w-full font-semibold"
              placeholder={
                activeTab === "packages"
                  ? "Where do you want to go?"
                  : "Search visa countries..."
              }
              value={destinationInput}
              onChange={(e) => {
                setDestinationInput(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  setShowSuggestions(false);
                  navigate(`/packages/all?search=${encodeURIComponent(destinationInput)}&tab=${activeTab}`);
                }
              }}
            />
            {showSuggestions && destinationInput.trim().length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-4 neu-surface-lg rounded-2xl p-3 z-50 text-[#111827] text-left">
                <div className="flex justify-between items-center pb-2 border-b border-slate-300/60 mb-2">
                  <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">
                    Suggestions ({activeTab})
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowSuggestions(false)}
                    className="text-[10px] text-slate-600 hover:text-[#111827] font-bold cursor-pointer"
                  >
                    Close
                  </button>
                </div>

                <div className="space-y-1 max-h-64 overflow-y-auto no-scrollbar">
                  {allPackages
                    .filter((pkg) => {
                      const matchStr = destinationInput.toLowerCase();
                      const basicMatch =
                        pkg.title.toLowerCase().includes(matchStr) ||
                        (pkg.locations?.toLowerCase().includes(matchStr) ?? false) ||
                        pkg.category.toLowerCase().includes(matchStr);
                      if (activeTab === "visas") {
                        return basicMatch && (pkg.type === "visa" || pkg.category.toLowerCase().includes("visa"));
                      }
                      return basicMatch;
                    })
                    .slice(0, 5)
                    .map((pkg) => (
                      <div
                        key={pkg.id}
                        onClick={() => {
                          setShowSuggestions(false);
                          navigate(`/package/${pkg.id}`);
                        }}
                        className="flex items-center gap-3 p-2.5 hover:bg-white/60 rounded-xl cursor-pointer transition-colors"
                      >
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-extrabold text-[#111827] truncate">
                            {pkg.title}
                          </h4>
                          <p className="text-[10px] text-slate-600 font-medium">
                            {pkg.category} • {pkg.duration}
                          </p>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setShowSuggestions(false);
              navigate(
                `/packages/all?search=${encodeURIComponent(destinationInput)}&tab=${activeTab}`,
              );
            }}
            className="w-full md:w-auto neu-orange-btn text-white rounded-full px-7 py-3 text-xs font-extrabold uppercase tracking-wider cursor-pointer flex-shrink-0 whitespace-nowrap"
          >
            Search
          </button>
        </div>
      </div>

      {/* 3. SPECIALTIES: WRAPPED GRID ON MOBILE + MARQUEE ON DESKTOP */}
      <section className="py-4 bg-[#E6ECF2] relative">
        <div className="max-w-7xl mx-auto px-4 mb-3 relative z-20">
          <h2 className="text-[10px] font-extrabold text-slate-600 uppercase tracking-widest text-center">
            Explore Our Specialties
          </h2>
        </div>

        {/* Clean Wrapped Grid on Mobile/Tablet (Zero Horizontal Scroller) */}
        <div className="md:hidden max-w-7xl mx-auto px-4 relative z-20">
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:justify-center gap-2.5">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                to={cat.href}
                aria-label={`Explore ${cat.title} services`}
                className="flex items-center justify-center sm:justify-start gap-2 px-3.5 py-2.5 neu-surface-sm rounded-full hover:text-[#EA580C] cursor-pointer transition-all min-h-[44px]"
              >
                <cat.icon className="w-4 h-4 text-[#F97316] shrink-0" />
                <span className="text-xs font-extrabold text-[#111827] truncate">{cat.title}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Smooth Marquee on Desktop */}
        <div className="hidden md:flex relative z-20 overflow-x-hidden group py-2">
          <div className="py-1 animate-marquee whitespace-nowrap flex items-center min-w-full justify-around">
            {CATEGORIES.map((cat, idx) => (
              <Link
                key={`${cat.id}-${idx}`}
                to={cat.href}
                aria-label={`Explore ${cat.title} services`}
                className="mx-2.5 flex items-center space-x-2 px-4 py-2 neu-surface-sm rounded-full hover:text-[#EA580C] cursor-pointer transition-all shrink-0"
              >
                <cat.icon className="w-4 h-4 text-[#111827]" />
                <span className="text-xs font-extrabold text-[#111827] whitespace-nowrap">{cat.title}</span>
              </Link>
            ))}
          </div>
          <div className="absolute top-2 py-1 animate-marquee2 whitespace-nowrap flex items-center min-w-full justify-around">
            {CATEGORIES.map((cat, idx) => (
              <Link
                key={`${cat.id}-clone-${idx}`}
                to={cat.href}
                aria-label={`Explore ${cat.title} services`}
                className="mx-2.5 flex items-center space-x-2 px-4 py-2 neu-surface-sm rounded-full hover:text-[#EA580C] cursor-pointer transition-all shrink-0"
              >
                <cat.icon className="w-4 h-4 text-[#111827]" />
                <span className="text-xs font-extrabold text-[#111827] whitespace-nowrap">{cat.title}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. UMRAH & HAJ EXCLUSIVE REGISTRY */}
      <section className="py-20 bg-[#E6ECF2] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
            <div>
              <span className="inline-block px-4 py-1.5 neu-surface-sm text-emerald-700 rounded-full text-[10px] font-extrabold uppercase tracking-widest">
                Spiritual Pilgrimage
              </span>
              <h2 className="text-3xl md:text-5xl font-black text-[#111827] mt-4 tracking-tight">
                Umrah & Haj{" "}
                <span className="text-emerald-700 font-serif italic">
                  Exclusive Registry
                </span>
              </h2>
              <p className="text-slate-600 text-sm mt-2 max-w-xl font-medium leading-relaxed">
                Elite custom lodging options located in the immediate courtyard
                of the Holy Harams, professional guiding escorts, and
                hassle-free transit logistics.
              </p>
            </div>
            <Link
              id="view-all-umrah-link"
              to="/packages/umrah"
              className="neu-btn px-6 py-3.5 text-[#111827] rounded-full text-xs font-extrabold uppercase tracking-wider flex items-center gap-2 group whitespace-nowrap shrink-0"
            >
              <span>Explore Pilgrimages</span>
              <ArrowRight
                size={14}
                className="group-hover:translate-x-1 transition-transform text-[#F97316]"
              />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {allPackages
              .filter((p) => ["umrah", "haj"].includes(p.type))
              .slice(0, 3)
              .map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
          </div>
        </div>
      </section>

      {/* 5. STUDY ABROAD & INSTANT QUOTE ESTIMATOR (DARK NEUMORPHIC SECTION) */}
      <section className="py-20 bg-[#0F172A] text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-20">
            {/* Left Info Column */}
            <div className="lg:col-span-5 space-y-7">
              <div>
                <span className="px-4 py-1.5 neu-dark-card text-orange-300 rounded-full text-[10px] font-extrabold uppercase tracking-widest inline-block">
                  Global Education Registry
                </span>
                <h2 className="text-3xl md:text-5xl font-black mt-4 tracking-tight leading-tight text-white">
                  Study Abroad & Admission
                </h2>
                <p className="text-slate-300 text-sm mt-3 font-medium leading-relaxed">
                  Join hundreds of successful international scholars. We navigate
                  document translation, university placement criteria, blocked
                  accounts setup, and high-success student visa counseling.
                </p>
              </div>

              <div className="space-y-3.5">
                {[
                  {
                    title: "Public University Mapping",
                    desc: "Secure tuition-free studies in Finland, Germany, UK, and Europe.",
                  },
                  {
                    title: "Blocked Bank Accounts Support",
                    desc: "Step-by-step assistance setting up Fintiba/Expatrio profiles.",
                  },
                  {
                    title: "Immersive Visa Mock Rounds",
                    desc: "Tailored profiling and visa interview prep sessions.",
                  },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start space-x-3.5 neu-dark-card p-4 rounded-2xl"
                  >
                    <div className="p-2.5 neu-dark-inset text-orange-400 rounded-xl shrink-0">
                      <GraduationCap size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-extrabold text-white uppercase tracking-wide">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-slate-300 mt-1 font-medium leading-snug">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <Link
                id="study-abroad-consult-btn"
                to="/packages/study-abroad"
                className="inline-flex neu-orange-btn px-8 py-4 text-white rounded-full text-xs font-extrabold uppercase tracking-wider"
              >
                Book Pathway Counseling
              </Link>
            </div>

            {/* Right Packages Cards Column */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-7">
              {allPackages
                .filter((p) => p.type === "study-abroad")
                .slice(0, 2)
                .map((pkg) => (
                  <PackageCard key={pkg.id} pkg={pkg} />
                ))}
            </div>
          </div>

          {/* Instant Quote Estimator Row */}
          <div className="pt-12 border-t border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-4">
              <span className="px-4 py-1.5 neu-dark-card text-orange-300 rounded-full text-[10px] font-extrabold uppercase tracking-widest inline-block">
                10-Second Cost Calculator
              </span>
              <h3 className="text-2xl md:text-4xl font-black text-white tracking-tight">
                Instant Trip Budget Estimator
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed max-w-lg">
                Quickly estimate your Umrah, Haj, Expo, or Northern Pakistan package budget in PKR and connect immediately with our travel desk on WhatsApp.
              </p>
            </div>
            <div className="lg:col-span-6">
              <Suspense fallback={<div className="h-80 animate-pulse neu-dark-card rounded-3xl" />}>
                <QuoteEstimator />
              </Suspense>
            </div>
          </div>
        </div>
      </section>

      {/* 6. EXPO PASSES & TRADE SHOWS */}
      <section className="py-20 bg-[#E6ECF2] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
            <div>
              <span className="inline-block px-4 py-1.5 neu-surface-sm text-amber-700 rounded-full text-[10px] font-extrabold uppercase tracking-widest">
                Business & Trade Summits
              </span>
              <h2 className="text-3xl md:text-5xl font-black mt-4 tracking-tight text-[#111827]">
                EXPO Passes & Trade Shows
              </h2>
              <p className="text-slate-600 text-sm mt-2 max-w-xl font-medium leading-relaxed">
                Seamless corporate delegate registrations, fast-track pavilion
                badge allocation, elite networking, and executive transport
                support.
              </p>
            </div>
            <Link
              id="view-all-expo-deals"
              to="/packages/expo"
              className="neu-btn px-6 py-3.5 text-[#111827] rounded-full text-xs font-extrabold uppercase tracking-wider flex items-center gap-2 group whitespace-nowrap shrink-0"
            >
              <span>Explore EXPO Deals</span>
              <ArrowRight
                size={14}
                className="group-hover:translate-x-1 transition-transform text-[#F97316]"
              />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {allPackages
              .filter((p) => p.type === "expo")
              .slice(0, 3)
              .map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
          </div>
        </div>
      </section>

      {/* 7. VISA PROCESSING HUB (Matches reference image_cf1e9bd5_0911c72f.jpeg) */}
      <section className="py-24 bg-[#E6ECF2] relative overflow-hidden">
        <NeumorphicCornerContours className="z-[1]" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
          <div className="max-w-2xl mx-auto text-center mb-14">
            <span className="inline-block px-5 py-2 neu-surface-sm text-[#111827] rounded-full text-[11px] font-extrabold uppercase tracking-widest">
              E-Visa Hub Core
            </span>
            <h2 className="text-3xl md:text-5xl font-black mt-4 tracking-tight text-[#111827]">
              Visa Processing Hub
            </h2>
            <p className="text-slate-600 text-sm md:text-base mt-3 font-medium leading-relaxed">
              Skip third-party agencies' delays. Check core documentation
              requirements immediately and start secure e-visa processing.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch max-w-6xl mx-auto">
            {/* Left Light Neumorphic Card: Select Destination Country */}
            <div className="lg:col-span-5 neu-surface-lg rounded-[2.2rem] p-7 md:p-8 flex flex-col justify-between">
              <div>
                <h3 className="text-xl font-extrabold text-[#111827] tracking-tight mb-6">
                  Select Destination Country
                </h3>

                <div className="space-y-3.5">
                  {VISA_DESTINATIONS.map((item) => {
                    const Icon = item.icon;
                    const isSelected = selectedVisaCountry === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-label={`Select ${item.country} visa services`}
                        onClick={() => {
                          setSelectedVisaCountry(item.id);
                          toast.success(`Active documentation rules loaded for ${item.country}!`);
                        }}
                        className={cn(
                          "w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl transition-all cursor-pointer text-left",
                          isSelected
                            ? "neu-inset border border-orange-400/40"
                            : "neu-btn"
                        )}
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-11 h-11 rounded-xl neu-surface-sm flex items-center justify-center text-[#1E293B] shrink-0">
                            <Icon size={19} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-extrabold text-[#111827] truncate">
                              {item.country}
                            </p>
                            <p className="text-[11px] text-slate-600 mt-0.5 font-semibold">
                              {item.time} • <span className="text-[#111827] font-extrabold">{item.priceLabel}</span>
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-extrabold text-[#EA580C] whitespace-nowrap shrink-0">
                          {item.success} Rate
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-8 flex flex-col items-center gap-4">
                <div className="w-12 h-12 rounded-2xl neu-surface-sm flex items-center justify-center text-[#111827]">
                  <FileText size={22} />
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/visa-application?type=${encodeURIComponent(selectedVisaCountry)}`)}
                  className="w-full py-3.5 neu-orange-btn text-white rounded-full text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
                >
                  <FileText size={14} />
                  <span>
                    {selectedVisaCountry === "umrah"
                      ? "Apply Umrah Visa Online"
                      : selectedVisaCountry === "uae"
                      ? "Apply UAE / Dubai Visa Online"
                      : selectedVisaCountry === "student"
                      ? "Start Student Visa Query"
                      : "Start Online Visa Application"}
                  </span>
                </button>
              </div>
            </div>

            {/* Right Dark Navy Panel: Document Quality Validator Checklist */}
            <div className="lg:col-span-7 neu-dark-panel rounded-[2.2rem] text-white p-7 md:p-9 flex flex-col justify-between">
              {(() => {
                const activeVisaCfg = getVisaConfig(selectedVisaCountry);
                const selectedMeta =
                  VISA_DESTINATIONS.find((v) => v.id === selectedVisaCountry) || VISA_DESTINATIONS[0];
                return (
                  <div>
                    <div className="pb-5 mb-6 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-lg md:text-xl font-extrabold tracking-tight text-white flex items-center gap-2.5">
                          <ShieldCheck size={20} className="text-blue-400 shrink-0" />
                          <span>Required Documents: {activeVisaCfg.label}</span>
                        </h3>
                        <p className="text-xs font-medium text-slate-300 mt-1.5">
                          {activeVisaCfg.summary}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/35 text-emerald-300 text-[10px] font-extrabold uppercase tracking-wider">
                          {selectedMeta.priceLabel}
                        </span>
                        <span className="px-3 py-1 rounded-full bg-[#F97316]/20 border border-[#F97316]/40 text-[#FB923C] text-[10px] font-extrabold uppercase tracking-wider">
                          {activeVisaCfg.badge}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3.5">
                      {activeVisaCfg.requiredDocs.map((docKey) => {
                        const spec = VISA_DOCUMENT_SPECS[docKey];
                        return (
                          <div
                            key={spec.key}
                            className="flex items-start gap-4 neu-dark-card p-4 rounded-2xl"
                          >
                            <div className="w-10 h-10 neu-dark-inset text-[#FB923C] rounded-xl flex items-center justify-center shrink-0">
                              <FileText size={18} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="text-xs font-extrabold text-white uppercase tracking-wide">
                                  {spec.label}
                                </p>
                                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-300 bg-emerald-500/15 px-2.5 py-0.5 rounded-full">
                                  Required
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-300 mt-1 font-medium leading-relaxed">
                                {spec.description}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                      {activeVisaCfg.optionalDocs.map((docKey) => {
                        const spec = VISA_DOCUMENT_SPECS[docKey];
                        return (
                          <div
                            key={spec.key}
                            className="flex items-start gap-4 neu-dark-card p-4 rounded-2xl opacity-90"
                          >
                            <div className="w-10 h-10 neu-dark-inset text-blue-400 rounded-xl flex items-center justify-center shrink-0">
                              <FileText size={18} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="text-xs font-extrabold text-white uppercase tracking-wide">
                                  {spec.label}
                                </p>
                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300 bg-white/10 px-2.5 py-0.5 rounded-full">
                                  Recommended / Optional
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-300 mt-1 font-medium leading-relaxed">
                                {spec.description}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              <div className="mt-7 p-4 neu-dark-card rounded-2xl space-y-3">
                <div className="flex items-start gap-3">
                  <Phone size={16} className="text-blue-400 shrink-0 mt-0.5" />
                  <p className="text-[11px] text-slate-300 font-medium leading-relaxed">
                    Need instant counselor advice or custom group PKR pricing? Chat on WhatsApp or call our Lahore desk directly.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <a
                    href={`https://wa.me/923154256263?text=${encodeURIComponent(
                      (VISA_DESTINATIONS.find((v) => v.id === selectedVisaCountry) || VISA_DESTINATIONS[0]).whatsappPrompt
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 bg-[#10B981] hover:bg-[#059669] text-white rounded-full text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors shadow-[0_6px_16px_rgba(16,185,129,0.3)]"
                  >
                    <MessageCircle size={14} />
                    <span>WhatsApp Visa</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleOpenSupportChat}
                    className="w-full py-3 bg-[#243047] hover:bg-[#2F3E5B] text-white border border-white/10 rounded-full text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <MessageSquare size={14} />
                    <span>Agency Desk</span>
                  </button>
                  <a
                    href="tel:+923154256263"
                    className="w-full py-3 bg-white/10 hover:bg-white/15 text-slate-100 border border-white/15 rounded-full text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                  >
                    <Phone size={14} />
                    <span>0315 425 6263</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. KEY SERVICES 4-CARD GRID */}
      <section className="py-20 bg-[#E6ECF2] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <h2 className="text-3xl md:text-5xl font-black text-[#111827] tracking-tight mb-5 uppercase">
              Premium <span className="text-[#F97316]">Visa & Umrah</span> Services Lahore
            </h2>
            <p className="text-base md:text-lg text-slate-600 font-medium leading-relaxed">
              Agility Travels is your trusted partner for <strong className="text-[#111827]">Umrah Visa</strong>, <strong className="text-[#111827]">Saudi Arab Visa</strong>, and <strong className="text-[#111827]">Dubai Visit Visa (UAE)</strong>. Call <strong className="text-[#EA580C]">03154256263</strong> for expert guidance.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Landmark,
                title: "Umrah Visa 2026",
                desc: "Complete Umrah packages from Lahore with 5-star hotels and private transfers. Hassle-free documentation.",
                linkText: "Explore Packages",
                to: "/packages/umrah",
              },
              {
                icon: ShieldCheck,
                title: "Saudi Arab Visa",
                desc: "Fast-track Saudi Tourist & Business E-Visa processing. Quick approval with 24/7 support desk.",
                linkText: "Apply Fast-Track",
                to: "/packages/visa",
              },
              {
                icon: Plane,
                title: "Dubai Visit Visa",
                desc: "UAE/Dubai Visit Visa (30 & 60 days) with transparent rates. Specialized group and family visa services.",
                linkText: "Check UAE Rates",
                to: "/packages/visa",
              },
              {
                icon: GraduationCap,
                title: "Study in Finland",
                desc: "Expert admission and student visa guidance for Study in Finland. High success rate for European placements.",
                linkText: "Get Consultation",
                to: "/packages/study-abroad",
              },
            ].map((srv) => (
              <div
                key={srv.title}
                className="p-7 neu-surface rounded-[28px] hover:-translate-y-1 transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="w-12 h-12 neu-inset-sm rounded-2xl flex items-center justify-center mb-5 text-[#EA580C]">
                    <srv.icon size={22} />
                  </div>
                  <h3 className="text-lg font-extrabold text-[#111827] mb-2.5">{srv.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed mb-6 font-medium">{srv.desc}</p>
                </div>
                <Link
                  to={srv.to}
                  className="text-[#EA580C] font-extrabold text-xs uppercase tracking-wider flex items-center gap-1.5 group-hover:translate-x-1 transition-transform"
                >
                  <span>{srv.linkText}</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8B. TRANSPARENT 2026 PKR PRICING MATRIX (AI PRICING CONCIERGE) */}
      <section className="py-12 bg-[#E6ECF2] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
          <PricingComparisonTable variant="all" />
        </div>
      </section>

      {/* 9. TRENDING PACKAGES */}
      <section className="py-20 bg-[#E6ECF2] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
          <div className="text-center mb-14">
            <span className="inline-block px-4 py-1.5 neu-surface-sm text-[#EA580C] font-extrabold text-[10px] uppercase tracking-widest rounded-full mb-3">
              Hand-Picked
            </span>
            <h2 className="text-3xl md:text-4xl font-black text-[#111827]">More Trending Packages</h2>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-[430px] neu-surface animate-pulse rounded-[28px]" />
              ))}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {featuredPackages.map((pkg) => (
                  <PackageCard key={pkg.id} pkg={pkg} />
                ))}
              </div>
              <div className="mt-10 flex justify-center">
                <Link
                  to="/packages/all"
                  className="neu-btn px-8 py-4 text-[#111827] rounded-full text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 group"
                >
                  <span>View All Packages</span>
                  <ArrowRight size={14} className="text-[#EA580C] group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* 10. TRUST & RELIABILITY */}
      <section className="py-24 bg-[#0F172A] relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
          <Map className="w-full h-full" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <span className="px-4 py-1.5 neu-dark-card text-orange-400 font-extrabold text-[10px] uppercase tracking-widest rounded-full inline-block">
                Why Agility Travels?
              </span>
              <h2 className="text-3xl md:text-5xl font-black text-white mt-4 leading-tight">
                Your Trusted Travel <br />
                <span className="text-[#F97316]">Partner Since 2018</span>
              </h2>
              <p className="text-slate-300 mt-5 text-base leading-relaxed">
                We combine local expertise with global standards to deliver
                seamless travel experiences. Whether it's a spiritual pilgrimage
                to Makkah or a mountaineering expedition in Gilgit, we handle
                the details so you can focus on the journey.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-10">
                <div className="neu-dark-card p-5 rounded-2xl space-y-3">
                  <div className="w-11 h-11 neu-dark-inset rounded-xl flex items-center justify-center">
                    <ShieldCheck className="text-orange-400 w-5 h-5" />
                  </div>
                  <h4 className="text-white font-extrabold text-sm">Secure Booking</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    End-to-end encrypted handling and verified hotel allotments.
                  </p>
                </div>
                <div className="neu-dark-card p-5 rounded-2xl space-y-3">
                  <div className="w-11 h-11 neu-dark-inset rounded-xl flex items-center justify-center">
                    <Plane className="text-orange-400 w-5 h-5" />
                  </div>
                  <h4 className="text-white font-extrabold text-sm">Real-time Updates</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Instant notifications for flight status and travel advisories.
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/packages/all"
                  className="neu-orange-btn px-7 py-3.5 rounded-full text-white text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2"
                >
                  <span>Explore All Packages</span>
                  <ArrowRight size={14} />
                </Link>
                <a
                  href="https://wa.me/923154256263"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3.5 rounded-full neu-dark-card hover:bg-white/10 text-emerald-300 text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 transition-colors"
                >
                  <MessageCircle size={15} />
                  <span>WhatsApp Travel Desk</span>
                </a>
              </div>
            </div>

            <div className="relative">
              <div className="relative z-10 rounded-[2.5rem] overflow-hidden shadow-2xl h-[440px] border border-white/10">
                <img
                  src={optimizeImageUrl(
                    "https://images.unsplash.com/photo-1544027993-37dbfe43562a",
                    800,
                    75,
                  )}
                  alt="Agility Travels Pakistan — Verified Umrah Packages & Dubai via Umrah Visa Agency serving Lahore, Islamabad, Karachi & Sargodha"
                  className="w-full h-full object-cover"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-6 sm:-right-4 neu-orange-btn w-full sm:w-64 p-6 rounded-3xl z-20">
                <p className="text-3xl font-black text-white mb-1">10k+</p>
                <p className="text-orange-50 font-semibold text-xs leading-relaxed">
                  Happy travelers across Pakistan and beyond.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 11. INTERACTIVE TOUR PLANNER */}
      <Suspense fallback={<div className="h-96 animate-pulse bg-[#E6ECF2]" />}>
        <InteractiveTourPlanner />
      </Suspense>

      {/* 12. VERIFIED TESTIMONIALS */}
      <Suspense fallback={<div className="h-96 animate-pulse bg-[#E6ECF2]" />}>
        <Testimonials />
      </Suspense>

      {/* 13. NEWSLETTER */}
      <section className="py-20 bg-[#E6ECF2] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
          <div className="neu-surface-lg rounded-[2.5rem] px-8 py-14 md:px-14 text-center relative overflow-hidden">
            <div className="relative z-10 max-w-2xl mx-auto">
              <span className="inline-block px-4 py-1.5 neu-inset-sm rounded-full text-[10px] font-extrabold uppercase tracking-widest text-[#EA580C] mb-4">
                Deal Alerts
              </span>
              <h2 className="text-3xl md:text-4xl font-black text-[#111827] mb-3">
                Get the latest travel deals
              </h2>
              <p className="text-slate-600 text-sm md:text-base mb-8 font-medium">
                Subscribe to our newsletter for exclusive offers, Haj 2026
                updates, and tourism news from Pakistan.
              </p>

              {newsletterSubscribed ? (
                <div className="inline-flex items-center gap-2.5 neu-inset px-6 py-3.5 rounded-full text-emerald-700 font-bold text-sm">
                  <CheckCircle2 size={18} />
                  <span>Thank you! You are subscribed to Agility Travels updates.</span>
                </div>
              ) : (
                <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-3.5 max-w-xl mx-auto">
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    className="flex-grow neu-inset rounded-full px-6 py-3.5 text-[#111827] placeholder:text-slate-500 text-sm font-medium outline-none"
                    placeholder="Enter your email address"
                  />
                  <button
                    type="submit"
                    className="neu-orange-btn text-white font-extrabold uppercase text-xs tracking-wider px-8 py-3.5 rounded-full cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Subscribe Now
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
