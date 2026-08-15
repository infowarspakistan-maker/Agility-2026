const fs = require('fs');

function replaceCards(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');

  // We need to inject the import statement
  if (!content.includes('PackageCard')) {
    content = content.replace(
      "import { Link, useNavigate } from 'react-router-dom';",
      "import { Link, useNavigate } from 'react-router-dom';\nimport PackageCard from '@/src/components/ui/PackageCard';"
    );
    if (!content.includes('PackageCard')) { // Fallback if import not found
       content = "import PackageCard from '@/src/components/ui/PackageCard';\n" + content;
    }
  }

  // Find map blocks and replace them.
  // This is tricky because JSX is nested. Let's use a regex that finds `.map((pkg, idx) => (` or `.map((pkg) => (`
  // and replaces everything inside the map with `<PackageCard key={pkg.id} pkg={pkg} />`
  // A better approach is to write a regex that matches the entire block, but since JSX is deeply nested, regex is hard.
  // Let's do it manually with a small script that tracks braces/parentheses.
}
replaceCards('src/pages/Home.tsx');
