import { Link } from 'react-router-dom';
import { MapPin, Star, Clock } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { optimizeImageUrl } from '@/src/lib/utils';
import { TravelPackage } from '@/src/types';
import { GlassButton } from '@/src/components/ui/GlassButton';

interface PackageCardProps {
  pkg: TravelPackage;
}

export default function PackageCard({ pkg }: PackageCardProps) {
  // Use a default mock rating for UI consistency if we want
  const mockRating = "4.9";
  
  return (
    <Link 
      to={`/package/${pkg.id}`}
      className="group relative flex flex-col w-full h-[450px] md:h-[500px] rounded-[32px] overflow-hidden bg-slate-900 shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.4)] border border-white/5 hover:border-white/20 transition-all duration-500 hover:-translate-y-2 cursor-pointer isolate flex-shrink-0"
    >
      {/* Background Images with Swap Effect */}
      <div className="absolute inset-0 w-full h-full overflow-hidden bg-slate-900">
        <img loading="lazy" decoding="async"
          src={optimizeImageUrl(pkg.images?.[0] || 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=800&auto=format&fit=crop', 600, 75)}
          alt={pkg.title}
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-[1.5s] ease-in-out group-hover:scale-110 ${pkg.images && pkg.images.length > 1 ? 'group-hover:opacity-0' : ''}`}
        />
        {pkg.images && pkg.images.length > 1 && (
          <img loading="lazy" decoding="async"
            src={optimizeImageUrl(pkg.images[1], 600, 75)}
            alt={pkg.title + " view 2"}
            className="absolute inset-0 w-full h-full object-cover opacity-0 transition-all duration-[1.5s] ease-in-out group-hover:opacity-100 group-hover:scale-110"
          />
        )}
      </div>
      
      {/* Heavy Dark Gradient Overlay - Covers bottom half to pure black */}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-black/0 opacity-95 transition-opacity duration-500 group-hover:opacity-100" />
      
      {/* Top Badges */}
      <div className="absolute top-5 left-5 right-5 flex justify-between z-10">
        {pkg.category && (
          <span className="px-3 py-1 bg-black/40 backdrop-blur-md text-white text-[10px] font-bold rounded-full uppercase tracking-wider border border-white/20">
            {pkg.category}
          </span>
        )}
      </div>

      {/* Content Container (Bottom Aligned) */}
      <div className="absolute inset-0 flex flex-col justify-end p-6 z-10">
        <h3 className="text-2xl font-bold text-white mb-2 drop-shadow-md line-clamp-2">
          {pkg.title}
        </h3>
        
        <p className="text-xs text-slate-300 font-medium leading-relaxed line-clamp-2 mb-4 drop-shadow-sm">
          {pkg.description || 'All-inclusive premium tailored package with pristine accommodations.'}
        </p>
        
        {/* Pills / Badges */}
        <div className="flex flex-wrap gap-2 mb-4">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/10 text-white text-[10px] font-bold uppercase tracking-widest">
            <Star size={12} className="text-white fill-white" />
            <span>{mockRating}</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/10 text-white text-[10px] font-bold uppercase tracking-widest">
            <Clock size={12} className="text-white" />
            <span>{pkg.duration}</span>
          </div>
        </div>
        
        {/* Price & Action Row */}
        <div className="flex items-end justify-between pt-4 border-t border-white/10 mt-2">
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Starting from</span>
            <div className="flex items-baseline gap-1 text-white">
              <span className="text-xs font-bold text-slate-300">{pkg.currency || 'PKR'}</span>
              <span className="text-xl md:text-2xl font-black">{pkg.price ? pkg.price.toLocaleString() : '---'}</span>
            </div>
          </div>
          
          {/* Big White Button */}
          <GlassButton as="div" className="pointer-events-none">
            Reserve
          </GlassButton>
        </div>
      </div>
    </Link>
  );
}
