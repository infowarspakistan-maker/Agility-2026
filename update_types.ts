import fs from 'fs';

let content = fs.readFileSync('src/types/index.ts', 'utf8');
content = content.replace(
  /type: 'blog' \| 'news';/g,
  `type: 'blog' | 'news';\n  seoTitle?: string;\n  seoDescription?: string;\n  seoKeywords?: string;`
);
fs.writeFileSync('src/types/index.ts', content);
