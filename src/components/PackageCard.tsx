import { Link } from 'react-router-dom';
import { Star, Clock, ArrowRight } from 'lucide-react';
import { optimizeImageUrl } from '@/src/lib/utils';
import { buildPackageImageAlt } from '@/src/lib/storageSeo';
import { TravelPackage } from '@/src/types';

interface PackageCardProps {
  pkg: TravelPackage;
}

export default function PackageCard({ pkg }: PackageCardProps) {
  const mockRating = "4.9";

  return (
    <Link
      to={`/package/${pkg.id}`}
      aria-label={`View and reserve ${pkg.title}`}
      className="group relative flex flex-col w-full h-[430px] md:h-[465px] rounded-[28px] p-1.5 neu-surface hover:-translate-y-1.5 transition-all duration-300 cursor-pointer isolate flex-shrink-0"
    >
      <div className="relative w-full h-full rounded-[22px] overflow-hidden bg-[#111827] flex flex-col justify-end">
        {/* Background Images with Swap Effect */}
        <div className="absolute inset-0 w-full h-full overflow-hidden bg-[#111827]">
          <img
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            src={optimizeImageUrl(
              pkg.images?.[0] ||
                'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=800&auto=format&fit=crop',
              600,
              75
            )}
            alt={buildPackageImageAlt(pkg.title, pkg.type, pkg.locations, 0)}
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-[1.2s] ease-out group-hover:scale-105 ${
              pkg.images && pkg.images.length > 1 ? 'group-hover:opacity-0' : ''
            }`}
          />
          {pkg.images && pkg.images.length > 1 && (
            <img
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              src={optimizeImageUrl(pkg.images[1], 600, 75)}
              alt={buildPackageImageAlt(pkg.title, pkg.type, pkg.locations, 1)}
              className="absolute inset-0 w-full h-full object-cover opacity-0 transition-all duration-[1.2s] ease-out group-hover:opacity-100 group-hover:scale-105"
            />
          )}
        </div>

        {/* High-Contrast Dark Scrim Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#090D16] via-[#0F172A]/75 to-[#0F172A]/15 transition-opacity duration-300" />

        {/* Top Category Badge */}
        <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10">
          {pkg.category && (
            <span className="px-3.5 py-1 bg-slate-900/65 backdrop-blur-md text-white text-[10px] font-bold rounded-full uppercase tracking-wider border border-white/20 shadow-sm">
              {pkg.category}
            </span>
          )}
        </div>

        {/* Content Container */}
        <div className="relative z-10 p-5 md:p-6 flex flex-col">
          <h3 className="text-xl md:text-[22px] font-extrabold text-white mb-1.5 leading-snug line-clamp-2 drop-shadow-sm">
            {pkg.title}
          </h3>

          <p className="text-xs text-slate-200 font-medium leading-relaxed line-clamp-2 mb-3.5">
            {pkg.description || 'All-inclusive premium tailored package with pristine accommodations.'}
          </p>

          {/* Rating & Duration Pills */}
          <div className="flex flex-wrap gap-2 mb-4">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/15 text-white text-[11px] font-bold">
              <Star size={11} className="text-amber-300 fill-amber-300" />
              <span>{mockRating}</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/15 text-white text-[11px] font-bold">
              <Clock size={11} className="text-slate-200" />
              <span>{pkg.duration}</span>
            </div>
          </div>

          {/* Bottom Price & Reserve CTA */}
          <div className="flex items-center justify-between gap-3 pt-3.5 border-t border-white/15">
            <div className="flex items-baseline gap-1.5 text-white min-w-0">
              <span className="text-[11px] font-bold text-slate-300 uppercase">
                {pkg.currency || 'PKR'}
              </span>
              <span className="text-xl md:text-2xl font-black tracking-tight truncate">
                {pkg.price ? pkg.price.toLocaleString() : '---'}
              </span>
            </div>

            <span className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#FB923C] via-[#F97316] to-[#C2410C] text-white text-[11px] font-extrabold uppercase tracking-wider shadow-[0_6px_16px_rgba(249,115,22,0.45)] group-hover:brightness-110 transition-all whitespace-nowrap shrink-0">
              <span>Reserve Now</span>
              <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
