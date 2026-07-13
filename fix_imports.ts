import fs from 'fs';

let content = fs.readFileSync('src/pages/Admin.tsx', 'utf8');

if (!content.includes('import MediaManager')) {
  content = content.replace(
    /import SEOContentGenerator from '@\/src\/components\/SEOContentGenerator';/,
    `import SEOContentGenerator from '@/src/components/SEOContentGenerator';
import MediaManager from '@/src/components/MediaManager';
import UniversitiesManager from '@/src/components/UniversitiesManager';`
  );
}

fs.writeFileSync('src/pages/Admin.tsx', content);
