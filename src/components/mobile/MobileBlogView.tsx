import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, onSnapshot } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { BlogPost } from '@/src/types';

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
    <div className="bg-[#f7f9fb] text-[#191c1e] min-h-screen pb-[100px] font-sans antialiased">
      {/* Top Navigation */}
      <header className="fixed top-0 w-full z-50 flex justify-between items-center px-5 h-14 backdrop-blur-xl bg-[#131b2e]/90 shadow-sm transition-opacity duration-200">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
          <span className="material-symbols-outlined text-white">menu</span>
          <span className="font-['Plus_Jakarta_Sans'] text-[18px] font-bold text-white">Agility Travels</span>
        </div>
        <button 
          onClick={() => {
            const searchEl = document.getElementById('mobile-blog-search');
            if (searchEl) searchEl.focus();
          }}
          className="hover:opacity-80 transition-opacity duration-200 text-white cursor-pointer"
        >
          <span className="material-symbols-outlined">search</span>
        </button>
      </header>

      {/* Main Content */}
      <main className="pt-[76px] px-5 max-w-7xl mx-auto">
        {/* Search and Title */}
        <div className="mb-6 pt-2">
          <h1 className="font-['Plus_Jakarta_Sans'] text-[28px] leading-[34px] tracking-[-0.04em] font-extrabold text-[#000000] mb-4">
            Insights & Travel Blog
          </h1>
          <div className="relative max-w-2xl">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[#76777d]">
              search
            </span>
            <input 
              id="mobile-blog-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topics, destinations, guides..."
              className="w-full h-12 pl-12 pr-4 bg-[#e0e3e5]/60 rounded-xl border-none focus:ring-2 focus:ring-[#fd761a] focus:bg-white transition-colors shadow-sm font-['Inter'] text-[14px] text-[#191c1e] placeholder:text-[#76777d]"
            />
          </div>
        </div>

        {/* Categories Pills */}
        <div className="mb-6 overflow-x-auto hide-scrollbar -mx-5 px-5">
          <div className="flex gap-3 pb-2 w-max">
            {['All Topics', 'Umrah Guides', 'Study Abroad', 'Dubai Tips', 'Travel Hacks'].map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-5 py-2.5 rounded-[12px] font-['Inter'] text-[12px] font-semibold transition-all cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-[#131b2e] text-white shadow-sm'
                    : 'bg-white text-[#45464d] border border-[#c6c6cd]/30 hover:bg-[#f2f4f6]'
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
              className="group cursor-pointer relative rounded-[32px] overflow-hidden min-h-[380px] flex flex-col justify-end shadow-xl border border-white/10"
            >
              <div 
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105" 
                style={{ backgroundImage: `url('${featuredPost.imageUrl || "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=800&auto=format&fit=crop"}')` }}
              ></div>
              <div className="absolute inset-0 bg-gradient-to-t from-[#131b2e]/95 via-[#131b2e]/50 to-transparent"></div>
              
              <div className="relative z-10 p-6">
                <span className="inline-block px-3 py-1 bg-[#fd761a] text-[#5c2400] rounded-full font-['Inter'] text-[12px] font-semibold mb-3">
                  {featuredPost.category || "Umrah Guides"}
                </span>
                <h2 className="font-['Plus_Jakarta_Sans'] text-[22px] leading-[28px] font-bold text-white mb-2">
                  {featuredPost.title}
                </h2>
                <p className="font-['Inter'] text-[14px] leading-[20px] text-[#7c839b] mb-4 line-clamp-2">
                  {featuredPost.excerpt}
                </p>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-10 h-10 rounded-full bg-cover bg-center" 
                      style={{ backgroundImage: `url('https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop')` }}
                    ></div>
                    <div>
                      <p className="font-['Inter'] text-[12px] font-semibold text-white">Tariq Rahman</p>
                      <p className="font-['Inter'] text-[12px] text-[#7c839b]">{featuredPost.readTime || "8 min read"}</p>
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-[#fd761a] bg-white rounded-full p-2 group-hover:translate-x-1 transition-transform">
                    arrow_forward
                  </span>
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
                className="bg-white rounded-[24px] overflow-hidden border border-[#e0e3e5] shadow-sm flex flex-col group cursor-pointer hover:shadow-lg transition-all"
              >
                <div className="h-44 bg-cover bg-center overflow-hidden relative">
                  <div 
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105" 
                    style={{ backgroundImage: `url('${p.imageUrl || "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=400&auto=format&fit=crop"}')` }}
                  ></div>
                </div>
                <div className="p-5 flex flex-col flex-grow bg-white">
                  <span className="text-[#9d4300] font-['Inter'] text-[12px] font-semibold mb-1 tracking-wide uppercase">
                    {p.category || "Travel"}
                  </span>
                  <h3 className="font-['Plus_Jakarta_Sans'] text-[18px] font-bold text-[#191c1e] mb-2 group-hover:text-[#9d4300] transition-colors leading-snug">
                    {p.title}
                  </h3>
                  <p className="font-['Inter'] text-[14px] text-[#45464d] mb-4 line-clamp-2 flex-grow">
                    {p.excerpt}
                  </p>
                  <div className="flex items-center justify-between mt-auto pt-3 border-t border-[#e0e3e5]">
                    <span className="font-['Inter'] text-[12px] text-[#76777d]">{p.date}</span>
                    <span className="text-[#9d4300] font-['Inter'] text-[12px] font-semibold flex items-center gap-1 group-hover:gap-2 transition-all">
                      Read <span className="material-symbols-outlined text-[16px]">east</span>
                    </span>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <>
              {/* Fallback Static Blog Cards if no Firestore docs exist yet */}
              <article 
                onClick={() => navigate('/blog')}
                className="bg-white rounded-[24px] overflow-hidden border border-[#e0e3e5] shadow-sm flex flex-col group cursor-pointer hover:shadow-lg transition-all"
              >
                <div className="h-44 bg-cover bg-center overflow-hidden relative">
                  <div 
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105" 
                    style={{ backgroundImage: `url('https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=500&auto=format&fit=crop')` }}
                  ></div>
                </div>
                <div className="p-5 flex flex-col flex-grow bg-white">
                  <span className="text-[#9d4300] font-['Inter'] text-[12px] font-semibold mb-1 tracking-wide uppercase">Dubai Tips</span>
                  <h3 className="font-['Plus_Jakarta_Sans'] text-[18px] font-bold text-[#191c1e] mb-2 group-hover:text-[#9d4300] transition-colors leading-snug">
                    Navigating Dubai: A First-Timer's Guide to Luxury
                  </h3>
                  <p className="font-['Inter'] text-[14px] text-[#45464d] mb-4 line-clamp-2 flex-grow">
                    How to experience the best of the Emirates without feeling overwhelmed by the choices.
                  </p>
                  <div className="flex items-center justify-between mt-auto pt-3 border-t border-[#e0e3e5]">
                    <span className="font-['Inter'] text-[12px] text-[#76777d]">4 min read</span>
                    <span className="text-[#9d4300] font-['Inter'] text-[12px] font-semibold flex items-center gap-1">
                      Read <span className="material-symbols-outlined text-[16px]">east</span>
                    </span>
                  </div>
                </div>
              </article>

              <article 
                onClick={() => navigate('/blog')}
                className="bg-white rounded-[24px] overflow-hidden border border-[#e0e3e5] shadow-sm flex flex-col group cursor-pointer hover:shadow-lg transition-all"
              >
                <div className="h-44 bg-cover bg-center overflow-hidden relative">
                  <div 
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105" 
                    style={{ backgroundImage: `url('https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=500&auto=format&fit=crop')` }}
                  ></div>
                </div>
                <div className="p-5 flex flex-col flex-grow bg-white">
                  <span className="text-[#9d4300] font-['Inter'] text-[12px] font-semibold mb-1 tracking-wide uppercase">Travel Hacks</span>
                  <h3 className="font-['Plus_Jakarta_Sans'] text-[18px] font-bold text-[#191c1e] mb-2 group-hover:text-[#9d4300] transition-colors leading-snug">
                    Streamlining Your Visa Application Process
                  </h3>
                  <p className="font-['Inter'] text-[14px] text-[#45464d] mb-4 line-clamp-2 flex-grow">
                    Expert tips on organizing your documents to ensure a swift and successful visa approval.
                  </p>
                  <div className="flex items-center justify-between mt-auto pt-3 border-t border-[#e0e3e5]">
                    <span className="font-['Inter'] text-[12px] text-[#76777d]">6 min read</span>
                    <span className="text-[#9d4300] font-['Inter'] text-[12px] font-semibold flex items-center gap-1">
                      Read <span className="material-symbols-outlined text-[16px]">east</span>
                    </span>
                  </div>
                </div>
              </article>
            </>
          )}
        </div>
      </main>

      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-4 left-4 right-4 z-50 flex justify-around items-center h-16 px-4 rounded-full bg-[#131b2e]/95 shadow-xl backdrop-blur-md">
        <button 
          onClick={() => navigate('/')}
          className="flex flex-col items-center justify-center text-[#7c839b] hover:text-[#fd761a] transition-all duration-300 w-16 cursor-pointer"
        >
          <span className="material-symbols-outlined">home</span>
          <span className="font-['Inter'] text-[12px] font-semibold mt-0.5">Home</span>
        </button>

        <button 
          onClick={() => navigate('/blog')}
          className="flex flex-col items-center justify-center text-[#fd761a] scale-110 transition-all duration-300 w-16 cursor-pointer"
        >
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
            explore
          </span>
          <span className="font-['Inter'] text-[12px] font-bold mt-0.5">Explore</span>
        </button>

        <button 
          onClick={() => window.open('https://wa.me/923154256263', '_blank')}
          className="flex flex-col items-center justify-center text-[#7c839b] hover:text-[#fd761a] transition-all duration-300 w-16 cursor-pointer"
        >
          <span className="material-symbols-outlined">smart_toy</span>
          <span className="font-['Inter'] text-[12px] font-semibold mt-0.5">Assistant</span>
        </button>

        <button 
          onClick={() => navigate('/admin')}
          className="flex flex-col items-center justify-center text-[#7c839b] hover:text-[#fd761a] transition-all duration-300 w-16 cursor-pointer"
        >
          <span className="material-symbols-outlined">confirmation_number</span>
          <span className="font-['Inter'] text-[12px] font-semibold mt-0.5">Portal</span>
        </button>
      </nav>
    </div>
  );
}
