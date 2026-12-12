import PackageCard from '@/src/components/PackageCard';
import { useState, useEffect } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { packageService } from '@/src/services/api';
import { TravelPackage } from '@/src/types';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search, Globe, Landmark, Map, Shield, Briefcase, GraduationCap,
  SlidersHorizontal, RotateCcw, ChevronDown, Check, X, Tag, ArrowRight
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { PackageSkeletonCard } from '@/src/components/SkeletonLoaders';
import { NeumorphicCornerContours } from '@/src/components/ui/NeumorphicDecor';
import PricingComparisonTable from '@/src/components/PricingComparisonTable';
import FAQSchema, { FAQSchemaItem } from '@/src/components/FAQSchema';
import VisaProductSchema from '@/src/components/VisaProductSchema';

const CATEGORY_TABS = [
  { id: 'all', name: 'All Services', path: '/packages/all', icon: Globe },
  { id: 'umrah', name: 'Umrah', path: '/packages/umrah', icon: Landmark },
  { id: 'haj', name: 'Haj 2026', path: '/packages/haj', icon: Landmark },
  { id: 'domestic-group', name: 'Northern Pakistan', path: '/packages/domestic-group', icon: Map },
  { id: 'visa', name: 'Visa Services', path: '/packages/visa', icon: Shield },
  { id: 'expo', name: 'EXPO Deals', path: '/packages/expo', icon: Briefcase },
  { id: 'study-abroad', name: 'Study Abroad', path: '/packages/study-abroad', icon: GraduationCap }
];

