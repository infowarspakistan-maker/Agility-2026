const fs = require('fs');
let content = fs.readFileSync('src/pages/Home.tsx', 'utf8');

const regex = /\{allPackages\s*\.filter\(\(p\) => p\.type === "expo"\)\s*\.slice\(0, 3\)\s*\.map\(\(pkg, idx\) => \([\s\S]*?<\/div>\s*\)\)\}/;
const replace = `{allPackages
              .filter((p) => p.type === "expo")
              .slice(0, 3)
              .map((pkg, idx) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}`;

content = content.replace(regex, replace);
fs.writeFileSync('src/pages/Home.tsx', content);
