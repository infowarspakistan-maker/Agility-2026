import React, { useEffect, useState } from 'react';
import { BookOpen, Calendar, Clock, ArrowRight, Tag } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { collection, query, onSnapshot } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { BlogPost } from '@/src/types';
import { useDeviceView } from '@/src/context/DeviceViewContext';
import MobileNewsView from '@/src/components/mobile/MobileNewsView';
import { optimizeImageUrl } from '@/src/lib/utils';
import { NeumorphicCornerContours } from '@/src/components/ui/NeumorphicDecor';

export default function News() {
  const { isMobileView } = useDeviceView();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'blogs'));
    const unsub = onSnapshot(q, (snap) => {
      const fetchedPosts = snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as BlogPost[];
      fetchedPosts.reverse();
      setPosts(fetchedPosts);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  if (isMobileView) {
    return <MobileNewsView />;
  }

  return (
    <main className="min-h-screen pt-28 pb-20 px-4 bg-[#E6ECF2] relative overflow-hidden" aria-label="News and Articles">
      <NeumorphicCornerContours />
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <span className="inline-flex items-center gap-2 neu-surface-sm px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-widest text-orange-600 mb-3">
              Agency Dispatch &amp; Advisories
            </span>
            <h1 className="text-4xl md:text-5xl font-extrabold text-[#111827] tracking-tight">Travel Alerts &amp; Visa Updates</h1>
            <p className="text-[#475569] mt-3 max-w-2xl text-base md:text-lg font-medium">
              Latest Saudi Umrah regulations, Haj quota announcements, UAE visit visa updates, and airline travel advisories.
            </p>
          </div>
          <Link
            to="/visa-status"
            className="neu-orange-btn px-6 py-3.5 text-white rounded-full text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 shrink-0"
          >
            <span>Track Visa Status</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="animate-pulse neu-surface p-6 h-80" />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-20 neu-surface-lg">
            <BookOpen size={48} className="mx-auto text-slate-400 mb-4" />
            <h3 className="text-xl font-extrabold text-[#111827]">No Articles Yet</h3>
            <p className="text-slate-600 mt-1">Check back later for new updates.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post, index) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.06 }}
                className="neu-surface overflow-hidden group flex flex-col h-full"
              >
                {post.imageUrl && (
                  <div className="h-48 w-full overflow-hidden relative p-3 pb-0">
                    <div className="w-full h-full rounded-[20px] overflow-hidden relative">
                      <img
                        src={optimizeImageUrl(post.imageUrl, 600, 75)}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute top-3 left-3 bg-[#111827]/85 backdrop-blur-sm px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest text-white">
                        {post.type}
                      </div>
                    </div>
                  </div>
                )}
                <div className="p-6 md:p-7 flex flex-col flex-grow">
                  <div className="flex justify-between items-center mb-4">
                    <span className="neu-inset-sm px-3 py-1 text-orange-600 rounded-full text-[11px] font-extrabold uppercase tracking-wider flex items-center gap-1">
                      <Tag size={12} /> {post.category}
                    </span>
                    <span className="text-slate-500 text-xs font-bold flex items-center gap-1">
                      <Clock size={12} /> {post.readTime}
                    </span>
                  </div>
                  <h2 className="text-xl font-extrabold mb-3 text-[#111827] leading-snug group-hover:text-orange-600 transition-colors">
                    {post.title}
                  </h2>
                  <p className="text-[#475569] mb-6 text-sm flex-grow line-clamp-3 font-medium">{post.excerpt}</p>
                  <div className="flex justify-between items-center pt-5 border-t border-slate-300/60 mt-auto">
                    <span className="flex items-center gap-2 text-slate-500 text-xs font-bold uppercase tracking-wider">
                      <Calendar size={12} /> {post.date}
                    </span>
                    <Link to={`/blog/${post.id}`} className="neu-orange-btn flex items-center gap-1.5 font-extrabold text-xs px-4 py-2">
                      Read <ArrowRight size={13} />
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        <div className="mt-14 neu-dark-panel rounded-[2rem] p-8 md:p-10 text-white flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-extrabold">Need Clarification on Current Visa Rules?</h2>
            <p className="text-slate-300 text-sm mt-1">
              Get immediate document verification from our Johar Town visa specialists before submitting your passport.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link to="/packages/visa" className="neu-orange-btn px-6 py-3.5 rounded-full text-xs font-extrabold uppercase tracking-wider text-white">
              Apply for Visa
            </Link>
            <a
              href="https://wa.me/923154256263"
              target="_blank"
              rel="noopener noreferrer"
              className="neu-dark-card hover:bg-white/10 px-6 py-3.5 rounded-full text-xs font-extrabold uppercase tracking-wider text-white"
            >
              WhatsApp Visa Desk
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
