import { cn } from '@/src/lib/utils';

export function PackageSkeletonCard() {
  return (
    <div className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm flex flex-col h-full animate-pulse">
      {/* Image Skeleton */}
      <div className="relative h-60 w-full bg-slate-200" />
      
      {/* Content Skeleton */}
      <div className="p-6 flex-grow flex flex-col">
        {/* Category & Badge */}
        <div className="flex justify-between items-center mb-4">
          <div className="h-6 w-24 bg-slate-200 rounded-full" />
          <div className="h-6 w-16 bg-slate-200 rounded-full" />
        </div>
        
        {/* Title */}
        <div className="space-y-2 mb-4">
          <div className="h-6 w-3/4 bg-slate-200 rounded-lg" />
          <div className="h-6 w-1/2 bg-slate-200 rounded-lg" />
        </div>
        
        {/* Features Row */}
        <div className="flex gap-4 mt-auto pt-6 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-slate-200 rounded-full" />
            <div className="w-12 h-4 bg-slate-200 rounded-md" />
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-slate-200 rounded-full" />
            <div className="w-16 h-4 bg-slate-200 rounded-md" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function PackageDetailsSkeleton() {
  return (
    <div className="pt-32 pb-20 px-4 max-w-7xl mx-auto animate-pulse">
      <div className="h-5 w-32 bg-slate-200 rounded-md mb-8" />
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Left Column */}
        <div className="lg:col-span-8">
          <div className="mb-8 space-y-4">
            <div className="h-4 w-40 bg-slate-200 rounded-full" />
            <div className="h-12 w-full bg-slate-200 rounded-xl" />
            <div className="h-12 w-3/4 bg-slate-200 rounded-xl" />
            <div className="flex gap-4 mt-6">
               <div className="h-6 w-24 bg-slate-200 rounded-full" />
               <div className="h-6 w-32 bg-slate-200 rounded-full" />
            </div>
          </div>
          
          <div className="w-full h-96 bg-slate-200 rounded-3xl mb-12" />
          
          <div className="space-y-4">
            <div className="h-8 w-48 bg-slate-200 rounded-xl mb-6" />
            <div className="h-4 w-full bg-slate-200 rounded-md" />
            <div className="h-4 w-full bg-slate-200 rounded-md" />
            <div className="h-4 w-5/6 bg-slate-200 rounded-md" />
            <div className="h-4 w-4/6 bg-slate-200 rounded-md" />
          </div>
        </div>
        
        {/* Right Column / Sticky Sidebar */}
        <div className="lg:col-span-4">
           <div className="bg-slate-50 border border-slate-100 rounded-3xl p-8 space-y-6">
             <div className="h-8 w-3/4 bg-slate-200 rounded-xl" />
             <div className="h-12 w-full bg-slate-200 rounded-xl" />
             
             <div className="space-y-4 pt-6 border-t border-slate-200">
               <div className="flex justify-between">
                 <div className="h-4 w-20 bg-slate-200 rounded-md" />
                 <div className="h-4 w-24 bg-slate-200 rounded-md" />
               </div>
               <div className="flex justify-between">
                 <div className="h-4 w-16 bg-slate-200 rounded-md" />
                 <div className="h-4 w-24 bg-slate-200 rounded-md" />
               </div>
             </div>
             
             <div className="h-14 w-full bg-slate-300 rounded-2xl mt-8" />
           </div>
        </div>
      </div>
    </div>
  );
}
