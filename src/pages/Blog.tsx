import React, { useEffect, useState } from 'react';
import { BookOpen, Calendar, Clock, ArrowRight, Tag } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { collection, query, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { BlogPost } from '@/src/types';
import { useDeviceView } from '@/src/context/DeviceViewContext';
import MobileBlogView from '@/src/components/mobile/MobileBlogView';
import { optimizeImageUrl } from '@/src/lib/utils';

export default function Blog() {
  const { isMobileView } = useDeviceView();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  if (isMobileView) {
    return <MobileBlogView />;
  }

  useEffect(() => {
    // We don't have an index for this collection yet, so we sort locally if needed,
    // or just rely on default order and sort in memory by date/id.
    const q = query(collection(db, 'blogs'));
    const unsub = onSnapshot(q, (snap) => {
      const fetchedPosts = snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as BlogPost[];
      // Sort by date (assuming date is a string format or timestamp, let's just reverse them for newest first)
      fetchedPosts.reverse();
      setPosts(fetchedPosts);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  return (
    <main className="min-h-screen pt-32 pb-20 px-4 bg-slate-50" aria-label="News and Articles">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">News & Articles</h1>
            <p className="text-slate-500 mt-3 max-w-2xl text-lg">Stay updated with the latest insights, announcements, and corporate news from Agility Travels.</p>
          </div>
        </div>
        
        {loading ? (
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
             {[1, 2, 3, 4, 5, 6].map(i => (
               <div key={i} className="animate-pulse bg-white rounded-[2rem] p-6 h-80" />
             ))}
           </div>
        ) : posts.length === 0 ? (
           <div className="text-center py-20 bg-white rounded-[2rem] shadow-sm">
             <BookOpen size={48} className="mx-auto text-slate-300 mb-4" />
             <h3 className="text-xl font-bold text-slate-900">No Articles Yet</h3>
             <p className="text-slate-500">Check back later for new updates.</p>
           </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {posts.map((post, index) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-[2rem] border border-slate-100 overflow-hidden shadow-sm hover:shadow-xl transition-all group flex flex-col h-full"
                >
                  {post.imageUrl && (
                    <div className="h-48 w-full overflow-hidden relative">
                      <img src={optimizeImageUrl(post.imageUrl, 600, 75)} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" decoding="async" />
                      <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest text-slate-900 shadow-sm">
                        {post.type}
                      </div>
                    </div>
                  )}
                  <div className="p-6 md:p-8 flex flex-col flex-grow">
                    <div className="flex justify-between items-center mb-4">
                      <span className="px-3 py-1 bg-orange-100 text-orange-600 rounded-full text-xs font-bold uppercase tracking-widest flex items-center gap-1">
                         <Tag size={12} /> {post.category}
                      </span>
                      <span className="text-slate-400 text-xs font-medium flex items-center gap-1"><Clock size={12} /> {post.readTime}</span>
                    </div>
                    <h2 className="text-2xl font-bold mb-3 text-slate-900 leading-tight group-hover:text-orange-500 transition-colors">{post.title}</h2>
                    <p className="text-slate-500 mb-6 text-sm flex-grow line-clamp-3">{post.excerpt}</p>
                    <div className="flex justify-between items-center pt-6 border-t border-slate-100 mt-auto">
                      <span className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase tracking-widest"><Calendar size={12} /> {post.date}</span>
                      <Link to={`/blog/${post.id}`} className="text-orange-500 hover:text-orange-600 flex items-center gap-1 font-bold text-sm bg-orange-50 px-4 py-2 rounded-xl transition-colors">
                        Read <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
        )}
      </div>
    </main>
  );
}