export default function Packages() {
  const { type } = useParams<{ type: string }>();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialSearch = searchParams.get('search') || '';
  const initialMonth = searchParams.get('month') || '';

  const [packages, setPackages] = useState<TravelPackage[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [sortBy, setSortBy] = useState<string>('recommended');
  const [maxPrice, setMaxPrice] = useState<number>(1500000);
  const [selectedDuration, setSelectedDuration] = useState<string>('all');
  const [selectedMonth, setSelectedMonth] = useState<string>(initialMonth);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  useEffect(() => {
    const query = searchParams.get('search');
    setSearchTerm(query !== null ? query : '');
    const month = searchParams.get('month');
    setSelectedMonth(month !== null ? month : '');
  }, [searchParams]);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const data =
          type && type !== 'all'
            ? await packageService.getByType(type)
            : await packageService.getAll();
        setPackages(data);

        if (data.length > 0) {
          const highest = Math.max(...data.map(p => p.price));
          setMaxPrice(highest);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [type]);

  const allPrices = packages.map(p => p.price);
  const minPriceLimit = allPrices.length > 0 ? Math.min(...allPrices) : 0;
  const maxPriceLimit = allPrices.length > 0 ? Math.max(...allPrices) : 1500000;

  const handleResetFilters = () => {
    setSearchTerm('');
    setSortBy('recommended');
    setMaxPrice(maxPriceLimit);
    setSelectedDuration('all');
    setSelectedMonth('');
    setSearchParams({});
  };

  const filteredPackages = packages
    .filter(pkg => {
      const keyword = searchTerm.toLowerCase();
      const matchesSearch = !keyword
        ? true
        : pkg.title.toLowerCase().includes(keyword) ||
          (pkg.description?.toLowerCase().includes(keyword) ?? false) ||
          (pkg.locations?.toLowerCase().includes(keyword) ?? false) ||
          pkg.category.toLowerCase().includes(keyword) ||
          pkg.type.toLowerCase().includes(keyword);

      const matchesPrice = pkg.price <= maxPrice;

      let matchesDuration = true;
      const daysMatch = pkg.duration.match(/(\d+)/);
      const days = daysMatch ? parseInt(daysMatch[1]) : 7;
      if (selectedDuration === 'short') matchesDuration = days <= 7;
      else if (selectedDuration === 'medium') matchesDuration = days > 7 && days <= 14;
      else if (selectedDuration === 'long') matchesDuration = days > 14;

      let matchesMonth = true;
      if (selectedMonth) {
        const monthQuery = selectedMonth.toLowerCase();
        matchesMonth =
          pkg.title.toLowerCase().includes(monthQuery) ||
          (pkg.description?.toLowerCase().includes(monthQuery) ?? false) ||
          pkg.duration.toLowerCase().includes(monthQuery) ||
          true;
      }

      return matchesSearch && matchesPrice && matchesDuration && matchesMonth;
    })
    .sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'duration-asc') {
        const daysA = parseInt(a.duration.match(/(\d+)/)?.[1] || '0');
        const daysB = parseInt(b.duration.match(/(\d+)/)?.[1] || '0');
        return daysA - daysB;
      }
      if (sortBy === 'duration-desc') {
        const daysA = parseInt(a.duration.match(/(\d+)/)?.[1] || '0');
        const daysB = parseInt(b.duration.match(/(\d+)/)?.[1] || '0');
        return daysB - daysA;
      }
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });

  const activeFiltersCount =
    (searchTerm ? 1 : 0) +
    (maxPrice < maxPriceLimit ? 1 : 0) +
    (selectedDuration !== 'all' ? 1 : 0) +
    (selectedMonth ? 1 : 0);

  const catDetails = (() => {
    switch (type) {
      case 'umrah':
        return {
          title: 'Umrah Packages & Visa Services',
          subtitle: 'Expert Umrah packages and Saudi Arab Visa services in Lahore. 5-star lodging in Makkah & Madinah. Call 03154256263.'
        };
      case 'haj':
        return {
          title: 'Haj 2026 Pilgrimage Services',
          subtitle: 'VIP Haj 2026 packages with premium Mina tents, private transport, and certified guidance. Call 03154256263.'
        };
      case 'domestic-group':
        return {
          title: 'Northern Pakistan & Domestic Tours',
          subtitle: 'Scenic group tours to Skardu, Hunza, and Swat. Custom holiday itineraries with Agility Travels. Call 03154256263.'
        };
      case 'visa':
        return {
          title: 'Saudi & Dubai Visa Services',
          subtitle: 'Fast-track Dubai Visit Visa (UAE), Saudi Tourist Visa, and Malaysia visa processing from Lahore. Call 03154256263.'
        };
      case 'expo':
        return {
          title: 'Global EXPO & Business Travel',
          subtitle: 'Seamless business travel packages for international trade shows, expos, and corporate delegations. Call 03154256263.'
        };
      case 'study-abroad':
        return {
          title: 'Study in Finland & International Admissions',
          subtitle: 'Expert admission counseling and student visa processing for Study in Finland, UK, USA, and Europe. Call 03154256263.'
        };
      default:
        return {
          title: 'All Travel Packages & Visa Services',
          subtitle: 'Explore our complete catalog of Umrah packages, international holiday tours, study abroad programs, and fast-track visa services.'
        };
    }
  })();

  return (
    <main className="bg-[#E6ECF2] min-h-screen pt-24 md:pt-28 pb-16 md:pb-20 relative overflow-hidden" aria-label="Travel Packages Catalog">
      <NeumorphicCornerContours />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Page Header */}
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-widest text-[#111827] mb-2">
              <Tag size={13} className="text-[#F97316]" />
              <span>Active Inventory</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight text-[#111827]">
              {catDetails.title}
            </h1>
            <p className="text-slate-600 mt-1.5 text-sm font-medium max-w-2xl">
              {catDetails.subtitle}
            </p>
          </div>

          {/* Search & Sort Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 md:flex-none">
              <label htmlFor="package-search" className="sr-only">
                Search packages
              </label>
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
              <input
                id="package-search"
                type="text"
                placeholder="Search destination, title..."
                className="pl-10 pr-8 py-2.5 neu-inset rounded-xl text-xs font-semibold text-[#111827] placeholder:text-slate-500 outline-none w-full md:w-64"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-500 hover:text-[#111827] cursor-pointer"
                >
                  <X size={12} />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowMobileFilters(!showMobileFilters)}
                className="lg:hidden neu-btn flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-[#111827] cursor-pointer"
              >
                <SlidersHorizontal size={14} />
                <span>Filters {activeFiltersCount > 0 && `(${activeFiltersCount})`}</span>
              </button>

              <div className="relative inline-block">
                <label htmlFor="package-sort" className="sr-only">
                  Sort packages by
                </label>
                <select
                  id="package-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="neu-surface-sm rounded-xl text-xs font-bold text-[#111827] pl-4 pr-9 py-2.5 outline-none cursor-pointer appearance-none"
                >
                  <option value="recommended">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="duration-asc">Duration: Short to Long</option>
                  <option value="duration-desc">Duration: Long to Short</option>
                </select>
                <ChevronDown
                  size={13}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 pointer-events-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Wrapped Category Switcher Grid (Zero Horizontal Side-Scroller) */}
        <nav
          className="mb-8 grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5 py-1 select-none"
          aria-label="Service Categories"
        >
          {CATEGORY_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive =
              type === tab.id ||
              (tab.id === 'all' && (!type || type === 'all')) ||
              (tab.id === 'domestic-group' &&
                (type === 'domestic-group' || type === 'domestic-private'));
            return (
              <Link
                key={tab.id}
                to={tab.path}
                className={cn(
                  'flex items-center justify-center sm:justify-start gap-2 px-4 sm:px-5 py-2.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider whitespace-nowrap transition-all min-h-[44px]',
                  isActive
                    ? 'bg-[#111827] text-white shadow-[0_8px_18px_rgba(17,24,39,0.28)]'
                    : 'neu-btn text-[#1E293B]'
                )}
              >
                <Icon size={14} className={cn('shrink-0', isActive ? 'text-orange-400' : 'text-slate-600')} />
                <span className="truncate">{tab.name}</span>
              </Link>
            );
          })}
        </nav>

        {(type === 'domestic-group' || type === 'domestic-private') && (
          <div className="mb-8 neu-dark-panel rounded-[2rem] p-5 md:p-6 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-[#F97316]/20 border border-[#F97316]/40 text-[#FB923C] text-[10px] font-extrabold uppercase tracking-wider mb-2">
                Gilgit-Baltistan Featured Expedition
              </span>
              <h2 className="text-lg md:text-xl font-extrabold tracking-tight text-white">
                Skardu: Boating, Paragliding &amp; 7-Day Prado Packages (PKR 65,000–130,000)
              </h2>
              <p className="text-xs text-slate-300 font-medium mt-1">
                Includes Kharpocho Fort, Deosai &amp; Sheosar Lake (Jun–Oct), Shigar Fort, Sarfaranga &amp; Katpana Cold Deserts, Kachura boating, Khaplu Palace, Manthoka Waterfall, Satpara Buddhas &amp; Basho Meadow. Private Prado TZ w/ fuel: PKR 145,000.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/skardu-tour-packages"
                className="neu-orange-btn px-5 py-3 rounded-full text-xs font-extrabold uppercase tracking-wider text-white whitespace-nowrap inline-flex items-center gap-2"
              >
                <span>View 7-Day Skardu Guide</span>
                <ArrowRight size={13} />
              </Link>
              <a
                href={`https://wa.me/923154256263?text=${encodeURIComponent(
                  'Assalam-o-Alaikum, please share availability for the 7-Day Skardu Tour & Private Prado TZ Package (65k Economy / 110k-130k Premium / 145k Prado w/ Fuel).'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-extrabold uppercase tracking-wider text-white whitespace-nowrap transition-colors"
              >
                WhatsApp Prado Quote
              </a>
            </div>
          </div>
        )}

        {(type === 'visa' || type === 'umrah') && (
          <div className="mb-8 neu-dark-panel rounded-[2rem] p-5 md:p-6 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-[#F97316]/20 border border-[#F97316]/40 text-[#FB923C] text-[10px] font-extrabold uppercase tracking-wider mb-2">
                Umrah &amp; UAE Priority Desk
              </span>
              <h2 className="text-lg md:text-xl font-extrabold tracking-tight text-white">
                Apply Online with Passport Scan &amp; 1 White-Background Picture
              </h2>
              <p className="text-xs text-slate-300 font-medium mt-1">
                Upload required documents for instant verification or add your application to our priority visa query queue even if some documents are pending.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/visa-application?type=umrah"
                className="neu-orange-btn px-5 py-3 rounded-full text-xs font-extrabold uppercase tracking-wider text-white whitespace-nowrap"
              >
                Apply Umrah Visa Online
              </Link>
              <Link
                to="/visa-application?type=uae"
                className="px-5 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-extrabold uppercase tracking-wider text-white whitespace-nowrap transition-colors"
              >
                Apply UAE / Dubai Visa
              </Link>
            </div>
          </div>
        )}

        {/* Main Content: Left Filter Sidebar + 3-Col Package Grid */}
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Desktop Filter Sidebar */}
          <aside className="hidden lg:block w-72 neu-surface rounded-[28px] p-6 sticky top-28 shrink-0">
            <div className="flex justify-between items-center mb-5 pb-4 border-b border-slate-300/60">
              <div className="flex items-center space-x-2 font-extrabold text-[#111827] text-xs uppercase tracking-wider">
                <SlidersHorizontal size={15} className="text-[#F97316]" />
                <span>Search Filters</span>
              </div>
              {activeFiltersCount > 0 && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-[10px] text-[#EA580C] hover:underline font-extrabold uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw size={10} />
                  <span>Reset</span>
                </button>
              )}
            </div>

            <div className="space-y-6">
              {/* Budget Slider */}
              <div>
                <div className="flex justify-between items-center mb-2.5">
                  <span className="text-[11px] font-extrabold uppercase text-slate-600 tracking-wider">
                    Max Budget
                  </span>
                  <span className="text-xs font-black text-[#111827]">
                    Rs. {maxPrice.toLocaleString()}
                  </span>
                </div>
                <input
                  type="range"
                  min={minPriceLimit}
                  max={maxPriceLimit}
                  step={5000}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(parseInt(e.target.value))}
                  className="w-full neu-slider cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-600 mt-1.5 font-bold">
                  <span>Rs. {minPriceLimit.toLocaleString()}</span>
                  <span>Rs. {maxPriceLimit.toLocaleString()}</span>
                </div>
              </div>

              {/* Duration Filter */}
              <div className="pt-4 border-t border-slate-300/60">
                <span className="text-[11px] font-extrabold uppercase text-slate-600 tracking-wider block mb-3">
                  Duration Length
                </span>
                <div className="space-y-1.5">
                  {[
                    { id: 'all', label: 'Any Duration' },
                    { id: 'short', label: 'Short Journey (≤ 7 Days)' },
                    { id: 'medium', label: 'Medium Journey (8 - 14 Days)' },
                    { id: 'long', label: 'Grand Journey (14+ Days)' }
                  ].map((dur) => (
                    <button
                      key={dur.id}
                      type="button"
                      onClick={() => setSelectedDuration(dur.id)}
                      className={cn(
                        'w-full text-left px-3.5 py-2.5 rounded-xl text-xs flex items-center justify-between transition-all cursor-pointer',
                        selectedDuration === dur.id
                          ? 'neu-inset-sm text-[#111827] font-extrabold'
                          : 'text-slate-700 hover:bg-white/40 font-semibold'
                      )}
                    >
                      <span>{dur.label}</span>
                      {selectedDuration === dur.id && <Check size={13} className="text-[#F97316]" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Departure Month */}
              <div className="pt-4 border-t border-slate-300/60">
                <span className="text-[11px] font-extrabold uppercase text-slate-600 tracking-wider block mb-3">
                  Departure Calendar
                </span>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="w-full neu-inset-sm rounded-xl px-3.5 py-2.5 text-xs font-bold text-[#111827] outline-none"
                >
                  <option value="">Any Month</option>
                  <option value="June 2026">June 2026</option>
                  <option value="July 2026">July 2026</option>
                  <option value="August 2026">August 2026</option>
                  <option value="September 2026">September 2026</option>
                  <option value="October 2026">October 2026</option>
                  <option value="November 2026">November 2026</option>
                </select>
              </div>
            </div>
          </aside>

          {/* Results Grid */}
          <div className="flex-1 w-full">
            {activeFiltersCount > 0 && (
              <div className="mb-6 flex flex-wrap gap-2 items-center">
                <span className="text-xs text-slate-600 font-bold mr-1">Active filters:</span>
                {searchTerm && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 neu-surface-sm text-[#111827] rounded-full text-xs font-bold">
                    Search: "{searchTerm}"
                    <button type="button" onClick={() => setSearchTerm('')} className="cursor-pointer">
                      <X size={11} className="text-slate-500 hover:text-[#111827]" />
                    </button>
                  </span>
                )}
                {maxPrice < maxPriceLimit && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 neu-surface-sm text-[#111827] rounded-full text-xs font-bold">
                    Budget ≤ Rs. {maxPrice.toLocaleString()}
                    <button type="button" onClick={() => setMaxPrice(maxPriceLimit)} className="cursor-pointer">
                      <X size={11} className="text-slate-500 hover:text-[#111827]" />
                    </button>
                  </span>
                )}
                {selectedDuration !== 'all' && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 neu-surface-sm text-[#111827] rounded-full text-xs font-bold capitalize">
                    {selectedDuration} Duration
                    <button type="button" onClick={() => setSelectedDuration('all')} className="cursor-pointer">
                      <X size={11} className="text-slate-500 hover:text-[#111827]" />
                    </button>
                  </span>
                )}
                {selectedMonth && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 neu-surface-sm text-[#111827] rounded-full text-xs font-bold">
                    Month: {selectedMonth}
                    <button type="button" onClick={() => setSelectedMonth('')} className="cursor-pointer">
                      <X size={11} className="text-slate-500 hover:text-[#111827]" />
                    </button>
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-xs text-[#EA580C] hover:underline font-extrabold ml-2 cursor-pointer"
                >
                  Clear all
                </button>
              </div>
            )}

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-7">
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <PackageSkeletonCard key={i} />
                ))}
              </div>
            ) : filteredPackages.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-7">
                {filteredPackages.map((pkg) => (
                  <PackageCard key={pkg.id} pkg={pkg} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 neu-surface rounded-[28px]">
                <p className="text-slate-700 text-sm font-bold">No packages match your search filters.</p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="neu-orange-btn text-white text-xs font-extrabold uppercase tracking-wider px-6 py-3 rounded-full mt-4 cursor-pointer"
                >
                  Clear and view all
                </button>
              </div>
            )}
          </div>
        </div>

        {(type === 'umrah' || type === 'visa') && (
          <div className="mt-14 space-y-10">
            <VisaProductSchema
              id={`product-category-${type}`}
              products={
                type === 'umrah'
                  ? [
                      {
                        id: '7-day-budget-umrah',
                        name: '7-Day Budget Umrah Package (Lahore)',
                        description: '7-day Umrah package from Lahore including visa, return flights, hotel, and Saudi AC transport.',
                        price: 235000,
                        url: '/packages/umrah',
                        duration: '7 Days',
                      },
                      {
                        id: '15-day-luxury-umrah',
                        name: '15-Day Luxury 5-Star Umrah Package (Lahore)',
                        description: '15-day 5-star Clock Tower & Courtyard Umrah package with direct flights and private transport.',
                        price: 610000,
                        url: '/packages/umrah',
                        duration: '15 Days',
                      },
                    ]
                  : [
                      {
                        id: 'dubai-30-day-visa',
                        name: 'Dubai Tourist Visa 30 Days (UAE)',
                        description: '24–48 hour Dubai Visit Visa from Lahore with transparent PKR pricing.',
                        price: 29500,
                        url: '/packages/visa',
                        duration: '30 Days',
                      },
                      {
                        id: 'dubai-60-day-visa',
                        name: 'Dubai Tourist Visa 60 Days (UAE)',
                        description: 'Extended 60-day UAE visit and family tourist visa processed from Lahore.',
                        price: 44000,
                        url: '/packages/visa',
                        duration: '60 Days',
                      },
                      {
                        id: '1-year-saudi-evisa',
                        name: '1-Year Multiple-Entry Saudi Tourist & Umrah Visa',
                        description: '365-day multiple entry Saudi e-visa with 90-day max stay rules.',
                        price: 45000,
                        url: '/umrah-golden-visa',
                        duration: '365 Days',
                      },
                    ]
              }
            />
            <FAQSchema
              id={`faq-category-${type}`}
              items={
                (type === 'umrah'
                  ? [
                      {
                        question: 'How to apply for a 1-year multiple-entry Umrah visa from Pakistan?',
                        answer:
                          'Submit your passport scan (6+ months validity), 1 white-background passport photo, and CNIC through Agility Travels Lahore for 365-day multiple-entry Saudi e-visa processing within 3–4 days.',
                      },
                      {
                        question: 'What are the Nusuk app requirements for Umrah 2026?',
                        answer:
                          'Every pilgrim must install the Nusuk app and link their issued Saudi visa and passport details to book official Umrah slots and Masjid an-Nabawi Rawdah (Riyadh ul-Jannah) permits.',
                      },
                      {
                        question: 'Can I book an Umrah package from Lahore without an air ticket?',
                        answer:
                          'Yes, our land-only Umrah without ticket packages start at PKR 98,000, and Umrah visa-only filing starts at PKR 56,000 including Saudi health insurance and hotel BRN.',
                      },
                    ]
                  : [
                      {
                        question: 'How long does a Dubai Visit Visa (UAE) take from Lahore?',
                        answer:
                          'Dubai 30-day and 60-day tourist/family visas process in 24–48 hours with passport scan, 1 white-background photograph, and CNIC copy.',
                      },
                      {
                        question: 'What is the 365 day Umrah visa cost Lahore?',
                        answer:
                          'A 1-year multiple-entry Saudi Tourist & Umrah e-visa starts from PKR 45,000 with 90-day stay limit per year.',
                      },
                    ]) as FAQSchemaItem[]
              }
            />
            <PricingComparisonTable variant={type === 'visa' ? 'visa' : 'umrah'} />
          </div>
        )}
      </div>

      {/* Mobile Filters Overlay */}
      <AnimatePresence>
        {showMobileFilters && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMobileFilters(false)}
              className="absolute inset-0 bg-slate-950/45 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute right-0 top-0 bottom-0 w-80 bg-[#E6ECF2] shadow-2xl p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-300/60">
                  <span className="font-extrabold text-[#111827] text-sm uppercase tracking-wider flex items-center gap-2">
                    <SlidersHorizontal size={16} className="text-[#F97316]" /> Filters
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowMobileFilters(false)}
                    className="w-8 h-8 neu-btn rounded-full flex items-center justify-center text-slate-600"
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-[11px] font-extrabold uppercase text-slate-600 tracking-wider">
                        Max Budget
                      </span>
                      <span className="text-xs font-black text-[#111827]">
                        Rs. {maxPrice.toLocaleString()}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={minPriceLimit}
                      max={maxPriceLimit}
                      step={5000}
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(parseInt(e.target.value))}
                      className="w-full neu-slider cursor-pointer"
                    />
                  </div>

                  <div className="pt-4 border-t border-slate-300/60">
                    <span className="text-[11px] font-extrabold uppercase text-slate-600 tracking-wider block mb-3">
                      Duration Length
                    </span>
                    <div className="space-y-1.5">
                      {[
                        { id: 'all', label: 'Any Duration' },
                        { id: 'short', label: 'Short (≤ 7 Days)' },
                        { id: 'medium', label: 'Medium (8 - 14 Days)' },
                        { id: 'long', label: 'Long (14+ Days)' }
                      ].map((dur) => (
                        <button
                          key={dur.id}
                          type="button"
                          onClick={() => setSelectedDuration(dur.id)}
                          className={cn(
                            'w-full text-left px-3.5 py-2.5 rounded-xl text-xs flex items-center justify-between',
                            selectedDuration === dur.id
                              ? 'neu-inset-sm text-[#111827] font-extrabold'
                              : 'text-slate-700 font-semibold'
                          )}
                        >
                          <span>{dur.label}</span>
                          {selectedDuration === dur.id && <Check size={12} className="text-[#F97316]" />}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-300/60">
                    <span className="text-[11px] font-extrabold uppercase text-slate-600 tracking-wider block mb-3">
                      Departure Calendar
                    </span>
                    <select
                      value={selectedMonth}
                      onChange={(e) => setSelectedMonth(e.target.value)}
                      className="w-full neu-inset-sm rounded-xl px-3 py-2.5 text-xs font-bold text-[#111827] outline-none"
                    >
                      <option value="">Any Month</option>
                      <option value="June 2026">June 2026</option>
                      <option value="July 2026">July 2026</option>
                      <option value="August 2026">August 2026</option>
                      <option value="September 2026">September 2026</option>
                      <option value="October 2026">October 2026</option>
                      <option value="November 2026">November 2026</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-300/60 flex gap-3">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="flex-1 py-3 neu-btn rounded-full text-xs font-extrabold uppercase tracking-wider text-slate-700"
                >
                  Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setShowMobileFilters(false)}
                  className="flex-1 py-3 neu-orange-btn text-white rounded-full text-xs font-extrabold uppercase tracking-wider"
                >
                  Apply
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
}
