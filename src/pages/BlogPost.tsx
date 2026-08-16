import React, { useEffect, useState } from 'react';
import { useParams, Navigate, Link } from 'react-router-dom';
import { Calendar, Clock, ArrowLeft, Tag } from 'lucide-react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { BlogPost } from '@/src/types';
import { motion } from 'motion/react';
import { useDeviceView } from '@/src/context/DeviceViewContext';
import MobileBlogPostView from '@/src/components/mobile/MobileBlogPostView';
import { optimizeImageUrl } from '@/src/lib/utils';

export default function BlogPostPage() {
  const { isMobileView } = useDeviceView();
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
        
        // Dynamic SEO Update
        const title = data.seoTitle || `${data.title} | Agility Travels`;
        const description = data.seoDescription || data.excerpt;
        const keywords = data.seoKeywords || `${data.category}, travel, news, agility travels`;
        
        document.title = title;
        document.querySelector('meta[name="description"]')?.setAttribute('content', description);
        document.querySelector('meta[name="keywords"]')?.setAttribute('content', keywords);
        document.querySelector('meta[property="og:title"]')?.setAttribute('content', title);
        document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
        if (data.imageUrl) {
            document.querySelector('meta[property="og:image"]')?.setAttribute('content', data.imageUrl);
        }
      }
      setLoading(false);
    };
    fetchPost();
  }, [id]);

  if (loading) return (
    <div className="min-h-screen pt-32 pb-20 px-4 flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
  
  if (isMobileView) return <MobileBlogPostView post={post} />;

  if (!post) return <Navigate to="/news" />;

  return (
    <div className="min-h-screen pt-28 pb-20 bg-slate-50">
      {post.imageUrl && (
        <div className="w-full h-80 md:h-[400px] relative overflow-hidden mb-12">
          <img src={optimizeImageUrl(post.imageUrl, 1000, 80)} alt={post.title} className="w-full h-full object-cover" loading="lazy" decoding="async" />
          <div className="absolute inset-0 bg-slate-900/40 mix-blend-multiply" />
        </div>
      )}
      
      <div className="max-w-3xl mx-auto px-4 relative">
        <Link to="/news" className="inline-flex items-center text-slate-500 hover:text-orange-500 mb-8 font-bold text-sm bg-white px-4 py-2 rounded-xl shadow-sm transition-colors border border-slate-100">
          <ArrowLeft size={16} className="mr-2" /> Back to Articles
        </Link>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[3rem] p-8 md:p-14 shadow-sm border border-slate-100 -mt-24 relative z-10"
        >
          <div className="flex flex-wrap items-center gap-4 mb-6">
            <span className="px-3 py-1 bg-orange-100 text-orange-600 rounded-full text-xs font-bold uppercase tracking-widest flex items-center gap-1">
               <Tag size={12} /> {post.category}
            </span>
            <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-bold uppercase tracking-widest">
               {post.type}
            </span>
          </div>
          
          <h1 className="text-4xl md:text-5xl font-black mb-8 text-slate-900 leading-tight tracking-tight">{post.title}</h1>
          
          <div className="flex flex-wrap items-center gap-6 text-slate-400 text-sm font-bold uppercase tracking-widest mb-12 pb-8 border-b border-slate-100">
              <span className="flex items-center gap-2"><Calendar size={16} /> {post.date}</span>
              <span className="flex items-center gap-2"><Clock size={16} /> {post.readTime}</span>
          </div>
          
          {/* Prose wrapper for styling rich text */}
          <div className="prose prose-slate prose-lg max-w-none prose-headings:font-black prose-a:text-orange-500 hover:prose-a:text-orange-600 prose-img:rounded-3xl" dangerouslySetInnerHTML={{ __html: post.content }} />
        </motion.div>
      </div>
    </div>
  );
}
