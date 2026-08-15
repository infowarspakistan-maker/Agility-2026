const fs = require('fs');
let content = fs.readFileSync('src/pages/Home.tsx', 'utf8');

const regex1 = /<h3 className="text-xl font-bold text-slate-900 mb-6 line-clamp-1">\s*\{pkg\.title\}\s*<\/h3>/g;
const replace1 = `<div className="relative -ml-8 mb-6 mt-2">
  <div className="bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold text-lg px-6 py-2 shadow-md inline-flex items-center clip-ribbon-title">
    <h3 className="line-clamp-1">{pkg.title}</h3>
  </div>
  <div className="absolute left-0 -bottom-2 border-[6px] border-transparent border-t-orange-800 border-r-orange-800 z-[-1]"></div>
</div>`;

const regex2 = /<h3 className="text-xl font-bold text-slate-900 mb-4 line-clamp-1">\s*\{pkg\.title\}\s*<\/h3>/g;
const replace2 = `<div className="relative -ml-8 mb-4 mt-2">
  <div className="bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold text-lg px-6 py-2 shadow-md inline-flex items-center clip-ribbon-title">
    <h3 className="line-clamp-1">{pkg.title}</h3>
  </div>
  <div className="absolute left-0 -bottom-2 border-[6px] border-transparent border-t-orange-800 border-r-orange-800 z-[-1]"></div>
</div>`;

const regex3 = /<h3 className="text-lg font-bold text-slate-800 line-clamp-1 leading-snug">\s*\{pkg\.title\}\s*<\/h3>/g;
const replace3 = `<div className="relative -ml-8 mb-2 mt-4">
  <div className="bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold text-lg px-6 py-1.5 shadow-md inline-flex items-center clip-ribbon-title">
    <h3 className="line-clamp-1 leading-snug">{pkg.title}</h3>
  </div>
  <div className="absolute left-0 -bottom-2 border-[6px] border-transparent border-t-orange-800 border-r-orange-800 z-[-1]"></div>
</div>`;


content = content.replace(regex1, replace1).replace(regex2, replace2).replace(regex3, replace3);
fs.writeFileSync('src/pages/Home.tsx', content);

let packagesContent = fs.readFileSync('src/pages/Packages.tsx', 'utf8');
packagesContent = packagesContent.replace(regex1, replace1).replace(regex2, replace2).replace(regex3, replace3);
fs.writeFileSync('src/pages/Packages.tsx', packagesContent);
