const fs = require('fs');

let content = fs.readFileSync('src/pages/Home.tsx', 'utf8');

if (!content.includes('QuoteEstimator')) {
  // Inject import
  content = content.replace("import PackageCard from '@/src/components/PackageCard';", "import PackageCard from '@/src/components/PackageCard';\nimport QuoteEstimator from '@/src/components/QuoteEstimator';");
  
  // Inject component just above Trusted By section or Top Trending
  const target = '<section className="py-2 bg-white  border-b border-slate-100">';
  const replacement = `
      <section className="py-12 bg-white relative">
        <div className="max-w-7xl mx-auto px-4">
          <QuoteEstimator />
        </div>
      </section>
      
      ${target}`;
      
  content = content.replace(target, replacement);
  fs.writeFileSync('src/pages/Home.tsx', content);
  console.log('Injected QuoteEstimator');
}
