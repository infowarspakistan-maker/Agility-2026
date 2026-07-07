const fs = require('fs');

let content = fs.readFileSync('src/pages/Admin.tsx', 'utf8');
const replacement = `
    {isEditingBlog && currentBlog && (
       <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          <div className="bg-white rounded-[2.5rem] p-8 md:p-12 w-full max-w-4xl max-h-[95vh] overflow-y-auto shadow-2xl relative my-auto">
             <button onClick={() => setIsEditingBlog(false)} className="absolute top-8 right-8 p-3 bg-slate-100 rounded-full hover:bg-slate-200 transition-colors">
               <X size={20} className="text-slate-600" />
             </button>
             <h2 className="text-3xl font-black mb-8 text-slate-900 flex items-center gap-3">
               <BookOpen className="text-orange-500" size={28} />
               {currentBlog.id ? 'Edit Content Post' : 'Create Content Post'}
             </h2>
             
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
               <div className="lg:col-span-2 space-y-5">
                 <div>
                   <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Title</label>
                   <input type="text" placeholder="Enter post title" value={currentBlog.title || ''} onChange={e => setCurrentBlog({...currentBlog, title: e.target.value})} className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all font-medium text-slate-900" />
                 </div>
                 
                 <div>
                   <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Short Excerpt</label>
                   <textarea placeholder="Brief summary of the post..." value={currentBlog.excerpt || ''} onChange={e => setCurrentBlog({...currentBlog, excerpt: e.target.value})} className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all font-medium text-slate-900 h-24 resize-none" />
                 </div>
                 
                 <div>
                   <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Content Body</label>
                   <div className="h-96 rounded-2xl overflow-hidden border border-slate-100">
                     <RichTextEditor value={currentBlog.content || ''} onChange={value => setCurrentBlog({...currentBlog, content: value})} className="h-full border-0" />
                   </div>
                 </div>
               </div>
               
               <div className="space-y-6 bg-slate-50 p-6 rounded-[2rem] border border-slate-100 h-fit">
                 <div className="space-y-4">
                   <h3 className="text-sm font-black uppercase tracking-widest text-slate-900 mb-4 flex items-center gap-2"><Sparkles size={16} className="text-orange-500"/> SEO & Meta</h3>
                   
                   <div>
                     <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Content Type</label>
                     <select value={currentBlog.type || 'blog'} onChange={e => setCurrentBlog({...currentBlog, type: e.target.value as 'blog' | 'news'})} className="w-full p-3.5 bg-white rounded-xl border border-slate-200 font-medium text-slate-700">
                       <option value="blog">Blog Post</option>
                       <option value="news">News Article</option>
                     </select>
                   </div>
                   
                   <div>
                     <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Category</label>
                     <input type="text" placeholder="e.g. Travel, Corporate, Umrah" value={currentBlog.category || ''} onChange={e => setCurrentBlog({...currentBlog, category: e.target.value})} className="w-full p-3.5 bg-white rounded-xl border border-slate-200 font-medium text-slate-700" />
                   </div>
                   
                   <div>
                     <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Cover Image URL</label>
                     <input type="text" placeholder="https://..." value={currentBlog.imageUrl || ''} onChange={e => setCurrentBlog({...currentBlog, imageUrl: e.target.value})} className="w-full p-3.5 bg-white rounded-xl border border-slate-200 font-medium text-slate-700 text-sm" />
                   </div>
                   
                   <div className="pt-4 border-t border-slate-200">
                     <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">SEO Title</label>
                     <input type="text" placeholder="Optimal SEO Title" value={currentBlog.seoTitle || ''} onChange={e => setCurrentBlog({...currentBlog, seoTitle: e.target.value})} className="w-full p-3.5 bg-white rounded-xl border border-slate-200 font-medium text-slate-700 text-sm" />
                   </div>
                   
                   <div>
                     <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">SEO Keywords</label>
                     <input type="text" placeholder="travel, umrah, news..." value={currentBlog.seoKeywords || ''} onChange={e => setCurrentBlog({...currentBlog, seoKeywords: e.target.value})} className="w-full p-3.5 bg-white rounded-xl border border-slate-200 font-medium text-slate-700 text-sm" />
                   </div>
                 </div>
               </div>
             </div>
             
             <div className="flex gap-4 justify-end mt-10 pt-6 border-t border-slate-100">
                <button onClick={() => setIsEditingBlog(false)} className="px-8 py-4 rounded-2xl bg-slate-100 text-slate-600 font-bold hover:bg-slate-200 transition-colors">Cancel</button>
                <button onClick={handleSaveBlog} className="px-8 py-4 rounded-2xl bg-slate-900 text-white font-bold hover:bg-orange-500 transition-colors shadow-xl shadow-slate-900/20 flex items-center gap-2">
                  <Save size={18} />
                  <span>Publish Content</span>
                </button>
             </div>
          </div>
       </div>
    )}
    </div>
    </div>
  );
}`;

content = content.replace(/{isEditingBlog && currentBlog && \([\s\S]*?\)\}[\s]*<\/div>[\s]*<\/div>[\s]*\);/m, replacement);
fs.writeFileSync('src/pages/Admin.tsx', content);
