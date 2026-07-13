import fs from 'fs';

let content = fs.readFileSync('src/types/index.ts', 'utf8');

content = content.replace(
  /featured\?: boolean;/,
  `featured?: boolean;\n  universityId?: string;\n  programId?: string;`
);

fs.writeFileSync('src/types/index.ts', content);
