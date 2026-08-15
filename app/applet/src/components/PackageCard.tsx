import { Link } from 'react-router-dom';
import { MapPin, Star, Clock, ArrowUpRight } from 'lucide-react';
import { cn, optimizeImageUrl } from '@/src/lib/utils';
import { TravelPackage } from '@/src/types';
import { GlassButton } from '@/src/components/ui/GlassButton';

interface PackageCardProps {
  pkg: TravelPackage;
}

export default function PackageCard({ pkg }: PackageCardProps) {
  const mockRating = "4.9";

  // Primary image
  const primaryImg = optimizeImageUrl(
    pkg.images?.[0] || 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=800&auto=format&fit=crop',
    600,
    75
  );

  // High-quality secondary image selection logic to guarantee a hover image swap for every package
  const getSecondaryImageUrl = (p: TravelPackage) => {
    if (p.images && p.images.length > 1 && p.images[1]) {
      return optimizeImageUrl(p.images[1], 600, 75);
    }
    // Context-aware fallback secondary images
    if (p.type === 'umrah' || p.type === 'haj') {
      return optimizeImageUrl('https://images.unsplash.com/photo-1565552645632-d715f886735f?q=80&w=800&auto=format&fit=crop', 600, 75);
    }
    if (p.type?.includes('domestic') || p.category === 'Adventure' || p.category === 'Bespoke') {
      return optimizeImageUrl('https://images.unsplash.com/photo-1581442111558-86d4e08c8e1e?q=80&w=800&auto=format&fit=crop', 600, 75);
    }
    if (p.type === 'expo' || p.category === 'Business') {
      return optimizeImageUrl('https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=800&auto=format&fit=crop', 600, 75);
    }
    if (p.type === 'study-abroad' || p.category === 'Education') {
      return optimizeImageUrl('https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=800&auto=format&fit=crop', 600, 75);
    }
    return optimizeImageUrl('https://images.unsplash.com/photo-1544027993-37dbfe43562a?q=80&w=800&auto=format&fit=crop', 600, 75);
  };

  const secondaryImg = getSecondaryImageUrl(pkg);

  return (
    <Link 
      to={`/package/${pkg.id}`}
      className="group relative flex flex-col w-full h-[460px] md:h-[510px] rounded-[32px] overflow-hidden bg-slate-950 border border-white/10 hover:border-orange-500/60 shadow-[0_10px_30px_rgba(0,0,0,0.4)] hover:shadow-[0_20px_50px_rgba(249,115,22,0.3)] transition-all duration-500 ease-out hover:-translate-y-3 hover:scale-[1.015] cursor-pointer isolate flex-shrink-0"
    >
      {/* Background Images Layer with Smooth Cross-Fade Hover Effect */}
      <div className="absolute inset-0 w-full h-full overflow-hidden bg-slate-950 z-0">
        {/* Primary Image */}
        <img 
          loading="lazy" 
          decoding="async"
          src={primaryImg}
          alt={pkg.title}
          className="absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-in-out group-hover:scale-110 group-hover:opacity-0"
        />
        
        {/* Secondary Swap Image */}
        <img 
          loading="lazy" 
          decoding="async"
          src={secondaryImg}
          alt={`${pkg.title} alternative view`}
          className="absolute inset-0 w-full h-full object-cover opacity-0 transition-all duration-700 ease-in-out group-hover:opacity-100 group-hover:scale-110"
        />
      </div>

      {/* Heavy Dark Gradient Overlay for Maximum Legibility */}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-slate-950/10 opacity-90 group-hover:opacity-95 transition-opacity duration-500 z-10" />

      {/* Top Ambient Glow Accent on Hover */}
      <div className="absolute inset-0 bg-gradient-to-bl from-orange-500/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 z-10 pointer-events-none" />

      {/* Top Badges Row */}
      <div className="absolute top-5 left-5 right-5 flex items-center justify-between z-20">
        {pkg.category ? (
          <span className="px-3.5 py-1.5 bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-bold rounded-full uppercase tracking-wider border border-white/20 group-hover:border-orange-500/50 group-hover:text-orange-400 transition-all duration-300 shadow-md">
            {pkg.category}
          </span>
        ) : <div />}

        {/* Floating Action Arrow */}
        <div className="w-9 h-9 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white group-hover:bg-orange-500 group-hover:border-orange-500 group-hover:rotate-45 transition-all duration-300 shadow-lg">
          <ArrowUpRight size={18} />
        </div>
      </div>

      {/* Main Content Container (Bottom Aligned) */}
      <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-7 z-20">
        <h3 className="text-2xl md:text-3xl font-black text-white mb-2 tracking-tight line-clamp-2 drop-shadow-md group-hover:text-orange-400 transition-colors duration-300">
          {pkg.title}
        </h3>

        <p className="text-xs md:text-sm text-slate-300 font-medium leading-relaxed line-clamp-2 mb-4 drop-shadow-sm opacity-90 group-hover:opacity-100 transition-opacity">
          {pkg.description || 'All-inclusive premium tailored package with pristine accommodations.'}
        </p>

        {/* Feature Pills */}
        <div className="flex flex-wrap gap-2 mb-5">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/15 text-white text-[11px] font-bold uppercase tracking-widest shadow-sm">
            <Star size={13} className="text-amber-400 fill-amber-400" />
            <span>{mockRating}</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/15 text-white text-[11px] font-bold uppercase tracking-widest shadow-sm">
            <Clock size={13} className="text-orange-400" />
            <span>{pkg.duration}</span>
          </div>
        </div>

        {/* Price & Action Row */}
        <div className="flex items-end justify-between pt-4 border-t border-white/15">
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Starting from</span>
            <div className="flex items-baseline gap-1 text-white">
              <span className="text-xs font-bold text-orange-400">{pkg.currency || 'PKR'}</span>
              <span className="text-xl md:text-2xl font-black text-white group-hover:text-orange-300 transition-colors">
                {pkg.price ? pkg.price.toLocaleString() : '---'}
              </span>
            </div>
          </div>

          {/* Elevated Glassmorphism Button */}
          <div className="transform group-hover:scale-105 transition-transform duration-300">
            <GlassButton as="div" className="pointer-events-none">
              Reserve
            </GlassButton>
          </div>
        </div>
      </div>
    </Link>
  );
}
