const fs = require('fs');
let content = fs.readFileSync('src/pages/Home.tsx', 'utf8');

if (!content.includes('PackageCard')) {
  content = content.replace("import { Link, useNavigate } from 'react-router-dom';", "import { Link, useNavigate } from 'react-router-dom';\nimport PackageCard from '@/src/components/PackageCard';");
}

// Map 1: allPackages.filter((p) => ["umrah", "haj"].includes(p.type)).slice(0, 3).map...
const regex1 = /\{allPackages\s*\.filter\(\(p\) => \["umrah", "haj"\]\.includes\(p\.type\)\)\s*\.slice\(0, 3\)\s*\.map\(\(pkg, idx\) => \([\s\S]*?<\/motion\.div>\s*\)\)\}/;
const replace1 = `{allPackages
              .filter((p) => ["umrah", "haj"].includes(p.type))
              .slice(0, 3)
              .map((pkg, idx) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}`;

// Map 2: allPackages.filter((p) => p.type === "study-abroad").slice(0, 2).map...
const regex2 = /\{allPackages\s*\.filter\(\(p\) => p\.type === "study-abroad"\)\s*\.slice\(0, 2\)\s*\.map\(\(pkg, idx\) => \([\s\S]*?<\/div>\s*\)\)\}/;
const replace2 = `{allPackages
              .filter((p) => p.type === "study-abroad")
              .slice(0, 2)
              .map((pkg, idx) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}`;

// Map 3: allPackages.filter((p) => ["expo", "visa"].includes(p.type)).slice(0, 3).map...
const regex3 = /\{allPackages\s*\.filter\(\(p\) => \["expo", "visa"\]\.includes\(p\.type\)\)\s*\.slice\(0, 3\)\s*\.map\(\(pkg, idx\) => \([\s\S]*?<\/div>\s*\)\)\}/;
const replace3 = `{allPackages
              .filter((p) => ["expo", "visa"].includes(p.type))
              .slice(0, 3)
              .map((pkg, idx) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}`;

// Map 4: featuredPackages.map((pkg, idx) => ...
const regex4 = /\{featuredPackages\.map\(\(pkg, idx\) => \([\s\S]*?<\/motion\.div>\s*\)\)\}/;
const replace4 = `{featuredPackages.map((pkg, idx) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}`;

content = content.replace(regex1, replace1);
content = content.replace(regex2, replace2);
content = content.replace(regex3, replace3);
content = content.replace(regex4, replace4);

fs.writeFileSync('src/pages/Home.tsx', content);
console.log('Successfully updated Home.tsx');
