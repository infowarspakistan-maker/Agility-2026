import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BlogPost } from '@/src/types';
import { optimizeImageUrl } from '@/src/lib/utils';
import { useToast } from '@/src/components/layout/ToastContext';
import { NeumorphicCornerContours } from '@/src/components/ui/NeumorphicDecor';

interface MobileBlogPostViewProps {
  post?: BlogPost | null;
}

export default function MobileBlogPostView({ post }: MobileBlogPostViewProps) {
  const navigate = useNavigate();
  const toast = useToast();

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: post?.title || 'The Ultimate Guide to 14-Day Umrah',
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
    }
  };

  const defaultTitle = post?.title || "The Ultimate Guide to 14-Day Umrah: Preparation & Spiritual Journey";
  const defaultImage = optimizeImageUrl(post?.imageUrl || "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa", 800, 75);
  const defaultCategory = post?.category || "Umrah Guides";
  const defaultDate = post?.date || "Oct 12, 2024";
  const defaultReadTime = post?.readTime || "8 min read";

  return (
    <div className="bg-[#E6ECF2] text-[#111827] font-sans antialiased pb-24 min-h-screen relative overflow-x-hidden">
      <NeumorphicCornerContours />

      {/* Hero Section */}
      <main className="w-full max-w-4xl mx-auto relative z-10">
        <div className="relative w-full h-[380px]">
          <img
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
            alt={defaultTitle}
            src={defaultImage}
          />
          {/* Transparent Header Actions */}
          <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-10 bg-gradient-to-b from-[#0F172A]/70 to-transparent">
            <button
              onClick={() => navigate(-1)}
              className="w-11 h-11 rounded-full bg-[#0F172A]/70 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-[#0F172A] transition-colors cursor-pointer"
              aria-label="Go back"
            >
              <span className="material-symbols-outlined">arrow_back</span>
            </button>
            <button
              onClick={handleShare}
              className="w-11 h-11 rounded-full bg-[#0F172A]/70 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-[#0F172A] transition-colors cursor-pointer"
              aria-label="Share post"
            >
              <span className="material-symbols-outlined">share</span>
            </button>
          </div>

          {/* Gradient Overlay for Text Readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/95 via-[#0F172A]/35 to-transparent flex items-end p-5 pb-10">
            <div className="w-full max-w-2xl text-white">
              <div className="flex items-center gap-2 mb-3 font-['Inter'] text-[12px] text-slate-300 font-semibold flex-wrap">
                <span onClick={() => navigate('/')} className="cursor-pointer hover:underline">Home</span>
                <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                <span onClick={() => navigate('/blog')} className="cursor-pointer hover:underline">Guides</span>
                <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                <span className="text-[#FB923C]">{defaultCategory}</span>
              </div>
              <h1 className="font-['Plus_Jakarta_Sans'] text-[24px] leading-[30px] font-extrabold text-white mb-3 tracking-[-0.02em]">
                {defaultTitle}
              </h1>
              <div className="flex items-center gap-4 text-slate-300 font-['Inter'] text-[12px] font-semibold">
                <span className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-[#FB923C]">calendar_today</span>
                  {defaultDate}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-[#FB923C]">schedule</span>
                  {defaultReadTime}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Article Content */}
        <article className="p-5 bg-[#E6ECF2] -mt-5 relative z-20 rounded-t-[32px]">
          <div className="max-w-2xl mx-auto space-y-8">
            <div className="neu-surface-lg rounded-[28px] p-6 space-y-6">
              {post?.content ? (
                <div
                  className="prose prose-slate max-w-none font-['Inter'] text-[15px] leading-[24px] text-[#1E293B]"
                  dangerouslySetInnerHTML={{ __html: post.content }}
                />
              ) : (
                <>
                  <section className="space-y-4">
                    <p className="font-['Inter'] text-[15px] leading-[24px] text-[#475569] font-medium">
                      {post?.excerpt || "Embarking on a 14-day Umrah journey is a profound spiritual undertaking. It requires not just physical preparation, but a deep centering of the soul. This comprehensive guide will walk you through everything you need to know to ensure your journey is seamless, allowing you to focus entirely on your spiritual connection."}
                    </p>
                    <p className="font-['Inter'] text-[15px] leading-[24px] text-[#475569] font-medium">
                      From securing your visa to understanding the rituals and packing the essentials, we've compiled the expertise of seasoned travelers and scholars to provide you with a reliable roadmap for your sacred voyage.
                    </p>
                  </section>

                  <section className="space-y-4">
                    <h2 className="font-['Plus_Jakarta_Sans'] text-[22px] leading-[28px] font-bold text-[#111827] tracking-[-0.02em]">
                      1. Essential Preparation: Before You Leave
                    </h2>
                    <p className="font-['Inter'] text-[14px] leading-[20px] text-[#475569]">
                      The weeks leading up to your departure are crucial. Ensuring all administrative and spiritual foundations are laid will dictate the tone of your trip.
                    </p>
                    <ul className="list-none space-y-3 mt-4">
                      <li className="flex items-start gap-3">
                        <span className="material-symbols-outlined text-[#EA580C] mt-0.5">check_circle</span>
                        <div className="font-['Inter'] text-[14px] text-[#475569]">
                          <strong className="text-[#111827]">Visa Processing:</strong> Ensure your Umrah visa is approved well in advance. Keep digital and physical copies of all travel documents.
                        </div>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="material-symbols-outlined text-[#EA580C] mt-0.5">check_circle</span>
                        <div className="font-['Inter'] text-[14px] text-[#475569]">
                          <strong className="text-[#111827]">Vaccinations:</strong> Complete any mandatory health requirements specified by the Saudi Ministry of Health.
                        </div>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="material-symbols-outlined text-[#EA580C] mt-0.5">check_circle</span>
                        <div className="font-['Inter'] text-[14px] text-[#475569]">
                          <strong className="text-[#111827]">Spiritual Readiness:</strong> Begin reciting daily prayers (Duas) and familiarize yourself with the specific rites of Umrah.
                        </div>
                      </li>
                    </ul>
                  </section>

                  {/* Inline Image */}
                  <figure className="w-full rounded-[22px] overflow-hidden neu-inset p-1.5">
                    <img
                      className="w-full h-56 object-cover rounded-[18px]"
                      referrerPolicy="no-referrer"
                      alt="Packing essentials"
                      src="https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=800&auto=format&fit=crop"
                    />
                    <figcaption className="text-center py-2.5 font-['Inter'] text-[12px] font-semibold text-[#475569]">
                      Packing essentials for a comfortable spiritual journey.
                    </figcaption>
                  </figure>

                  <section className="space-y-4">
                    <h2 className="font-['Plus_Jakarta_Sans'] text-[22px] leading-[28px] font-bold text-[#111827] tracking-[-0.02em]">
                      2. The 14-Day Itinerary Overview
                    </h2>
                    <div className="neu-inset p-5 rounded-[22px]">
                      <div className="space-y-4">
                        <div className="flex gap-4 items-start">
                          <div className="w-11 h-11 rounded-full neu-orange-btn text-white flex items-center justify-center font-['Plus_Jakarta_Sans'] text-[14px] font-bold shrink-0">
                            1-4
                          </div>
                          <div>
                            <h3 className="font-['Plus_Jakarta_Sans'] text-[16px] font-bold text-[#111827]">Medina: The City of the Prophet</h3>
                            <p className="font-['Inter'] text-[13px] text-[#475569] mt-1">
                              Spend your first days in tranquility, visiting Al-Masjid an-Nabawi and preparing your heart for Mecca.
                            </p>
                          </div>
                        </div>

                        <div className="w-px h-6 bg-slate-300 ml-5" />

                        <div className="flex gap-4 items-start">
                          <div className="w-11 h-11 rounded-full neu-orange-btn text-white flex items-center justify-center font-['Plus_Jakarta_Sans'] text-[14px] font-bold shrink-0">
                            5-10
                          </div>
                          <div>
                            <h3 className="font-['Plus_Jakarta_Sans'] text-[16px] font-bold text-[#111827]">Mecca: Performing Umrah</h3>
                            <p className="font-['Inter'] text-[13px] text-[#475569] mt-1">
                              Travel to Mecca in a state of Ihram. Perform Tawaf and Sa'i. Dedicate these days to intensive prayer and reflection near the Kaaba.
                            </p>
                          </div>
                        </div>

                        <div className="w-px h-6 bg-slate-300 ml-5" />

                        <div className="flex gap-4 items-start">
                          <div className="w-11 h-11 rounded-full neu-orange-btn text-white flex items-center justify-center font-['Plus_Jakarta_Sans'] text-[14px] font-bold shrink-0">
                            11-14
                          </div>
                          <div>
                            <h3 className="font-['Plus_Jakarta_Sans'] text-[16px] font-bold text-[#111827]">Ziyarat & Departure</h3>
                            <p className="font-['Inter'] text-[13px] text-[#475569] mt-1">
                              Visit historical sites around Mecca, perform farewell rituals, and prepare for a peaceful journey home.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>
                </>
              )}
            </div>

            {/* Author Bio */}
            <div className="flex items-center gap-4 neu-surface p-5 rounded-[24px]">
              <img
                className="w-14 h-14 rounded-full object-cover border-2 border-white"
                referrerPolicy="no-referrer"
                alt="Tariq Rahman"
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop"
              />
              <div>
                <h4 className="font-['Plus_Jakarta_Sans'] text-[16px] font-bold text-[#111827]">By Tariq Rahman</h4>
                <p className="font-['Inter'] text-[13px] text-[#475569]">Senior Travel Consultant & Pilgrimage Expert at Agility Travels.</p>
              </div>
            </div>
          </div>
        </article>

        {/* Recommended Packages Carousel */}
        <section className="mt-4 mb-8 py-4 overflow-hidden">
          <div className="max-w-4xl mx-auto px-5">
            <div className="flex justify-between items-end mb-5">
              <h2 className="font-['Plus_Jakarta_Sans'] text-[22px] font-bold text-[#111827] tracking-[-0.02em]">Recommended for You</h2>
              <button
                onClick={() => navigate('/packages/umrah')}
                className="font-['Inter'] text-[12px] font-bold text-[#C2410C] hover:underline cursor-pointer"
              >
                View All
              </button>
            </div>

            {/* Horizontal Scroll Container */}
            <div className="flex overflow-x-auto gap-4 pb-4 -mx-5 px-5 snap-x no-scrollbar">
              {/* Package Card 1 */}
              <div
                onClick={() => navigate('/packages/umrah')}
                className="min-w-[275px] w-[275px] neu-surface rounded-[26px] p-1.5 snap-start group cursor-pointer"
              >
                <div className="rounded-[20px] overflow-hidden bg-[#0F172A]">
                  <div className="h-36 relative">
                    <img
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                      alt="14-Day Luxury Umrah"
                      src="https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=600&auto=format&fit=crop"
                    />
                    <div className="absolute top-3 left-3 bg-[#0F172A]/85 backdrop-blur-sm border border-white/15 px-3 py-1 rounded-full font-['Inter'] text-[11px] font-bold text-white flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px] text-[#FB923C]">star</span> Premium
                    </div>
                  </div>
                  <div className="p-4 neu-dark-panel border-0 shadow-none">
                    <h3 className="font-['Plus_Jakarta_Sans'] text-[16px] font-bold text-white mb-1">14-Day Luxury Umrah</h3>
                    <p className="font-['Inter'] text-[12px] text-slate-300 mb-4">5-Star stays in Makkah & Madinah</p>
                    <div className="flex justify-between items-center">
                      <span className="font-['Plus_Jakarta_Sans'] text-[17px] font-bold text-[#FB923C] tabular-nums">From $2,499</span>
                      <button
                        aria-label="Explore 14-Day Luxury Umrah"
                        className="w-11 h-11 rounded-full neu-orange-btn flex items-center justify-center text-white"
                      >
                        <span className="material-symbols-outlined">arrow_forward</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Package Card 2 */}
              <div
                onClick={() => navigate('/packages/umrah')}
                className="min-w-[275px] w-[275px] neu-surface rounded-[26px] p-1.5 snap-start group cursor-pointer"
              >
                <div className="rounded-[20px] overflow-hidden bg-[#0F172A]">
                  <div className="h-36 relative">
                    <img
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                      alt="10-Day Essential Umrah"
                      src="https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=600&auto=format&fit=crop"
                    />
                  </div>
                  <div className="p-4 neu-dark-panel border-0 shadow-none">
                    <h3 className="font-['Plus_Jakarta_Sans'] text-[16px] font-bold text-white mb-1">10-Day Essential Umrah</h3>
                    <p className="font-['Inter'] text-[12px] text-slate-300 mb-4">Guided group experience</p>
                    <div className="flex justify-between items-center">
                      <span className="font-['Plus_Jakarta_Sans'] text-[17px] font-bold text-[#FB923C] tabular-nums">From $1,850</span>
                      <button
                        aria-label="Explore 10-Day Essential Umrah"
                        className="w-11 h-11 rounded-full neu-orange-btn flex items-center justify-center text-white"
                      >
                        <span className="material-symbols-outlined">arrow_forward</span>
                      </button>
                    </div>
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
