import fs from 'fs';

let content = fs.readFileSync('src/pages/Admin.tsx', 'utf8');

// Update TabType definition
content = content.replace(
  /type TabType = 'overview' \| 'bookings' \| 'packages' \| 'users' \| 'visas' \| 'reviews' \| 'chat' \| 'sheets' \| 'sliders' \| 'seo' \| 'blogs';/,
  "type TabType = 'overview' | 'bookings' | 'packages' | 'users' | 'visas' | 'reviews' | 'chat' | 'sheets' | 'sliders' | 'seo' | 'blogs' | 'media' | 'universities';"
);

// Add imports
const importsRegex = /import InteractiveTourPlanner from '@\/src\/components\/InteractiveTourPlanner';/;
if (content.match(importsRegex)) {
  content = content.replace(
    importsRegex,
    `import InteractiveTourPlanner from '@/src/components/InteractiveTourPlanner';
import MediaManager from '@/src/components/MediaManager';
import UniversitiesManager from '@/src/components/UniversitiesManager';
import { Image as ImageIcon, GraduationCap } from 'lucide-react';`
  );
} else {
    // try placing after DynamicPassengerFields
    content = content.replace(
      /import DynamicPassengerFields from '@\/src\/components\/DynamicPassengerFields';/,
      `import DynamicPassengerFields from '@/src/components/DynamicPassengerFields';
import MediaManager from '@/src/components/MediaManager';
import UniversitiesManager from '@/src/components/UniversitiesManager';
import { Image as ImageIcon, GraduationCap } from 'lucide-react';`
    );
}

// Add to inventory tab
const inventoryRegex = /{ activeCategory === 'inventory' && \[[\s\S]*?\].map\(tab => \(/;
content = content.replace(
  inventoryRegex,
  `{activeCategory === 'inventory' && [
              { id: 'packages', icon: Package, label: 'Services & Travel Packages' },
              { id: 'universities', icon: GraduationCap, label: 'Study Abroad Programs' },
              { id: 'visas', icon: ShieldCheck, label: 'Visa Assistance Intake' },
              { id: 'users', icon: Users, label: 'Active User Profiles Index' },
              { id: 'media', icon: ImageIcon, label: 'Media & Assets' }
            ].map(tab => (`
);

// Add rendering
const renderRegex = /\{activeTab === 'chat' && \([\s\S]*?\{\/\* SEO Tab \*\//;
content = content.replace(
  /\{activeTab === 'packages' && \([\s\S]*?\n\s+<\/div>\n\s+\)\}/,
  (match) => {
    return match + `
    
        {activeTab === 'media' && (
          <div className="animate-fade-in">
            <MediaManager />
          </div>
        )}

        {activeTab === 'universities' && (
          <div className="animate-fade-in">
            <UniversitiesManager />
          </div>
        )}`;
  }
);

fs.writeFileSync('src/pages/Admin.tsx', content);
