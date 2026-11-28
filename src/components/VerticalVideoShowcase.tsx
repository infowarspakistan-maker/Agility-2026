import React, { useEffect, useMemo, useState } from 'react';
import { Play, Pause, Volume2, VolumeX, Film, CheckCircle2, Clock, ExternalLink } from 'lucide-react';
import { optimizeImageUrl, cn } from '@/src/lib/utils';

interface VerticalVideoShowcaseProps {
  title: string;
  subtitle?: string;
  priceLabel?: string;
  duration?: string;
  images?: string[];
  videoUrl?: string;
  highlights?: string[];
}

const DEFAULT_REEL_IMAGES = [
  'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=720&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1565552645632-d725f8bfc19a?q=80&w=720&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1580418827493-f2b22c0a76cb?q=80&w=720&auto=format&fit=crop',
];

function parseEmbedUrl(url?: string): { kind: 'direct' | 'tiktok' | 'youtube' | 'external' | 'none'; src?: string } {
  if (!url || !url.trim()) return { kind: 'none' };
  const clean = url.trim();

  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(clean) || clean.includes('firebasestorage.googleapis.com')) {
    return { kind: 'direct', src: clean };
  }

  const tiktokMatch = clean.match(/tiktok\.com\/.*\/video\/(\d+)/i);
  if (tiktokMatch) {
    return { kind: 'tiktok', src: `https://www.tiktok.com/embed/v2/${tiktokMatch[1]}` };
  }

  const ytMatch = clean.match(/(?:youtube\.com\/shorts\/|youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/i);
  if (ytMatch) {
    return { kind: 'youtube', src: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0&playsinline=1` };
  }

  return { kind: 'external', src: clean };
}

export default function VerticalVideoShowcase({
  title,
  subtitle = '9:16 Visual Brochure & Highlights',
  priceLabel,
  duration,
  images,
  videoUrl,
  highlights = [
    'Verified courtyard hotel distance & private transfers',
    'Complete E-Visa & Nusuk permit handling',
    '24/7 Lahore desk & WhatsApp trip coordinator',
  ],
}: VerticalVideoShowcaseProps) {
  const slides = images && images.length > 0 ? images : DEFAULT_REEL_IMAGES;
  const [slideIdx, setSlideIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);

  const mediaSpec = useMemo(() => parseEmbedUrl(videoUrl), [videoUrl]);

  useEffect(() => {
    if (mediaSpec.kind !== 'none' && mediaSpec.kind !== 'external') return;
    if (!isPlaying || slides.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slides.length);
    }, 3800);
    return () => clearInterval(timer);
  }, [mediaSpec.kind, isPlaying, slides.length]);

  return (
    <div className="neu-surface rounded-[28px] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl neu-inset-sm flex items-center justify-center text-[#1E293B]">
            <Film size={15} />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-[#111827] leading-tight">
              9:16 Quick Video Brochure
            </h3>
            <p className="text-[11px] font-medium text-slate-600">{subtitle}</p>
          </div>
        </div>
        {duration && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full neu-inset-sm text-[10px] font-extrabold text-[#111827] uppercase tracking-wider">
            <Clock size={11} className="text-[#475569]" />
            <span>{duration}</span>
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Authentic 9:16 Vertical Reel Frame */}
        <div className="md:col-span-5 flex justify-center">
          <div className="relative w-full max-w-[260px] aspect-[9/16] rounded-[24px] overflow-hidden bg-[#0F172A] shadow-xl border-4 border-white/80">
            {mediaSpec.kind === 'direct' && mediaSpec.src ? (
              <video
                src={mediaSpec.src}
                poster={optimizeImageUrl(slides[0], 600, 75)}
                className="w-full h-full object-cover"
                autoPlay
                loop
                muted={isMuted}
                playsInline
                controls
              />
            ) : (mediaSpec.kind === 'tiktok' || mediaSpec.kind === 'youtube') && mediaSpec.src ? (
              <iframe
                src={mediaSpec.src}
                title={`${title} 9:16 Video Brochure`}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                loading="lazy"
              />
            ) : (
              <>
                {slides.map((img, idx) => (
                  <img
                    key={`${img}-${idx}`}
                    src={optimizeImageUrl(img, 600, 78)}
                    alt={`${title} vertical tour slide ${idx + 1}`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className={cn(
                      'absolute inset-0 w-full h-full object-cover transition-all duration-[1800ms] ease-out',
                      idx === slideIdx ? 'opacity-100 scale-105' : 'opacity-0 scale-100'
                    )}
                  />
                ))}

                <div className="absolute inset-0 bg-gradient-to-t from-[#090D16] via-[#0F172A]/25 to-black/30 pointer-events-none" />

                <div className="absolute top-3 left-3 right-3 z-20 space-y-2.5">
                  <div className="flex gap-1">
                    {slides.map((_, idx) => (
                      <div
                        key={idx}
                        className="h-1 flex-1 rounded-full bg-white/25 overflow-hidden"
                      >
                        <div
                          className={cn(
                            'h-full rounded-full transition-all duration-500',
                            idx <= slideIdx ? 'bg-white w-full' : 'w-0'
                          )}
                        />
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full bg-black/55 backdrop-blur-md text-white text-[9px] font-extrabold uppercase tracking-wider">
                      9:16 Reel Preview
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setIsPlaying(!isPlaying)}
                        aria-label={isPlaying ? 'Pause reel' : 'Play reel'}
                        className="w-7 h-7 rounded-full bg-black/55 backdrop-blur-md text-white flex items-center justify-center cursor-pointer"
                      >
                        {isPlaying ? <Pause size={11} /> : <Play size={11} />}
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsMuted(!isMuted)}
                        aria-label={isMuted ? 'Audio muted' : 'Audio active'}
                        className="w-7 h-7 rounded-full bg-black/55 backdrop-blur-md text-white flex items-center justify-center cursor-pointer"
                      >
                        {isMuted ? <VolumeX size={11} /> : <Volume2 size={11} />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="absolute bottom-4 left-4 right-4 z-20 text-white space-y-1.5">
                  {priceLabel && (
                    <span className="inline-block px-2.5 py-1 rounded-full bg-[#111827]/90 border border-white/25 text-white text-[10px] font-extrabold uppercase tracking-wider">
                      {priceLabel}
                    </span>
                  )}
                  <p className="text-sm font-black leading-snug line-clamp-2 drop-shadow">
                    {title}
                  </p>
                  <div className="flex items-center justify-between gap-2 text-[10px] text-slate-200 font-semibold">
                    <span>Slide {slideIdx + 1} of {slides.length}</span>
                    <a
                      href={mediaSpec.src || 'https://www.tiktok.com/@agilitytravels'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-white underline underline-offset-2"
                    >
                      <span>Watch Reel</span>
                      <ExternalLink size={10} />
                    </a>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Highlights Summary With Monochrome Corporate Grey/White Aesthetic */}
        <div className="md:col-span-7 space-y-4">
          <h4 className="text-lg font-extrabold text-[#111827] leading-snug">
            Everything Included in {title}
          </h4>
          <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
            Preview the itinerary pace, hotel proximity, and official visa coordination before confirming with our Johar Town Lahore desk.
          </p>
          <ul className="space-y-2.5">
            {highlights.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 neu-inset-sm rounded-2xl px-4 py-3 text-xs font-bold text-[#111827]"
              >
                <CheckCircle2 size={15} className="text-[#475569] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href={`https://wa.me/923154256263?text=${encodeURIComponent(
                `Hi, I watched the 9:16 brochure for ${title}${priceLabel ? ` (${priceLabel})` : ''}. Can we discuss available dates?`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 neu-orange-btn px-6 py-3 rounded-full text-xs font-extrabold uppercase tracking-wider text-white whitespace-nowrap"
            >
              <span>Request Dates on WhatsApp</span>
            </a>
            <a
              href="https://www.tiktok.com/@agilitytravels"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 neu-btn px-4 py-3 rounded-full text-xs font-bold text-[#1E293B] whitespace-nowrap"
            >
              <span>@agilitytravels Reels</span>
              <ExternalLink size={12} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
