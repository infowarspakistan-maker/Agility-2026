export function PackageSkeletonCard() {
  return (
    <div className="neu-surface rounded-[28px] overflow-hidden flex flex-col h-[430px] md:h-[465px] p-3 animate-pulse">
      <div className="relative h-56 w-full neu-inset rounded-[20px]" />

      <div className="p-5 flex-grow flex flex-col">
        <div className="flex justify-between items-center mb-4">
          <div className="h-6 w-24 neu-inset rounded-full" />
          <div className="h-6 w-16 neu-inset rounded-full" />
        </div>

        <div className="space-y-2.5 mb-4">
          <div className="h-6 w-3/4 neu-inset rounded-xl" />
          <div className="h-6 w-1/2 neu-inset rounded-xl" />
        </div>

        <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-300/50">
          <div className="h-7 w-28 neu-inset rounded-xl" />
          <div className="h-10 w-24 neu-inset rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function PackageDetailsSkeleton() {
  return (
    <div className="pt-28 pb-20 px-4 max-w-7xl mx-auto animate-pulse">
      <div className="h-9 w-36 neu-surface-sm rounded-full mb-8" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        <div className="lg:col-span-8">
          <div className="mb-8 space-y-4">
            <div className="h-4 w-40 neu-inset rounded-full" />
            <div className="h-12 w-full neu-inset rounded-2xl" />
            <div className="h-12 w-3/4 neu-inset rounded-2xl" />
            <div className="flex gap-4 mt-6">
              <div className="h-7 w-24 neu-inset rounded-full" />
              <div className="h-7 w-32 neu-inset rounded-full" />
            </div>
          </div>

          <div className="w-full h-96 neu-surface rounded-[28px] mb-10" />

          <div className="space-y-4">
            <div className="h-8 w-48 neu-inset rounded-xl mb-6" />
            <div className="h-4 w-full neu-inset rounded-md" />
            <div className="h-4 w-full neu-inset rounded-md" />
            <div className="h-4 w-5/6 neu-inset rounded-md" />
            <div className="h-4 w-4/6 neu-inset rounded-md" />
          </div>
        </div>

        <div className="lg:col-span-4">
          <div className="neu-surface-lg rounded-[28px] p-8 space-y-6">
            <div className="h-8 w-3/4 neu-inset rounded-xl" />
            <div className="h-12 w-full neu-inset rounded-xl" />

            <div className="space-y-4 pt-6 border-t border-slate-300/60">
              <div className="h-14 w-full neu-surface-sm rounded-2xl" />
              <div className="h-14 w-full neu-surface-sm rounded-2xl" />
            </div>

            <div className="h-12 w-full neu-inset rounded-full mt-8" />
          </div>
        </div>
      </div>
    </div>
  );
}
