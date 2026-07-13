import fs from 'fs';

let content = fs.readFileSync('src/pages/Admin.tsx', 'utf8');

const regex = /\{activeCategory === 'inventory' && \[\s*\{\s*id:\s*'packages'[\s\S]*?\].map\(tab => \(/;

const correctCode = `{activeCategory === 'inventory' && [
              { id: 'packages', icon: Package, label: 'Services & Travel Packages' },
              { id: 'universities', icon: GraduationCap, label: 'Universities & Programs' },
              { id: 'visas', icon: ShieldCheck, label: 'Visa Assistance Intake' },
              { id: 'users', icon: Users, label: 'Active User Profiles Index' },
              { id: 'media', icon: ImageIcon, label: 'Media Library' }
            ].map(tab => (`;

content = content.replace(regex, correctCode);
fs.writeFileSync('src/pages/Admin.tsx', content);
