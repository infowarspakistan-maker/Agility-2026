import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, onSnapshot } from 'firebase/firestore';
import { optimizeImageUrl } from '@/src/lib/utils';
import { db } from '@/src/lib/firebase';
import { BlogPost } from '@/src/types';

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
    <div className="bg-[#f7f9fb] text-[#191c1e] font-sans antialiased min-h-screen pb-24 relative">
      {/* TopAppBar */}
      <header className="fixed top-0 w-full z-50 flex justify-between items-center px-5 h-14 backdrop-blur-xl bg-[#131b2e]/90 shadow-sm transition-opacity duration-200">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-8 h-8 rounded-full bg-[#fd761a] flex items-center justify-center text-[#5c2400] font-bold overflow-hidden">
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
              className="px-3 py-1 bg-white/10 text-white rounded-lg text-xs placeholder:text-white/50 focus:outline-none focus:ring-1 focus:ring-[#fd761a]"
            />
          )}
          <button 
            onClick={() => setShowSearch(!showSearch)}
            className="text-white p-2 hover:opacity-80 rounded-full transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined">search</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-20 px-5 max-w-4xl mx-auto">
        {/* Page Title */}
        <div className="mb-6 pb-2">
          <h2 className="font-['Plus_Jakarta_Sans'] text-[28px] leading-[34px] tracking-[-0.04em] font-extrabold text-[#000000] mb-2">
            Travel News & Alerts
          </h2>
          <p className="font-['Inter'] text-[16px] leading-[24px] text-[#45464d] font-medium">
            Stay updated with the latest regulations, visa policies, and travel advisories.
          </p>
        </div>

        {/* Featured News Hero Card */}
        <section className="mb-8">
          <div 
            onClick={() => {
              if (posts[0]) navigate(`/blog/${posts[0].id}`);
              else navigate('/blog');
            }}
            className="relative w-full rounded-[32px] overflow-hidden bg-[#131b2e] shadow-lg group cursor-pointer border border-[#c6c6cd]/20 hover:-translate-y-1 transition-transform duration-300"
          >
            <div className="h-64 w-full relative">
              <img 
                alt="Featured News" 
                className="w-full h-full object-cover" 
                src={optimizeImageUrl(posts[0]?.imageUrl || "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa", 600, 75)} 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#131b2e] via-[#131b2e]/60 to-transparent"></div>
              <div className="absolute top-4 left-4 bg-[#ba1a1a] text-white px-3 py-1 rounded-full font-['Inter'] text-[12px] font-semibold shadow-sm flex items-center gap-1 backdrop-blur-md">
                <span className="material-symbols-outlined text-[14px]">campaign</span>
                Critical Update
              </div>
            </div>
            <div className="absolute bottom-0 left-0 right-0 p-6 flex flex-col gap-2">
              <div className="flex items-center gap-3 text-[#7c839b] font-['Inter'] text-[12px] font-semibold">
                <span className="bg-[#fd761a] text-[#5c2400] px-2 py-0.5 rounded-full">
                  {posts[0]?.category || "Visa Policy"}
                </span>
                <span>{posts[0]?.date || "Oct 24, 2024"}</span>
              </div>
              <h3 className="font-['Plus_Jakarta_Sans'] text-[20px] leading-[28px] font-bold text-white">
                {posts[0]?.title || "New Saudi Visa Policy Guidelines for 2025 Pilgrims"}
              </h3>
              <p className="font-['Inter'] text-[14px] leading-[20px] text-[#7c839b] line-clamp-2 mt-1">
                {posts[0]?.excerpt || "Saudi authorities have announced significant updates to the Umrah and Hajj visa processing timelines, introducing a new streamlined digital portal to reduce wait times."}
              </p>
            </div>
          </div>
        </section>

        {/* Category Pills (Horizontal Scroll) */}
        <section className="mb-6 -mx-5 px-5 overflow-x-auto hide-scrollbar">
          <div className="flex gap-2 min-w-max pb-2">
            {['All Updates', 'Visa Alerts', 'Umrah News', 'Flight Schedules', 'Travel Tips'].map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-5 py-2.5 rounded-full font-['Inter'] text-[12px] font-semibold transition-colors cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-[#131b2e] text-white shadow-sm border border-transparent'
                    : 'bg-[#f2f4f6] text-[#45464d] border border-[#c6c6cd] hover:bg-[#e0e3e5]'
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
                className="bg-white rounded-2xl p-4 flex gap-4 border border-[#f1f5f9] shadow-sm hover:shadow-lg transition-all cursor-pointer group relative overflow-hidden"
              >
                <div className="w-24 h-24 shrink-0 rounded-xl overflow-hidden bg-[#e0e3e5]">
                  <img 
                    alt={post.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                    src={optimizeImageUrl(post.imageUrl || "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957", 400, 75)} 
                  />
                </div>
                <div className="flex flex-col justify-between py-1 w-full">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[#9d4300] font-['Inter'] text-[12px] font-semibold uppercase tracking-wider">
                        {post.category || "News"}
                      </span>
                      <span className="text-[#45464d] font-['Inter'] text-[12px] opacity-70">
                        {post.date}
                      </span>
                    </div>
                    <h4 className="font-['Plus_Jakarta_Sans'] text-[16px] font-bold text-[#191c1e] line-clamp-2 leading-tight group-hover:text-[#9d4300] transition-colors">
                      {post.title}
                    </h4>
                  </div>
                  <p className="font-['Inter'] text-[12px] text-[#45464d] line-clamp-2 mt-2 opacity-80">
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
                className="bg-white rounded-2xl p-4 flex gap-4 border border-[#f1f5f9] shadow-sm hover:shadow-lg transition-all cursor-pointer group relative overflow-hidden"
              >
                <div className="w-24 h-24 shrink-0 rounded-xl overflow-hidden bg-[#e0e3e5]">
                  <img 
                    alt="Winter Flight Schedules" 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                    src="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?q=80&w=400&auto=format&fit=crop" 
                  />
                </div>
                <div className="flex flex-col justify-between py-1 w-full">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[#9d4300] font-['Inter'] text-[12px] font-semibold uppercase tracking-wider">Flights</span>
                      <span className="text-[#45464d] font-['Inter'] text-[12px] opacity-70">2 hrs ago</span>
                    </div>
                    <h4 className="font-['Plus_Jakarta_Sans'] text-[16px] font-bold text-[#191c1e] line-clamp-2 leading-tight group-hover:text-[#9d4300] transition-colors">
                      Winter Flight Schedules Updated for Major Middle East Routes
                    </h4>
                  </div>
                  <p className="font-['Inter'] text-[12px] text-[#45464d] line-clamp-2 mt-2 opacity-80">
                    Review the latest departure adjustments to ensure smooth connections during the peak winter holiday season.
                  </p>
                </div>
              </article>

              <article 
                onClick={() => navigate('/blog')}
                className="bg-white rounded-2xl p-4 flex gap-4 border border-[#f1f5f9] shadow-sm hover:shadow-lg transition-all cursor-pointer group relative overflow-hidden"
              >
                <div className="w-24 h-24 shrink-0 rounded-xl overflow-hidden bg-[#e0e3e5]">
                  <img 
                    alt="Schengen Visa Processing" 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                    src="https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=400&auto=format&fit=crop" 
                  />
                </div>
                <div className="flex flex-col justify-between py-1 w-full">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[#9d4300] font-['Inter'] text-[12px] font-semibold uppercase tracking-wider">Visa Alerts</span>
                      <span className="text-[#45464d] font-['Inter'] text-[12px] opacity-70">Yesterday</span>
                    </div>
                    <h4 className="font-['Plus_Jakarta_Sans'] text-[16px] font-bold text-[#191c1e] line-clamp-2 leading-tight group-hover:text-[#9d4300] transition-colors">
                      Schengen & Saudi Visa Processing Times Extended in Q4
                    </h4>
                  </div>
                  <p className="font-['Inter'] text-[12px] text-[#45464d] line-clamp-2 mt-2 opacity-80">
                    Applicants are advised to submit documents at least 6 weeks prior to travel due to increased seasonal demand.
                  </p>
                </div>
              </article>
            </>
          )}
        </section>

        <div className="mt-8 flex justify-center pb-8">
          <button 
            onClick={() => navigate('/blog')}
            className="bg-[#f2f4f6] text-[#191c1e] font-['Inter'] text-[14px] px-6 py-3 rounded-[16px] hover:bg-[#e0e3e5] transition-colors shadow-sm flex items-center gap-2 border border-[#c6c6cd] cursor-pointer font-semibold"
          >
            <span>Explore All Blog Guides</span>
            <span className="material-symbols-outlined text-sm">east</span>
          </button>
        </div>
      </main>

      {/* BottomNavBar */}
      <nav className="fixed bottom-4 left-4 right-4 z-50 flex justify-around items-center h-16 px-4 bg-[#131b2e] shadow-xl rounded-full">
        {/* Home */}
        <button 
          onClick={() => navigate('/')}
          className="flex flex-col items-center justify-center text-[#7c839b] hover:text-[#fd761a] transition-all duration-300 cursor-pointer"
        >
          <span className="material-symbols-outlined">home</span>
          <span className="font-['Inter'] text-[12px] font-semibold mt-0.5">Home</span>
        </button>

        {/* Explore (Active) */}
        <button 
          onClick={() => navigate('/news')}
          className="flex flex-col items-center justify-center text-[#fd761a] scale-110 transition-all duration-300 cursor-pointer"
        >
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
            explore
          </span>
          <span className="font-['Inter'] text-[12px] font-bold mt-0.5">Explore</span>
        </button>

        {/* Assistant */}
        <button 
          onClick={handleWhatsApp}
          className="flex flex-col items-center justify-center text-[#7c839b] hover:text-[#fd761a] transition-all duration-300 cursor-pointer"
        >
          <span className="material-symbols-outlined">smart_toy</span>
          <span className="font-['Inter'] text-[12px] font-semibold mt-0.5">Assistant</span>
        </button>

        {/* Portal */}
        <button 
          onClick={() => navigate('/admin')}
          className="flex flex-col items-center justify-center text-[#7c839b] hover:text-[#fd761a] transition-all duration-300 cursor-pointer"
        >
          <span className="material-symbols-outlined">confirmation_number</span>
          <span className="font-['Inter'] text-[12px] font-semibold mt-0.5">Portal</span>
        </button>
      </nav>
    </div>
  );
}
