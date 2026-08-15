const fs = require('fs');
let content = fs.readFileSync('src/pages/Home.tsx', 'utf8');

// Replace imports with lazy loads
content = content.replace("import QuoteEstimator from '@/src/components/QuoteEstimator';", "const QuoteEstimator = React.lazy(() => import('@/src/components/QuoteEstimator'));");
content = content.replace("import Testimonials from \"@/src/components/Testimonials\";", "const Testimonials = React.lazy(() => import('@/src/components/Testimonials'));");
content = content.replace("import InteractiveTourPlanner from \"@/src/components/InteractiveTourPlanner\";", "const InteractiveTourPlanner = React.lazy(() => import('@/src/components/InteractiveTourPlanner'));");

// Make sure React.lazy and Suspense are imported
if (!content.includes('import React, { lazy, Suspense } from "react";') && !content.includes('import React from "react";')) {
  content = 'import React, { Suspense } from "react";\n' + content;
} else if (content.includes('import { useState, useEffect } from "react";')) {
  content = content.replace('import { useState, useEffect } from "react";', 'import React, { useState, useEffect, Suspense } from "react";');
} else {
  content = 'import React, { Suspense } from "react";\n' + content;
}

// Wrap lazy components in Suspense
content = content.replace("<QuoteEstimator />", "<Suspense fallback={<div className=\"h-96 animate-pulse bg-slate-100 rounded-[2rem]\"></div>}><QuoteEstimator /></Suspense>");
content = content.replace("<Testimonials />", "<Suspense fallback={<div className=\"h-96 animate-pulse bg-slate-100\"></div>}><Testimonials /></Suspense>");
content = content.replace("<InteractiveTourPlanner />", "<Suspense fallback={<div className=\"h-96 animate-pulse bg-slate-100\"></div>}><InteractiveTourPlanner /></Suspense>");

// Add fetchPriority to Hero image
content = content.replace(
  '<motion.img',
  '<motion.img\n                fetchPriority="high"'
);

fs.writeFileSync('src/pages/Home.tsx', content);
console.log('Home.tsx optimized');
