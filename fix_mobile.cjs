const fs = require('fs');
let content = fs.readFileSync('src/components/mobile/MobileHomeView.tsx', 'utf8');
content = content.replace('<img loading="lazy" decoding="async" \n              alt="Hero Background" \n              className="absolute inset-0 w-full h-full object-cover" \n              src="https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=75&w=800&auto=format&fit=crop"\n             fetchPriority="high"\n             loading="eager"\n             decoding="async"', 
'<img \n              alt="Hero Background" \n              className="absolute inset-0 w-full h-full object-cover" \n              src="https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=75&w=800&auto=format&fit=crop"\n             fetchPriority="high"\n             loading="eager"\n             decoding="async"');
// just in case regex
content = content.replace(/<img loading="lazy" decoding="async" \s+alt="Hero Background"/g, '<img alt="Hero Background"');
fs.writeFileSync('src/components/mobile/MobileHomeView.tsx', content);
