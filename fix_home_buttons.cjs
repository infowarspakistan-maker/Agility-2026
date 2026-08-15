const fs = require('fs');
let content = fs.readFileSync('src/pages/Home.tsx', 'utf8');

if (!content.includes('import { GlassButton }')) {
    content = content.replace('import { Link, useNavigate }', 'import { Link, useNavigate } from "react-router-dom";\nimport { GlassButton } from "@/src/components/ui/GlassButton";\n//');
}

content = content.replace(
    /<Link\s+to="\/packages"\s+className="px-8 py-4 bg-orange-500 text-white font-bold rounded-2xl hover:bg-orange-600 transition-colors shadow-lg shadow-orange-500\/30 flex items-center justify-center gap-2"\s*>\s*<Compass size=\{20\} \/>\s*Explore Packages\s*<\/Link>/g,
    `<GlassButton to="/packages" className="h-14">\n              Explore Packages\n            </GlassButton>`
);

content = content.replace(
    /<Link\s+to="\/visa-consultancy"\s+className="px-8 py-4 bg-white\/10 backdrop-blur-md text-white border border-white\/20 font-bold rounded-2xl hover:bg-white\/20 transition-all flex items-center justify-center gap-2"\s*>\s*<FileText size=\{20\} \/>\s*Visa Services\s*<\/Link>/g,
    `<GlassButton to="/visa-consultancy" className="h-14">\n              Visa Services\n            </GlassButton>`
);

fs.writeFileSync('src/pages/Home.tsx', content);
console.log('Fixed Home.tsx buttons');
