const fs = require('fs');
let content = fs.readFileSync('src/components/PackageCard.tsx', 'utf8');

// Replace standard button with GlassButton
if (!content.includes('import { GlassButton } from')) {
    content = content.replace("import { TravelPackage } from '@/src/types';", "import { TravelPackage } from '@/src/types';\nimport { GlassButton } from '@/src/components/ui/GlassButton';");
}

content = content.replace(
    /<div \s*className="py-3 px-6 bg-white text-slate-900 rounded-2xl text-\[10px\] md:text-xs font-black uppercase tracking-widest transition-all duration-300 group-hover:bg-orange-500 group-hover:text-white flex items-center justify-center gap-2"\s*>\s*<span>Reserve<\/span>\s*<\/div>/g,
    `<GlassButton as="div" className="pointer-events-none">\n            Reserve\n          </GlassButton>`
);

// Add border and more shadow to the card container
content = content.replace(
    'className="group relative flex flex-col w-full h-[450px] md:h-[500px] rounded-[32px] overflow-hidden bg-slate-900 shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 cursor-pointer isolate flex-shrink-0"',
    'className="group relative flex flex-col w-full h-[450px] md:h-[500px] rounded-[32px] overflow-hidden bg-slate-900 shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.4)] border border-white/5 hover:border-white/20 transition-all duration-500 hover:-translate-y-2 cursor-pointer isolate flex-shrink-0"'
);

// Add the second image logic
const singleImageStr = `<img loading="lazy" decoding="async"\n        src={optimizeImageUrl(pkg.images?.[0] || 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=800&auto=format&fit=crop', 600, 75)}\n        alt={pkg.title}\n        className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"\n      />`;

const multipleImagesStr = `
      {/* Background Images with Swap Effect */}
      <div className="absolute inset-0 w-full h-full overflow-hidden bg-slate-900">
        <img loading="lazy" decoding="async"
          src={optimizeImageUrl(pkg.images?.[0] || 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=800&auto=format&fit=crop', 600, 75)}
          alt={pkg.title}
          className={\`absolute inset-0 w-full h-full object-cover transition-all duration-[1.5s] ease-in-out group-hover:scale-110 \${pkg.images && pkg.images.length > 1 ? 'group-hover:opacity-0' : ''}\`}
        />
        {pkg.images && pkg.images.length > 1 && (
          <img loading="lazy" decoding="async"
            src={optimizeImageUrl(pkg.images[1], 600, 75)}
            alt={pkg.title + " view 2"}
            className="absolute inset-0 w-full h-full object-cover opacity-0 transition-all duration-[1.5s] ease-in-out group-hover:opacity-100 group-hover:scale-110"
          />
        )}
      </div>`;

content = content.replace(singleImageStr, multipleImagesStr);
content = content.replace(/<img loading="lazy" decoding="async"\s+src=\{optimizeImageUrl\(pkg\.images\?\.\[0\].*?\/>/s, multipleImagesStr); // Fallback regex in case formatting is slightly different

fs.writeFileSync('src/components/PackageCard.tsx', content);
console.log('Fixed PackageCard.tsx');
