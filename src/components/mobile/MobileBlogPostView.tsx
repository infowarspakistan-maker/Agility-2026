import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BlogPost } from '@/src/types';
import { optimizeImageUrl } from '@/src/lib/utils';

interface MobileBlogPostViewProps {
  post?: BlogPost | null;
}

export default function MobileBlogPostView({ post }: MobileBlogPostViewProps) {
  const navigate = useNavigate();

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: post?.title || 'The Ultimate Guide to 14-Day Umrah',
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  const defaultTitle = post?.title || "The Ultimate Guide to 14-Day Umrah: Preparation & Spiritual Journey";
  const defaultImage = optimizeImageUrl(post?.imageUrl || "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa", 800, 75);
  const defaultCategory = post?.category || "Umrah Guides";
  const defaultDate = post?.date || "Oct 12, 2024";
  const defaultReadTime = post?.readTime || "8 min read";

  return (
    <div className="bg-[#f7f9fb] text-[#191c1e] font-sans antialiased pb-[100px]">
      {/* Hero Section */}
      <main className="w-full max-w-4xl mx-auto">
        <div className="relative w-full h-[400px]">
          <img 
            className="w-full h-full object-cover" 
            alt={defaultTitle}
            src={defaultImage}
          />
          {/* Transparent Header Actions */}
          <div className="absolute top-0 left-0 right-0 p-5 flex justify-between items-center z-10 bg-gradient-to-b from-black/60 to-transparent">
            <button 
              onClick={() => navigate(-1)}
              className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/40 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined">arrow_back</span>
            </button>
            <button 
              onClick={handleShare}
              className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/40 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined">share</span>
            </button>
          </div>

          {/* Gradient Overlay for Text Readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#000000]/80 via-[#000000]/20 to-transparent flex items-end p-5 pb-8">
            <div className="w-full max-w-2xl text-white">
              <div className="flex items-center gap-2 mb-3 font-['Inter'] text-[12px] text-[#bec6e0] font-semibold">
                <span onClick={() => navigate('/')} className="cursor-pointer hover:underline">Home</span>
                <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                <span onClick={() => navigate('/blog')} className="cursor-pointer hover:underline">Guides</span>
                <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                <span>{defaultCategory}</span>
              </div>
              <h1 className="font-['Plus_Jakarta_Sans'] text-[24px] leading-[30px] font-extrabold text-white mb-3 tracking-[-0.03em]">
                {defaultTitle}
              </h1>
              <div className="flex items-center gap-4 text-[#bec6e0] font-['Inter'] text-[12px] font-semibold">
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px]">calendar_today</span> 
                  {defaultDate}
                </span>
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px]">schedule</span> 
                  {defaultReadTime}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Article Content */}
        <article className="p-5 bg-[#f7f9fb] -mt-5 relative z-20 rounded-t-[32px]">
          <div className="max-w-2xl mx-auto space-y-8">
            {post?.content ? (
              <div 
                className="prose prose-slate max-w-none font-['Inter'] text-[16px] leading-[24px] text-[#45464d]"
                dangerouslySetInnerHTML={{ __html: post.content }} 
              />
            ) : (
              <>
                <section className="space-y-4">
                  <p className="font-['Inter'] text-[16px] leading-[24px] text-[#45464d] font-medium">
                    {post?.excerpt || "Embarking on a 14-day Umrah journey is a profound spiritual undertaking. It requires not just physical preparation, but a deep centering of the soul. This comprehensive guide will walk you through everything you need to know to ensure your journey is seamless, allowing you to focus entirely on your spiritual connection."}
                  </p>
                  <p className="font-['Inter'] text-[16px] leading-[24px] text-[#45464d] font-medium">
                    From securing your visa to understanding the rituals and packing the essentials, we've compiled the expertise of seasoned travelers and scholars to provide you with a reliable roadmap for your sacred voyage.
                  </p>
                </section>

                <section className="space-y-4">
                  <h2 className="font-['Plus_Jakarta_Sans'] text-[24px] leading-[32px] font-bold text-black tracking-[-0.03em]">
                    1. Essential Preparation: Before You Leave
                  </h2>
                  <p className="font-['Inter'] text-[14px] leading-[20px] text-[#45464d]">
                    The weeks leading up to your departure are crucial. Ensuring all administrative and spiritual foundations are laid will dictate the tone of your trip.
                  </p>
                  <ul className="list-none space-y-3 mt-4">
                    <li className="flex items-start gap-3">
                      <span className="material-symbols-outlined text-[#9d4300] mt-1">check_circle</span>
                      <div className="font-['Inter'] text-[14px] text-[#45464d]">
                        <strong className="text-[#191c1e]">Visa Processing:</strong> Ensure your Umrah visa is approved well in advance. Keep digital and physical copies of all travel documents.
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="material-symbols-outlined text-[#9d4300] mt-1">check_circle</span>
                      <div className="font-['Inter'] text-[14px] text-[#45464d]">
                        <strong className="text-[#191c1e]">Vaccinations:</strong> Complete any mandatory health requirements specified by the Saudi Ministry of Health.
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="material-symbols-outlined text-[#9d4300] mt-1">check_circle</span>
                      <div className="font-['Inter'] text-[14px] text-[#45464d]">
                        <strong className="text-[#191c1e]">Spiritual Readiness:</strong> Begin reciting daily prayers (Duas) and familiarize yourself with the specific rites of Umrah.
                      </div>
                    </li>
                  </ul>
                </section>

                {/* Inline Image */}
                <figure className="w-full rounded-[24px] overflow-hidden shadow-sm">
                  <img 
                    className="w-full h-64 object-cover" 
                    alt="Packing essentials"
                    src="https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=800&auto=format&fit=crop" 
                  />
                  <figcaption className="text-center mt-3 font-['Inter'] text-[12px] font-semibold text-[#45464d]">
                    Packing essentials for a comfortable spiritual journey.
                  </figcaption>
                </figure>

                <section className="space-y-4">
                  <h2 className="font-['Plus_Jakarta_Sans'] text-[24px] leading-[32px] font-bold text-black tracking-[-0.03em]">
                    2. The 14-Day Itinerary Overview
                  </h2>
                  <div className="bg-[#f2f4f6] p-6 rounded-[24px] border border-[#e0e3e5]">
                    <div className="space-y-4">
                      <div className="flex gap-4 items-start">
                        <div className="w-12 h-12 rounded-full bg-[#fd761a] text-[#5c2400] flex items-center justify-center font-['Plus_Jakarta_Sans'] text-[18px] font-bold shrink-0">
                          1-4
                        </div>
                        <div>
                          <h3 className="font-['Plus_Jakarta_Sans'] text-[18px] font-bold text-black">Medina: The City of the Prophet</h3>
                          <p className="font-['Inter'] text-[14px] text-[#45464d] mt-1">
                            Spend your first days in tranquility, visiting Al-Masjid an-Nabawi and preparing your heart for Mecca.
                          </p>
                        </div>
                      </div>

                      <div className="w-px h-8 bg-[#c6c6cd] ml-6"></div>

                      <div className="flex gap-4 items-start">
                        <div className="w-12 h-12 rounded-full bg-[#fd761a] text-[#5c2400] flex items-center justify-center font-['Plus_Jakarta_Sans'] text-[18px] font-bold shrink-0">
                          5-10
                        </div>
                        <div>
                          <h3 className="font-['Plus_Jakarta_Sans'] text-[18px] font-bold text-black">Mecca: Performing Umrah</h3>
                          <p className="font-['Inter'] text-[14px] text-[#45464d] mt-1">
                            Travel to Mecca in a state of Ihram. Perform Tawaf and Sa'i. Dedicate these days to intensive prayer and reflection near the Kaaba.
                          </p>
                        </div>
                      </div>

                      <div className="w-px h-8 bg-[#c6c6cd] ml-6"></div>

                      <div className="flex gap-4 items-start">
                        <div className="w-12 h-12 rounded-full bg-[#fd761a] text-[#5c2400] flex items-center justify-center font-['Plus_Jakarta_Sans'] text-[18px] font-bold shrink-0">
                          11-14
                        </div>
                        <div>
                          <h3 className="font-['Plus_Jakarta_Sans'] text-[18px] font-bold text-black">Ziyarat & Departure</h3>
                          <p className="font-['Inter'] text-[14px] text-[#45464d] mt-1">
                            Visit historical sites around Mecca, perform farewell rituals, and prepare for a peaceful journey home.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              </>
            )}

            {/* Author Bio */}
            <div className="mt-8 pt-8 border-t border-[#e0e3e5] flex items-center gap-4 bg-[#f2f4f6] p-6 rounded-[24px]">
              <img 
                className="w-16 h-16 rounded-full object-cover" 
                alt="Tariq Rahman"
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop" 
              />
              <div>
                <h4 className="font-['Plus_Jakarta_Sans'] text-[18px] font-bold text-black">By Tariq Rahman</h4>
                <p className="font-['Inter'] text-[14px] text-[#45464d]">Senior Travel Consultant & Pilgrimage Expert at Agility Travels.</p>
              </div>
            </div>
          </div>
        </article>

        {/* Recommended Packages Carousel */}
        <section className="mt-8 mb-8 bg-[#f7f9fb] py-6 overflow-hidden">
          <div className="max-w-4xl mx-auto px-5">
            <div className="flex justify-between items-end mb-6">
              <h2 className="font-['Plus_Jakarta_Sans'] text-[24px] font-bold text-black tracking-[-0.03em]">Recommended for You</h2>
              <button 
                onClick={() => navigate('/packages/umrah')}
                className="font-['Inter'] text-[12px] font-semibold text-[#9d4300] hover:text-[#5c2400] transition-colors cursor-pointer"
              >
                View All
              </button>
            </div>

            {/* Horizontal Scroll Container */}
            <div className="flex overflow-x-auto gap-4 pb-4 -mx-5 px-5 snap-x hide-scrollbar">
              {/* Package Card 1 */}
              <div 
                onClick={() => navigate('/packages/umrah')}
                className="min-w-[280px] w-[280px] bg-white rounded-[24px] border border-[#e0e3e5] shadow-sm snap-start overflow-hidden group hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="h-40 relative">
                  <img 
                    className="w-full h-full object-cover" 
                    alt="14-Day Luxury Umrah"
                    src="https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=600&auto=format&fit=crop" 
                  />
                  <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full font-['Inter'] text-[12px] font-semibold text-black flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">star</span> Premium
                  </div>
                </div>
                <div className="p-4 bg-[#131b2e]">
                  <h3 className="font-['Plus_Jakarta_Sans'] text-[18px] font-bold text-white mb-1">14-Day Luxury Umrah</h3>
                  <p className="font-['Inter'] text-[14px] text-[#7c839b] mb-4">5-Star stays in Makkah & Madinah</p>
                  <div className="flex justify-between items-center">
                    <span className="font-['Plus_Jakarta_Sans'] text-[18px] font-bold text-[#ffb690]">From $2,499</span>
                    <button className="w-10 h-10 rounded-full bg-[#9d4300] flex items-center justify-center text-white hover:bg-[#fd761a] transition-colors shadow-sm">
                      <span className="material-symbols-outlined">arrow_forward</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Package Card 2 */}
              <div 
                onClick={() => navigate('/packages/umrah')}
                className="min-w-[280px] w-[280px] bg-white rounded-[24px] border border-[#e0e3e5] shadow-sm snap-start overflow-hidden group hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="h-40 relative">
                  <img 
                    className="w-full h-full object-cover" 
                    alt="10-Day Essential Umrah"
                    src="https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=600&auto=format&fit=crop" 
                  />
                </div>
                <div className="p-4 bg-[#131b2e]">
                  <h3 className="font-['Plus_Jakarta_Sans'] text-[18px] font-bold text-white mb-1">10-Day Essential Umrah</h3>
                  <p className="font-['Inter'] text-[14px] text-[#7c839b] mb-4">Guided group experience</p>
                  <div className="flex justify-between items-center">
                    <span className="font-['Plus_Jakarta_Sans'] text-[18px] font-bold text-[#ffb690]">From $1,850</span>
                    <button className="w-10 h-10 rounded-full bg-[#9d4300] flex items-center justify-center text-white hover:bg-[#fd761a] transition-colors shadow-sm">
                      <span className="material-symbols-outlined">arrow_forward</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
