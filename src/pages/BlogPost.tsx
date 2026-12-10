import React, { useEffect, useState } from 'react';
import { useParams, Navigate, Link } from 'react-router-dom';
import { Calendar, Clock, ArrowLeft, ArrowRight, Tag } from 'lucide-react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { BlogPost } from '@/src/types';
import { motion } from 'motion/react';
import { optimizeImageUrl } from '@/src/lib/utils';
import { buildArticleImageAlt } from '@/src/lib/storageSeo';
import { NeumorphicCornerContours } from '@/src/components/ui/NeumorphicDecor';

export default function BlogPostPage() {
  const { id } = useParams<{ id: string }>();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const fetchPost = async () => {
      const docRef = doc(db, 'blogs', id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = { id: docSnap.id, ...docSnap.data() } as BlogPost;
        setPost(data);

        const origin =
          typeof window !== 'undefined' && window.location?.origin
            ? window.location.origin
            : 'https://agilitytravels.com';
        const canonicalUrl = `${origin}/blog/${data.id}`;

        const title = data.seoTitle || `${data.title} | Agility Travels`;
        const rawDesc = data.seoDescription || data.excerpt || `Read ${data.title} on Agility Travels Lahore. Call 0315 425 6263 for custom Umrah & visa help.`;
        const description = rawDesc.length > 160 ? `${rawDesc.slice(0, 157)}...` : rawDesc;
        const keywords = data.seoKeywords || `${data.category}, travel, news, agility travels`;
        const ogImage = data.imageUrl || `${origin}/icon-512.jpg`;

        document.title = title;
        document.querySelector('meta[name="description"]')?.setAttribute('content', description);
        document.querySelector('meta[name="keywords"]')?.setAttribute('content', keywords);
        document.querySelector('meta[property="og:url"]')?.setAttribute('content', canonicalUrl);
        document.querySelector('meta[property="og:title"]')?.setAttribute('content', title);
        document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
        document.querySelector('meta[property="og:image"]')?.setAttribute('content', ogImage);
        document.querySelector('meta[property="og:type"]')?.setAttribute('content', 'article');
        document.querySelector('meta[name="twitter:url"]')?.setAttribute('content', canonicalUrl);
        document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', title);
        document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', description);
        document.querySelector('meta[name="twitter:image"]')?.setAttribute('content', ogImage);
        document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonicalUrl);

        const schema = {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: data.title,
          description: description,
          image: ogImage,
          datePublished: data.date,
          articleSection: data.category,
          author: {
            '@type': 'Organization',
            name: 'Agility Travels',
            url: origin
          },
          publisher: {
            '@type': 'Organization',
            name: 'Agility Travels',
            logo: {
              '@type': 'ImageObject',
              url: `${origin}/icon-512.jpg`
            }
          },
          mainEntityOfPage: canonicalUrl
        };

        let script = document.getElementById('blogposting-jsonld-schema') as HTMLScriptElement | null;
        if (!script) {
          script = document.createElement('script');
          script.id = 'blogposting-jsonld-schema';
          script.type = 'application/ld+json';
          document.head.appendChild(script);
        }
        script.textContent = JSON.stringify(schema);
      }
      setLoading(false);
    };
    fetchPost();
    return () => {
      document.getElementById('blogposting-jsonld-schema')?.remove();
    };
  }, [id]);

  if (loading) return (
    <div className="min-h-screen bg-[#E6ECF2] pt-32 pb-20 px-4 flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!post) return <Navigate to="/news" />;

  return (
    <div className="min-h-screen pt-24 md:pt-28 pb-16 md:pb-20 bg-[#E6ECF2] relative overflow-hidden">
      <NeumorphicCornerContours />
      <div className="max-w-4xl mx-auto px-4 relative z-10">
        <Link to="/news" className="inline-flex items-center text-[#1E293B] hover:text-orange-600 mb-8 font-extrabold text-xs neu-btn px-5 py-2.5">
          <ArrowLeft size={15} className="mr-2" /> Back to Articles
        </Link>

        {post.imageUrl && (
          <div className="neu-surface-lg p-3 mb-8">
            <div className="w-full h-72 md:h-[380px] rounded-[24px] overflow-hidden relative">
              <img
                src={optimizeImageUrl(post.imageUrl, 1000, 80)}
                alt={buildArticleImageAlt(post.title, post.category)}
                className="w-full h-full object-cover"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="neu-surface-lg p-8 md:p-14"
        >
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <span className="px-3.5 py-1.5 neu-inset-sm text-orange-600 rounded-full text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5">
              <Tag size={12} /> {post.category}
            </span>
            <span className="px-3.5 py-1.5 neu-btn text-[#1E293B] rounded-full text-xs font-extrabold uppercase tracking-wider">
              {post.type}
            </span>
          </div>

          <h1 className="text-3xl md:text-5xl font-extrabold mb-6 text-[#111827] leading-tight tracking-tight">{post.title}</h1>

          <div className="flex flex-wrap items-center gap-6 text-slate-500 text-xs font-extrabold uppercase tracking-widest mb-10 pb-8 border-b border-slate-300/60">
            <span className="flex items-center gap-2"><Calendar size={15} className="text-orange-500" /> {post.date}</span>
            <span className="flex items-center gap-2"><Clock size={15} className="text-orange-500" /> {post.readTime}</span>
          </div>

          <div
            className="prose prose-slate prose-lg max-w-none prose-headings:font-extrabold prose-headings:text-[#111827] prose-a:text-orange-600 hover:prose-a:text-orange-700 prose-img:rounded-3xl"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />
        </motion.div>

        <div className="mt-8 neu-dark-panel rounded-[2rem] p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-extrabold">Plan Your Trip With Our Experts</h2>
            <p className="text-slate-300 text-sm mt-1">
              Get tailored Umrah, Visa, or Tour pricing from our Lahore advisory team at 0315 425 6263.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/packages/all"
              className="neu-orange-btn px-6 py-3.5 rounded-full text-xs font-extrabold uppercase tracking-wider text-white inline-flex items-center gap-2"
            >
              <span>Browse Packages</span>
              <ArrowRight size={14} />
            </Link>
            <Link
              to="/contact"
              className="neu-dark-card hover:bg-white/10 px-6 py-3.5 rounded-full text-xs font-extrabold uppercase tracking-wider text-white"
            >
              Contact Desk
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
