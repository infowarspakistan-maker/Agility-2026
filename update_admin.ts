import fs from 'fs';

let content = fs.readFileSync('src/pages/Admin.tsx', 'utf8');

// add imports
content = content.replace("import LanguageSwitcher from '@/src/components/LanguageSwitcher';", "import LanguageSwitcher from '@/src/components/LanguageSwitcher';\nimport MediaManager from '@/src/components/MediaManager';\nimport UniversitiesManager from '@/src/components/UniversitiesManager';");

const target = "{activeTab === 'blogs' && (";

const replaceWith = `{activeTab === 'media' && <MediaManager />}
          {activeTab === 'universities' && <UniversitiesManager />}
          {activeTab === 'blogs' && (`;

content = content.replace(target, replaceWith);

fs.writeFileSync('src/pages/Admin.tsx', content);
