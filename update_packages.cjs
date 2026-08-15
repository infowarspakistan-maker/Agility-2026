const fs = require('fs');

let content = fs.readFileSync('src/pages/Packages.tsx', 'utf8');

// Insert the import
if (!content.includes('PackageCard')) {
  content = content.replace("import { Link, useNavigate } from 'react-router-dom';", "import { Link, useNavigate } from 'react-router-dom';\nimport PackageCard from '@/src/components/PackageCard';");
}

// Find the mapped block: {filteredPackages.map((pkg, idx) => { ... })}
// It's inside <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
// Let's replace the whole block manually
const startMarker = '<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">\n              {filteredPackages.map((pkg, idx) => {';
const searchRegex = /<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">\s*\{filteredPackages\.map\(\(pkg, idx\) => \{[\s\S]*?<\/motion\.div>\s*\);\s*\}\)\}\s*<\/div>/;

const replacement = `<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
              {filteredPackages.map((pkg, idx) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>`;

if (searchRegex.test(content)) {
  content = content.replace(searchRegex, replacement);
  fs.writeFileSync('src/pages/Packages.tsx', content);
  console.log('Successfully updated Packages.tsx');
} else {
  console.log('Could not find the map block in Packages.tsx');
}
