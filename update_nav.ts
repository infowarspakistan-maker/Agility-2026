import fs from 'fs';

let content = fs.readFileSync('src/components/layout/Navbar.tsx', 'utf8');

// replace "const showTransparent = isHome && !isScrolled;" with "const showTransparent = false;"
content = content.replace(
  "const showTransparent = isHome && !isScrolled;",
  "const showTransparent = false;"
);

// replace "fixed top-0" with "sticky top-0"
content = content.replace(
  /fixed top-0/g,
  "sticky top-0"
);

fs.writeFileSync('src/components/layout/Navbar.tsx', content);
