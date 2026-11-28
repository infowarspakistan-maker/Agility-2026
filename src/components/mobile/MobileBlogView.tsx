import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, onSnapshot } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { BlogPost } from '@/src/types';
import { NeumorphicCornerContours } from '@/src/components/ui/NeumorphicDecor';

export default function MobileBlogView() {
  const navigate = useNavigate();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All Topics');

  useEffect(() => {
    const q = query(collection(db, 'blogs'));
    const unsub = onSnapshot(q, (snap) => {
      const fetched = snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as BlogPost[];
      fetched.reverse();
      setPosts(fetched);
    });
    return () => unsub();
  }, []);

  const filteredPosts = posts.filter(post => {
    const matchesCat = activeCategory === 'All Topics' ||
      post.category?.toLowerCase() === activeCategory.toLowerCase() ||
      post.type?.toLowerCase() === activeCategory.toLowerCase();
    const matchesSearch = !searchQuery ||
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.excerpt?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const featuredPost = filteredPosts[0] || posts[0];

  return (
    <div className="bg-[#E6ECF2] text-[#111827] min-h-screen pb-28 font-sans antialiased relative overflow-x-hidden">
      <NeumorphicCornerContours />

      {/* Top Navigation */}
      <header className="fixed top-0 left-0 right-0 z-50 flex justify-between items-center px-5 h-14 backdrop-blur-xl bg-[#0F172A]/95 border-b border-white/10 shadow-md">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
          <span className="material-symbols-outlined text-[#FB923C]">flight_takeoff</span>
          <span className="font-['Plus_Jakarta_Sans'] text-[18px] font-bold text-white">Agility Travels</span>
        </div>
        <button
          onClick={() => {
            const searchEl = document.getElementById('mobile-blog-search');
            if (searchEl) searchEl.focus();
          }}
          className="w-11 h-11 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white cursor-pointer"
          aria-label="Search blog"
        >
          <span className="material-symbols-outlined">search</span>
        </button>
      </header>

      {/* Main Content */}
      <main className="pt-[76px] px-5 max-w-7xl mx-auto relative z-10">
        {/* Search and Title */}
        <div className="mb-6 pt-1">
          <h1 className="font-['Plus_Jakarta_Sans'] text-[28px] leading-[34px] tracking-[-0.03em] font-extrabold text-[#111827] mb-4">
            Insights & Travel Blog
          </h1>
          <div className="relative max-w-2xl">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[#475569]">
              search
            </span>
            <input
              id="mobile-blog-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topics, destinations, guides..."
              className="w-full h-12 pl-12 pr-4 neu-inset rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#F97316] transition-all font-['Inter'] text-[14px] text-[#111827] placeholder:text-[#64748B]"
            />
          </div>
        </div>

        {/* Categories Chips */}
        <div className="mb-6 overflow-x-auto no-scrollbar -mx-5 px-5">
          <div className="flex gap-3 pb-2 w-max">
            {['All Topics', 'Umrah Guides', 'Study Abroad', 'Dubai Tips', 'Travel Hacks'].map(cat => (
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
        </div>

        {/* Featured Post (Bento style) */}
        {featuredPost && (
          <div className="mb-8 grid grid-cols-1 gap-6">
            <article
              onClick={() => navigate(`/blog/${featuredPost.id}`)}
              className="group cursor-pointer neu-surface-lg p-1.5 rounded-[30px]"
            >
              <div className="relative rounded-[24px] overflow-hidden min-h-[360px] flex flex-col justify-end bg-[#0F172A]">
                <div
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                  style={{ backgroundImage: `url('${featuredPost.imageUrl || "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=800&auto=format&fit=crop"}')` }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-[#0F172A]/60 to-transparent" />

                <div className="relative z-10 p-6">
                  <span className="inline-block px-3 py-1 bg-[#EA580C] text-white rounded-full font-['Inter'] text-[12px] font-bold mb-3 shadow-sm">
                    {featuredPost.category || "Umrah Guides"}
                  </span>
                  <h2 className="font-['Plus_Jakarta_Sans'] text-[22px] leading-[28px] font-bold text-white mb-2">
                    {featuredPost.title}
                  </h2>
                  <p className="font-['Inter'] text-[14px] leading-[20px] text-slate-300 mb-4 line-clamp-2">
                    {featuredPost.excerpt}
                  </p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-full bg-cover bg-center border border-white/20"
                        style={{ backgroundImage: `url('https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop')` }}
                      />
                      <div>
                        <p className="font-['Inter'] text-[12px] font-bold text-white">Tariq Rahman</p>
                        <p className="font-['Inter'] text-[12px] text-slate-300">{featuredPost.readTime || "8 min read"}</p>
                      </div>
                    </div>
                    <span className="material-symbols-outlined text-white neu-orange-btn rounded-full p-2.5 group-hover:translate-x-1 transition-transform">
                      arrow_forward
                    </span>
                  </div>
                </div>
              </div>
            </article>
          </div>
        )}

        {/* Grid Layout of Posts */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {filteredPosts.length > 0 ? (
            filteredPosts.map(p => (
              <article
                key={p.id}
                onClick={() => navigate(`/blog/${p.id}`)}
                className="neu-surface rounded-[26px] overflow-hidden p-1.5 flex flex-col group cursor-pointer transition-transform hover:-translate-y-0.5"
              >
                <div className="rounded-[20px] overflow-hidden flex flex-col flex-grow bg-[#EAF0F6]">
                  <div className="h-44 bg-cover bg-center overflow-hidden relative">
                    <div
                      className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
                      style={{ backgroundImage: `url('${p.imageUrl || "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=400&auto=format&fit=crop"}')` }}
                    />
                  </div>
                  <div className="p-5 flex flex-col flex-grow">
                    <span className="text-[#C2410C] font-['Inter'] text-[12px] font-bold mb-1 tracking-wide uppercase">
                      {p.category || "Travel"}
                    </span>
                    <h3 className="font-['Plus_Jakarta_Sans'] text-[18px] font-bold text-[#111827] mb-2 group-hover:text-[#EA580C] transition-colors leading-snug">
                      {p.title}
                    </h3>
                    <p className="font-['Inter'] text-[14px] text-[#475569] mb-4 line-clamp-2 flex-grow">
                      {p.excerpt}
                    </p>
                    <div className="flex items-center justify-between mt-auto pt-3 border-t border-white/60">
                      <span className="font-['Inter'] text-[12px] text-[#475569] font-medium">{p.date}</span>
                      <span className="text-[#C2410C] font-['Inter'] text-[12px] font-bold flex items-center gap-1 group-hover:gap-2 transition-all">
                        Read <span className="material-symbols-outlined text-[16px]">east</span>
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <>
              {/* Fallback Static Blog Cards if no Firestore docs exist yet */}
              <article
                onClick={() => navigate('/blog')}
                className="neu-surface rounded-[26px] overflow-hidden p-1.5 flex flex-col group cursor-pointer"
              >
                <div className="rounded-[20px] overflow-hidden flex flex-col flex-grow bg-[#EAF0F6]">
                  <div className="h-44 bg-cover bg-center overflow-hidden relative">
                    <div
                      className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
                      style={{ backgroundImage: `url('https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=500&auto=format&fit=crop')` }}
                    />
                  </div>
                  <div className="p-5 flex flex-col flex-grow">
                    <span className="text-[#C2410C] font-['Inter'] text-[12px] font-bold mb-1 tracking-wide uppercase">Dubai Tips</span>
                    <h3 className="font-['Plus_Jakarta_Sans'] text-[18px] font-bold text-[#111827] mb-2 group-hover:text-[#EA580C] transition-colors leading-snug">
                      Navigating Dubai: A First-Timer's Guide to Luxury
                    </h3>
                    <p className="font-['Inter'] text-[14px] text-[#475569] mb-4 line-clamp-2 flex-grow">
                      How to experience the best of the Emirates without feeling overwhelmed by the choices.
                    </p>
                    <div className="flex items-center justify-between mt-auto pt-3 border-t border-white/60">
                      <span className="font-['Inter'] text-[12px] text-[#475569] font-medium">4 min read</span>
                      <span className="text-[#C2410C] font-['Inter'] text-[12px] font-bold flex items-center gap-1">
                        Read <span className="material-symbols-outlined text-[16px]">east</span>
                      </span>
                    </div>
                  </div>
                </div>
              </article>

              <article
                onClick={() => navigate('/blog')}
                className="neu-surface rounded-[26px] overflow-hidden p-1.5 flex flex-col group cursor-pointer"
              >
                <div className="rounded-[20px] overflow-hidden flex flex-col flex-grow bg-[#EAF0F6]">
                  <div className="h-44 bg-cover bg-center overflow-hidden relative">
                    <div
                      className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
                      style={{ backgroundImage: `url('https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=500&auto=format&fit=crop')` }}
                    />
                  </div>
                  <div className="p-5 flex flex-col flex-grow">
                    <span className="text-[#C2410C] font-['Inter'] text-[12px] font-bold mb-1 tracking-wide uppercase">Travel Hacks</span>
                    <h3 className="font-['Plus_Jakarta_Sans'] text-[18px] font-bold text-[#111827] mb-2 group-hover:text-[#EA580C] transition-colors leading-snug">
                      Streamlining Your Visa Application Process
                    </h3>
                    <p className="font-['Inter'] text-[14px] text-[#475569] mb-4 line-clamp-2 flex-grow">
                      Expert tips on organizing your documents to ensure a swift and successful visa approval.
                    </p>
                    <div className="flex items-center justify-between mt-auto pt-3 border-t border-white/60">
                      <span className="font-['Inter'] text-[12px] text-[#475569] font-medium">6 min read</span>
                      <span className="text-[#C2410C] font-['Inter'] text-[12px] font-bold flex items-center gap-1">
                        Read <span className="material-symbols-outlined text-[16px]">east</span>
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            </>
          )}
        </div>
      </main>

      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-4 left-4 right-4 z-50 flex justify-around items-center h-16 px-4 rounded-full neu-dark-panel">
        <button
          onClick={() => navigate('/')}
          className="flex flex-col items-center justify-center text-slate-300 hover:text-[#FB923C] transition-colors min-w-[44px] min-h-[44px] cursor-pointer"
        >
          <span className="material-symbols-outlined">home</span>
          <span className="font-['Inter'] text-[10px] font-semibold mt-0.5">Home</span>
        </button>

        <button
          onClick={() => navigate('/blog')}
          className="flex flex-col items-center justify-center text-[#FB923C] min-w-[44px] min-h-[44px] cursor-pointer"
        >
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
            explore
          </span>
          <span className="font-['Inter'] text-[10px] font-bold mt-0.5">Explore</span>
        </button>

        <button
          onClick={() => window.open('https://wa.me/923154256263', '_blank')}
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
