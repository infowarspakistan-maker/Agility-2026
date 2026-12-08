import { useState } from 'react';
import { Building2, Compass, Crown, FileCheck2 } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import budgetIcon from '@/src/assets/images/tier_icon_budget_1796012819803.jpg';
import vipIcon from '@/src/assets/images/tier_icon_vip_1796012821287.jpg';
import luxuryIcon from '@/src/assets/images/tier_icon_luxury_1796012821893.jpg';
import landOnlyIcon from '@/src/assets/images/tier_icon_land_only_1796012821470.jpg';

export type UmrahTierKey = 'budget' | 'vip' | 'luxury' | 'land-only';

interface TierAssetMeta {
  src: string;
  alt: string;
  fallbackBg: string;
}

const TIER_ASSET_MAP: Record<UmrahTierKey, TierAssetMeta> = {
  budget: {
    src: budgetIcon,
    alt: 'Budget & Group Umrah Package Tier Emblem — 2026 Umrah Packages from Lahore, Islamabad, Karachi & Sargodha | Agility Travels',
    fallbackBg: 'bg-slate-800 text-amber-300',
  },
  vip: {
    src: vipIcon,
    alt: '5-Star VIP Umrah Package Tier Emblem — Direct Flights & Haram Hotels from Lahore, Islamabad, Karachi & Sargodha | Agility Travels',
    fallbackBg: 'bg-slate-900 text-amber-400',
  },
  luxury: {
    src: luxuryIcon,
    alt: 'Luxury Double Room Umrah Package Tier Emblem — 15-Day & 21-Day VIP Umrah & Dubai via Umrah Packages Pakistan | Agility Travels',
    fallbackBg: 'bg-amber-950 text-amber-300',
  },
  'land-only': {
    src: landOnlyIcon,
    alt: 'Land and Visa Only Umrah Package Tier Emblem — BRN Hotels & Saudi Umrah e-Visa from Lahore, Islamabad, Karachi & Sargodha | Agility Travels',
    fallbackBg: 'bg-emerald-950 text-emerald-300',
  },
};

function TierFallbackGlyph({ tier, className }: { tier: UmrahTierKey; className?: string }) {
  switch (tier) {
    case 'budget':
      return <Compass className={className} />;
    case 'vip':
      return <Crown className={className} />;
    case 'luxury':
      return <Building2 className={className} />;
    case 'land-only':
      return <FileCheck2 className={className} />;
  }
}

interface TierIconBadgeProps {
  tier: UmrahTierKey;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<TierIconBadgeProps['size']>, string> = {
  sm: 'w-10 h-10 rounded-xl',
  md: 'w-12 h-12 rounded-2xl',
  lg: 'w-14 h-14 rounded-2xl',
};

export default function TierIconBadge({ tier, size = 'md', className }: TierIconBadgeProps) {
  const [hasError, setHasError] = useState(false);
  const meta = TIER_ASSET_MAP[tier];

  return (
    <div
      className={cn(
        'relative shrink-0 overflow-hidden border border-slate-200/80 bg-[#EFF3F8] shadow-sm flex items-center justify-center',
        SIZE_CLASSES[size],
        hasError && meta.fallbackBg,
        className
      )}
    >
      {hasError ? (
        <TierFallbackGlyph tier={tier} className={size === 'lg' ? 'w-6 h-6' : 'w-5 h-5'} />
      ) : (
        <img
          src={meta.src}
          alt={meta.alt}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="w-full h-full object-cover"
        />
      )}
    </div>
  );
}
