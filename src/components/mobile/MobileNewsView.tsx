import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, onSnapshot } from 'firebase/firestore';
import { optimizeImageUrl } from '@/src/lib/utils';
import { buildArticleImageAlt } from '@/src/lib/storageSeo';
import { db } from '@/src/lib/firebase';
import { BlogPost } from '@/src/types';
import { NeumorphicCornerContours } from '@/src/components/ui/NeumorphicDecor';

export default function MobileNewsView() {
  const navigate = useNavigate();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('All Updates');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'blogs'));
    const unsub = onSnapshot(q, (snap) => {
      const fetched = snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as BlogPost[];
      fetched.reverse();
      setPosts(fetched);
    });
    return () => unsub();
  }, []);

  const handleWhatsApp = () => {
    window.open('https://wa.me/923154256263?text=Hello%20Agility%20Travels,%20I%20have%20an%20inquiry%20regarding%20travel%20news%20and%20visas.', '_blank');
  };

  const filteredPosts = posts.filter(post => {
    const matchesCat = activeCategory === 'All Updates' ||
      post.category?.toLowerCase() === activeCategory.toLowerCase() ||
      post.type?.toLowerCase() === activeCategory.toLowerCase();
    const matchesSearch = !searchQuery ||
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.excerpt?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="bg-[#E6ECF2] text-[#111827] font-sans antialiased min-h-screen pb-28 relative overflow-x-hidden">
      <NeumorphicCornerContours />

      {/* TopAppBar */}
      <header className="fixed top-0 left-0 right-0 z-50 flex justify-between items-center px-5 h-14 backdrop-blur-xl bg-[#0F172A]/95 border-b border-white/10 shadow-md">
        <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-9 h-9 rounded-full bg-[#EA580C] flex items-center justify-center text-white font-bold shadow-sm">
            <span className="material-symbols-outlined text-[20px]">flight_takeoff</span>
          </div>
          <h1 className="font-['Plus_Jakarta_Sans'] text-[18px] font-bold text-white tracking-tight">Agility Travels</h1>
        </div>
        <div className="flex items-center gap-2">
          {showSearch && (
            <input
              type="text"
              placeholder="Search news..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="px-3 py-1.5 neu-dark-inset text-white rounded-xl text-xs placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#F97316] w-36"
            />
          )}
          <button
            onClick={() => setShowSearch(!showSearch)}
            className="w-11 h-11 flex items-center justify-center text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer"
            aria-label="Toggle search"
          >
            <span className="material-symbols-outlined">search</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-20 px-5 max-w-4xl mx-auto relative z-10">
        {/* Page Title */}
        <div className="mb-6 pb-1">
          <h2 className="font-['Plus_Jakarta_Sans'] text-[28px] leading-[34px] tracking-[-0.03em] font-extrabold text-[#111827] mb-2">
            Travel News & Alerts
          </h2>
          <p className="font-['Inter'] text-[15px] leading-[22px] text-[#475569] font-medium">
            Stay updated with the latest regulations, visa policies, and travel advisories.
          </p>
        </div>

        {/* Featured News Hero Card */}
        <section className="mb-7">
          <div
            onClick={() => {
              if (posts[0]) navigate(`/blog/${posts[0].id}`);
              else navigate('/blog');
            }}
            className="neu-surface-lg p-1.5 rounded-[30px] cursor-pointer group"
          >
            <div className="relative w-full rounded-[24px] overflow-hidden bg-[#0F172A]">
              <div className="h-64 w-full relative">
                <img
                  alt={buildArticleImageAlt(posts[0]?.title || 'New Saudi Umrah & Dubai Visa Policy Guidelines 2026', posts[0]?.category || 'Visa Policy')}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  src={optimizeImageUrl(posts[0]?.imageUrl || "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa", 600, 75)}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-[#0F172A]/65 to-transparent" />
                <div className="absolute top-4 left-4 bg-[#DC2626] text-white px-3 py-1 rounded-full font-['Inter'] text-[12px] font-bold shadow-sm flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">campaign</span>
                  Critical Update
                </div>
              </div>
              <div className="p-5 -mt-20 relative z-10 flex flex-col gap-2">
                <div className="flex items-center gap-3 text-slate-300 font-['Inter'] text-[12px] font-semibold">
                  <span className="bg-[#EA580C] text-white px-2.5 py-0.5 rounded-full font-bold">
                    {posts[0]?.category || "Visa Policy"}
                  </span>
                  <span>{posts[0]?.date || "Oct 24, 2024"}</span>
                </div>
                <h3 className="font-['Plus_Jakarta_Sans'] text-[20px] leading-[26px] font-bold text-white">
                  {posts[0]?.title || "New Saudi Visa Policy Guidelines for 2025 Pilgrims"}
                </h3>
                <p className="font-['Inter'] text-[13px] leading-[19px] text-slate-300 line-clamp-2">
                  {posts[0]?.excerpt || "Saudi authorities have announced significant updates to the Umrah and Hajj visa processing timelines, introducing a new streamlined digital portal to reduce wait times."}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Category Chips */}
        <section className="mb-6 -mx-5 px-5 overflow-x-auto no-scrollbar">
          <div className="flex gap-2.5 min-w-max pb-2">
            {['All Updates', 'Visa Alerts', 'Umrah News', 'Flight Schedules', 'Travel Tips'].map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-5 py-2.5 rounded-full font-['Inter'] text-[12px] font-bold transition-all min-h-[44px] cursor-pointer ${
                  activeCategory === cat
                    ? 'neu-dark-panel text-white'
                    : 'neu-btn text-[#1E293B]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        {/* News Feed Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredPosts.length > 0 ? (
            filteredPosts.map(post => (
              <article
                key={post.id}
                onClick={() => navigate(`/blog/${post.id}`)}
                className="neu-surface rounded-[24px] p-4 flex gap-4 hover:-translate-y-0.5 transition-transform cursor-pointer group"
              >
                <div className="w-24 h-24 shrink-0 rounded-2xl overflow-hidden neu-inset-sm">
                  <img
                    alt={buildArticleImageAlt(post.title, post.category)}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    src={optimizeImageUrl(post.imageUrl || "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957", 400, 75)}
                  />
                </div>
                <div className="flex flex-col justify-between py-0.5 w-full min-w-0">
                  <div>
                    <div className="flex items-center justify-between mb-1 gap-2">
                      <span className="text-[#C2410C] font-['Inter'] text-[11px] font-bold uppercase tracking-wider truncate">
                        {post.category || "News"}
                      </span>
                      <span className="text-[#475569] font-['Inter'] text-[11px] font-medium shrink-0">
                        {post.date}
                      </span>
                    </div>
                    <h4 className="font-['Plus_Jakarta_Sans'] text-[15px] font-bold text-[#111827] line-clamp-2 leading-snug group-hover:text-[#EA580C] transition-colors">
                      {post.title}
                    </h4>
                  </div>
                  <p className="font-['Inter'] text-[12px] text-[#475569] line-clamp-2 mt-1.5">
                    {post.excerpt}
                  </p>
                </div>
              </article>
            ))
          ) : (
            <>
              {/* Fallback Static Items if Firestore is empty */}
              <article
                onClick={() => navigate('/blog')}
                className="neu-surface rounded-[24px] p-4 flex gap-4 hover:-translate-y-0.5 transition-transform cursor-pointer group"
              >
                <div className="w-24 h-24 shrink-0 rounded-2xl overflow-hidden neu-inset-sm">
                  <img
                    alt={buildArticleImageAlt('Winter Flight Schedules Updated for Direct Lahore, Islamabad & Karachi to Jeddah/Madinah & Dubai Routes', 'Flights')}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    src="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?q=80&w=400&auto=format&fit=crop"
                  />
                </div>
                <div className="flex flex-col justify-between py-0.5 w-full min-w-0">
                  <div>
                    <div className="flex items-center justify-between mb-1 gap-2">
                      <span className="text-[#C2410C] font-['Inter'] text-[11px] font-bold uppercase tracking-wider">Flights</span>
                      <span className="text-[#475569] font-['Inter'] text-[11px] font-medium">2 hrs ago</span>
                    </div>
                    <h4 className="font-['Plus_Jakarta_Sans'] text-[15px] font-bold text-[#111827] line-clamp-2 leading-snug group-hover:text-[#EA580C] transition-colors">
                      Winter Flight Schedules Updated for Major Middle East Routes
                    </h4>
                  </div>
                  <p className="font-['Inter'] text-[12px] text-[#475569] line-clamp-2 mt-1.5">
                    Review the latest departure adjustments to ensure smooth connections during the peak winter holiday season.
                  </p>
                </div>
              </article>

              <article
                onClick={() => navigate('/blog')}
                className="neu-surface rounded-[24px] p-4 flex gap-4 hover:-translate-y-0.5 transition-transform cursor-pointer group"
              >
                <div className="w-24 h-24 shrink-0 rounded-2xl overflow-hidden neu-inset-sm">
                  <img
                    alt={buildArticleImageAlt('Saudi Umrah & Dubai Visit Visa Processing Timelines 2026', 'Visa Alerts')}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    src="https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=400&auto=format&fit=crop"
                  />
                </div>
                <div className="flex flex-col justify-between py-0.5 w-full min-w-0">
                  <div>
                    <div className="flex items-center justify-between mb-1 gap-2">
                      <span className="text-[#C2410C] font-['Inter'] text-[11px] font-bold uppercase tracking-wider">Visa Alerts</span>
                      <span className="text-[#475569] font-['Inter'] text-[11px] font-medium">Yesterday</span>
                    </div>
                    <h4 className="font-['Plus_Jakarta_Sans'] text-[15px] font-bold text-[#111827] line-clamp-2 leading-snug group-hover:text-[#EA580C] transition-colors">
                      Schengen & Saudi Visa Processing Times Extended in Q4
                    </h4>
                  </div>
                  <p className="font-['Inter'] text-[12px] text-[#475569] line-clamp-2 mt-1.5">
                    Applicants are advised to submit documents at least 6 weeks prior to travel due to increased seasonal demand.
                  </p>
                </div>
              </article>
            </>
          )}
        </section>

        <div className="mt-8 flex justify-center pb-4">
          <button
            onClick={() => navigate('/blog')}
            className="neu-btn text-[#111827] font-['Inter'] text-[14px] px-6 py-3.5 rounded-2xl flex items-center gap-2 cursor-pointer font-bold min-h-[44px]"
          >
            <span>Explore All Blog Guides</span>
            <span className="material-symbols-outlined text-sm text-[#EA580C]">east</span>
          </button>
        </div>
      </main>

      {/* BottomNavBar */}
      <nav className="fixed bottom-4 left-4 right-4 z-50 flex justify-around items-center h-16 px-4 neu-dark-panel rounded-full">
        <button
          onClick={() => navigate('/')}
          className="flex flex-col items-center justify-center text-slate-300 hover:text-[#FB923C] transition-colors min-w-[44px] min-h-[44px] cursor-pointer"
        >
          <span className="material-symbols-outlined">home</span>
          <span className="font-['Inter'] text-[10px] font-semibold mt-0.5">Home</span>
        </button>

        <button
          onClick={() => navigate('/news')}
          className="flex flex-col items-center justify-center text-[#FB923C] min-w-[44px] min-h-[44px] cursor-pointer"
        >
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
            explore
          </span>
          <span className="font-['Inter'] text-[10px] font-bold mt-0.5">Explore</span>
        </button>

        <button
          onClick={handleWhatsApp}
          className="flex flex-col items-center justify-center text-slate-300 hover:text-[#FB923C] transition-colors min-w-[44px] min-h-[44px] cursor-pointer"
        >
          <span className="material-symbols-outlined">smart_toy</span>
          <span className="font-['Inter'] text-[10px] font-semibold mt-0.5">Assistant</span>
        </button>

        <button
          onClick={() => navigate('/admin')}
          className="flex flex-col items-center justify-center text-slate-300 hover:text-[#FB923C] transition-colors min-w-[44px] min-h-[44px] cursor-pointer"
        >
          <span className="material-symbols-outlined">confirmation_number</span>
          <span className="font-['Inter'] text-[10px] font-semibold mt-0.5">Portal</span>
        </button>
      </nav>
    </div>
  );
}
