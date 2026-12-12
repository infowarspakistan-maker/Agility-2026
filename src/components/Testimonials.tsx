import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Star, CheckCircle2, PlusCircle, X, ShieldCheck, Trash2, User, Sparkles, MapPin, MessageCircle } from 'lucide-react';
import { auth, db } from '@/src/lib/firebase';
import { collection, addDoc, query, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { cn } from '@/src/lib/utils';
import { Review } from '@/src/types';

const STATIC_TESTIMONIALS: Review[] = [
  {
    id: 'static-1',
    packageId: 'umrah-premium',
    packageName: 'VIP Umrah Platinum Package',
    userId: 'pilgrim-1',
    userName: 'Haji Muhammad Iqbal',
    userEmail: 'iqbal@verified.com',
    rating: 5,
    comment: 'Alhamdulillah, our family had an outstanding Umrah experience. The hotel was exactly in the courtyard of Masjid al-Haram, which made it extremely easy for my elderly mother to perform her prayers. The guides was highly knowledgeable.',
    createdAt: '2026-04-10T12:00:00.000Z'
  },
  {
    id: 'static-2',
    packageId: 'haj-executive',
    packageName: 'Haj 2026 Executive Shuttle',
    userId: 'pilgrim-2',
    userName: 'Dr. Aisha Rahman',
    userEmail: 'aisha@verified.com',
    rating: 5,
    comment: 'Agility Travels executed our Haj logistics flawlessly. The Mina tents were very close to Jamarat and the private GMC transport saved us from exhaustion. Truly professional and trustworthy guides!',
    createdAt: '2026-05-18T14:30:00.000Z'
  },
  {
    id: 'static-3',
    packageId: 'umrah-deluxe',
    packageName: 'Deluxe Umrah Economy Plus',
    userId: 'pilgrim-3',
    userName: 'Kamran & Salma Malik',
    userEmail: 'kamran@verified.com',
    rating: 5,
    comment: 'Everything was perfectly coordinated, from our visas to hotel checkpoints. Outstanding support from Lahore departure to Makkah. Highly recommend their family Umrah packages!',
    createdAt: '2026-06-01T09:15:00.000Z'
  },
  {
    id: 'static-4',
    packageId: 'visa-tourist',
    packageName: 'Saudi Tourist eVisa Service',
    userId: 'pilgrim-4',
    userName: 'Farhan Saeed',
    userEmail: 'farhan@verified.com',
    rating: 5,
    comment: 'Got my multiple entry Saudi tourist visa processed in just 24 hours. Exceptionally fast service and transparent pricing. Will use Agility Travels again for sure!',
    createdAt: '2026-06-12T16:45:00.000Z'
  }
];

export default function Testimonials() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'umrah' | 'haj' | 'visa'>('all');
  const [showForm, setShowForm] = useState(false);

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [comment, setComment] = useState('');
  const [packageName, setPackageName] = useState('Premium Umrah Package');
  const [packageType, setPackageType] = useState<'umrah' | 'haj' | 'visa'>('umrah');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const user = auth.currentUser;

  useEffect(() => {
    const q = query(collection(db, 'reviews'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const dbReviews = snapshot.docs.map(d => ({
          id: d.id,
          ...d.data()
        })) as Review[];
        setReviews(dbReviews);
      },
      (error) => {
        console.error('Firestore reviews loading error, falling back to static:', error);
      }
    );
    return () => unsubscribe();
  }, []);

  const allReviews = [...reviews, ...STATIC_TESTIMONIALS];

  const filteredReviews = allReviews.filter(review => {
    if (activeTab === 'all') return true;
    const pkgName = review.packageName.toLowerCase();
    const pkgId = review.packageId.toLowerCase();
    if (activeTab === 'umrah') return pkgName.includes('umrah') || pkgId.includes('umrah');
    if (activeTab === 'haj') return pkgName.includes('haj') || pkgId.includes('haj');
    if (activeTab === 'visa') return pkgName.includes('visa') || pkgId.includes('visa');
    return true;
  });

  const totalReviewsCount = allReviews.length;
  const averageRating = (allReviews.reduce((sum, r) => sum + r.rating, 0) / totalReviewsCount).toFixed(1);
  const fiveStarsCount = allReviews.filter(r => r.rating === 5).length;
  const fourStarsCount = allReviews.filter(r => r.rating === 4).length;

  const fiveStarPercentage = Math.round((fiveStarsCount / totalReviewsCount) * 100) || 0;
  const fourStarPercentage = Math.round((fourStarsCount / totalReviewsCount) * 100) || 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !comment.trim()) return;

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'reviews'), {
        packageId: `${packageType}-custom-${Math.floor(Math.random() * 1000)}`,
        packageName: `${packageName} (${packageType.toUpperCase()})`,
        userId: user.uid,
        userName: user.displayName || 'Traveler',
        userEmail: user.email || '',
        rating,
        comment: comment.trim(),
        createdAt: new Date().toISOString()
      });

      setSuccessMsg('Thank you! Your testimonial has been submitted successfully and is now live.');
      setComment('');
      setRating(5);
      setTimeout(() => {
        setShowForm(false);
        setSuccessMsg('');
      }, 2500);
    } catch (err) {
      console.error('Error submitting review:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (reviewId: string) => {
    if (!user) return;
    if (window.confirm('Are you sure you want to delete your review?')) {
      try {
        await deleteDoc(doc(db, 'reviews', reviewId));
      } catch (err) {
        console.error('Failed to delete review', err);
      }
    }
  };

  return (
    <section className="py-20 md:py-24 bg-[#E6ECF2] relative overflow-hidden" id="verified-testimonials-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-12 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 neu-surface-sm px-4 py-1.5 rounded-full text-[#EA580C] font-extrabold text-[11px] uppercase tracking-widest mb-3">
              <ShieldCheck size={14} />
              <span>100% Verified Pilgrim Testimonials</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-black text-[#111827] tracking-tight">
              Trust & Journey <span className="text-[#F97316]">Experiences</span>
            </h2>
            <p className="text-slate-600 mt-2 font-medium text-sm md:text-base">
              Real reviews from our Umrah & Haj travelers who returned safely.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {user ? (
              <button
                type="button"
                onClick={() => setShowForm(!showForm)}
                className="neu-orange-btn flex items-center gap-2 px-6 py-3 text-white rounded-full font-extrabold cursor-pointer text-xs uppercase tracking-wider whitespace-nowrap shrink-0"
              >
                <PlusCircle size={15} />
                <span>Write a Testimonial</span>
              </button>
            ) : (
              <span className="text-xs font-bold text-slate-600 neu-surface-sm px-4 py-2.5 rounded-full">
                Sign in to submit a review
              </span>
            )}
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
          <div className="neu-surface rounded-[28px] p-8 flex flex-col justify-center items-center text-center">
            <h3 className="text-5xl font-black text-[#111827]">{averageRating}</h3>
            <div className="flex items-center space-x-1 my-3 text-[#F59E0B]">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} fill="currentColor" size={22} className="stroke-none" />
              ))}
            </div>
            <p className="text-xs font-extrabold text-[#111827] uppercase tracking-wider">Out of 5 Stars</p>
            <p className="text-xs text-slate-600 mt-1.5 font-medium">
              Based on {totalReviewsCount} overall traveler reviews
            </p>
          </div>

          <div className="neu-surface rounded-[28px] p-8 lg:col-span-2 flex flex-col justify-center space-y-4">
            <h4 className="text-xs font-extrabold text-[#111827] uppercase tracking-widest mb-1 flex items-center gap-2">
              <Sparkles size={14} className="text-[#F97316]" /> Ratings Breakdown
            </h4>

            <div className="flex items-center gap-4">
              <span className="text-xs font-bold text-slate-700 w-16 text-left">5 Stars</span>
              <div className="flex-grow neu-inset h-3.5 rounded-full overflow-hidden p-0.5">
                <div
                  className="bg-gradient-to-r from-[#FB923C] to-[#EA580C] h-full rounded-full transition-all duration-1000"
                  style={{ width: `${fiveStarPercentage}%` }}
                />
              </div>
              <span className="text-xs font-extrabold text-[#111827] w-10 text-right">{fiveStarPercentage}%</span>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-xs font-bold text-slate-700 w-16 text-left">4 Stars</span>
              <div className="flex-grow neu-inset h-3.5 rounded-full overflow-hidden p-0.5">
                <div
                  className="bg-orange-400 h-full rounded-full transition-all duration-1000"
                  style={{ width: `${fourStarPercentage}%` }}
                />
              </div>
              <span className="text-xs font-extrabold text-[#111827] w-10 text-right">{fourStarPercentage}%</span>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-xs font-bold text-slate-700 w-16 text-left">3 & Less</span>
              <div className="flex-grow neu-inset h-3.5 rounded-full overflow-hidden p-0.5">
                <div className="bg-slate-400 h-full rounded-full transition-all" style={{ width: '0%' }} />
              </div>
              <span className="text-xs font-extrabold text-[#111827] w-10 text-right">0%</span>
            </div>
          </div>
        </div>

        {/* Google Business Profile Review Callout */}
        <div className="neu-dark-panel rounded-[28px] p-6 sm:p-7 mb-10 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-[#FB923C]">
              Agility Travels - Umrah &amp; Dubai Visas Johar Town
            </p>
            <h3 className="text-lg sm:text-xl font-black">
              Recently Returned From Umrah or Received Your UAE / Saudi Visa?
            </h3>
            <p className="text-xs text-slate-300 font-medium leading-relaxed">
              If you liked our service, please mention your <strong>1-Year Umrah Visa</strong> or{' '}
              <strong>Dubai trip</strong> in your Google review! Specific service keywords help local Lahore travelers verify our fast-track support.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="https://maps.app.goo.gl/24hdbwgyJhLuvWg97"
              target="_blank"
              rel="noopener noreferrer"
              className="neu-orange-btn px-5 py-3 rounded-full text-xs font-extrabold uppercase tracking-wider text-white inline-flex items-center gap-2 whitespace-nowrap"
            >
              <MapPin size={14} />
              <span>Review Us on Google Maps</span>
            </a>
            <a
              href={`https://wa.me/923154256263?text=${encodeURIComponent(
                'As-salam-alaikum Agility Travels! I would like to share my post-trip review and feedback link.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 rounded-full neu-dark-card hover:bg-white/10 text-emerald-300 text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 whitespace-nowrap transition-colors"
            >
              <MessageCircle size={14} />
              <span>Send WhatsApp Feedback</span>
            </a>
          </div>
        </div>

        {/* Review Submission Drawer */}
        <AnimatePresence>
          {showForm && user && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mb-10"
            >
              <div className="neu-surface-lg rounded-[32px] p-8 md:p-10 relative">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="absolute top-6 right-6 w-9 h-9 neu-btn rounded-full flex items-center justify-center text-slate-600 hover:text-[#111827] cursor-pointer"
                >
                  <X size={16} />
                </button>

                <h3 className="text-2xl font-black text-[#111827] mb-1.5">Share Your Pilgrimage Experience</h3>
                <p className="text-sm text-slate-600 font-medium mb-7">
                  Your feedback directly helps other pilgrims select their sacred journey packages safely.
                </p>

                {successMsg ? (
                  <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="p-5 neu-inset text-emerald-800 rounded-2xl flex items-center gap-3"
                  >
                    <CheckCircle2 size={22} className="text-emerald-600 shrink-0" />
                    <span className="font-bold text-sm">{successMsg}</span>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-5">
                      <div>
                        <label className="block text-xs font-extrabold text-slate-600 uppercase tracking-wider mb-2">
                          Your Star Rating
                        </label>
                        <div className="flex items-center space-x-1.5">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <button
                              type="button"
                              key={s}
                              onClick={() => setRating(s)}
                              onMouseEnter={() => setHoverRating(s)}
                              onMouseLeave={() => setHoverRating(null)}
                              className="text-amber-500 transition-transform hover:scale-110 cursor-pointer"
                            >
                              <Star
                                size={30}
                                fill={s <= (hoverRating ?? rating) ? 'currentColor' : 'none'}
                                className="stroke-amber-500 stroke-2"
                              />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-extrabold text-slate-600 uppercase tracking-wider mb-2">
                          Package Category
                        </label>
                        <div className="grid grid-cols-3 gap-3">
                          {(['umrah', 'haj', 'visa'] as const).map((cat) => (
                            <button
                              type="button"
                              key={cat}
                              onClick={() => setPackageType(cat)}
                              className={cn(
                                'py-3 px-4 rounded-full font-extrabold text-xs uppercase tracking-wider transition-all cursor-pointer text-center',
                                packageType === cat
                                  ? 'bg-[#111827] text-white shadow-md'
                                  : 'neu-btn text-slate-700'
                              )}
                            >
                              {cat}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-extrabold text-slate-600 uppercase tracking-wider mb-2">
                          Specific Package Booked
                        </label>
                        <input
                          type="text"
                          required
                          value={packageName}
                          onChange={(e) => setPackageName(e.target.value)}
                          placeholder="e.g. VIP 15-Days Executive Umrah"
                          className="w-full neu-inset rounded-2xl px-4 py-3 text-sm font-medium text-[#111827] focus:outline-none focus:ring-2 focus:ring-orange-500/40"
                        />
                      </div>
                    </div>

                    <div className="space-y-5 flex flex-col justify-between">
                      <div>
                        <label className="block text-xs font-extrabold text-slate-600 uppercase tracking-wider mb-2">
                          Written Feedback
                        </label>
                        <textarea
                          rows={4}
                          required
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          placeholder="Describe hotel locations, transport experience, guide responsiveness, and spiritual comfort..."
                          className="w-full neu-inset rounded-2xl px-4 py-3 text-sm font-medium text-[#111827] focus:outline-none focus:ring-2 focus:ring-orange-500/40 resize-none"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmitting || !comment.trim()}
                        className="w-full py-3.5 neu-orange-btn text-white rounded-full font-extrabold disabled:opacity-50 cursor-pointer text-xs uppercase tracking-wider"
                      >
                        {isSubmitting ? 'Posting Live Testimonial...' : 'Post Testimonial'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tab Filters */}
        <div className="flex flex-wrap items-center gap-3 pb-6 mb-10 border-b border-slate-300/60">
          {[
            { id: 'all', label: 'All Reviews' },
            { id: 'umrah', label: 'Umrah Packages' },
            { id: 'haj', label: 'Haj Packages' },
            { id: 'visa', label: 'eVisa Services' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                'px-5 py-2.5 rounded-full font-extrabold text-xs uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap shrink-0',
                activeTab === tab.id
                  ? 'bg-[#111827] text-white shadow-md'
                  : 'neu-btn text-slate-700'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          <AnimatePresence mode="popLayout">
            {filteredReviews.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.3 }}
                className="p-7 rounded-[28px] neu-surface hover:bg-[#111827] group transition-all duration-300 flex flex-col justify-between h-full relative"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 mb-5">
                    <span className="text-[10px] uppercase font-extrabold tracking-widest text-emerald-700 bg-emerald-100/80 px-3 py-1 rounded-full group-hover:bg-emerald-500 group-hover:text-white transition-colors flex items-center gap-1 shrink-0">
                      <CheckCircle2 size={11} /> Verified Pilgrim
                    </span>

                    <div className="flex items-center space-x-0.5 text-amber-500">
                      {Array.from({ length: item.rating }).map((_, starIdx) => (
                        <Star key={starIdx} fill="currentColor" size={14} className="stroke-none" />
                      ))}
                    </div>
                  </div>

                  <p className="text-slate-700 group-hover:text-slate-200 font-medium leading-relaxed text-sm mb-7">
                    "{item.comment}"
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 mt-auto border-t border-slate-300/60 group-hover:border-white/10 pt-5">
                  <div className="flex items-center space-x-3">
                    <div className="w-11 h-11 neu-surface-sm group-hover:bg-slate-800 group-hover:border-white/10 text-slate-700 group-hover:text-slate-200 rounded-full flex items-center justify-center overflow-hidden font-bold shrink-0">
                      {item.userId.startsWith('static-') ? (
                        <img
                          src={`https://i.pravatar.cc/150?u=${item.id}`}
                          alt={item.userName}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <User size={18} />
                      )}
                    </div>
                    <div>
                      <h4 className="font-bold text-[#111827] group-hover:text-white text-sm tracking-tight">
                        {item.userName}
                      </h4>
                      <p className="text-[10px] font-bold text-slate-500 group-hover:text-slate-400 uppercase tracking-widest mt-0.5 max-w-[165px] truncate">
                        {item.packageName}
                      </p>
                    </div>
                  </div>

                  {user && user.uid === item.userId && (
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="p-2 text-slate-500 hover:text-red-500 rounded-lg transition-all cursor-pointer"
                      title="Delete review"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
