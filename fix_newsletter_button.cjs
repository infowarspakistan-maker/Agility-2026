const fs = require('fs');
let content = fs.readFileSync('src/pages/Home.tsx', 'utf8');

content = content.replace(
    /<button className="bg-white text-orange-600 font-bold px-10 py-4 rounded-2xl hover:bg-slate-900 hover:text-white transition-all shadow-xl">\s*Subscribe Now\s*<\/button>/g,
    `<GlassButton className="h-[58px] min-w-[160px] ml-2">\n                  Subscribe Now\n                </GlassButton>`
);

fs.writeFileSync('src/pages/Home.tsx', content);
console.log('Fixed newsletter button');
