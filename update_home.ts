import fs from 'fs';

let content = fs.readFileSync('src/pages/Home.tsx', 'utf8');

// 1. Update CATEGORIES
content = content.replace(
  /const CATEGORIES = \[([\s\S]*?)\];/,
  `const CATEGORIES = [
  { id: "umrah", title: "Umrah", icon: Landmark, href: "/packages/umrah" },
  { id: "haj", title: "Haj 2026", icon: Landmark, href: "/packages/haj" },
  { id: "domestic", title: "Northern Pakistan", icon: Compass, href: "/packages/domestic-group" },
  { id: "visas", title: "Visa Services", icon: ShieldCheck, href: "/packages/visa" },
  { id: "expo", title: "Global EXPO Deals", icon: Briefcase, href: "/packages/expo" },
  { id: "study-abroad", title: "Study Abroad Services", icon: GraduationCap, href: "/packages/study-abroad" },
  { id: "faq", title: "FAQ & Requirements", icon: HelpCircle, href: "/faq" },
];`
);

// 2. Replace Search Section and Explore Our Specialties
const searchAndCategoriesRegex = /\{\/\* Dedicated Search Section Below Hero \*\/\}[\s\S]*?\{\/\* Redesigned Section: Umrah & Sacred Journeys \*\/\}/;

const newSearchAndCategories = `{/* Dedicated Search Section Below Hero */}
      <div className="relative z-40 -mt-10 max-w-4xl mx-auto px-4 mb-16">
        <div className="bg-white shadow-2xl rounded-full p-2 border-white/30 backdrop-blur-md relative z-40 flex items-center justify-between">
          <div className="flex bg-slate-100 rounded-full overflow-hidden p-1 mr-2 flex-shrink-0">
            {["Packages", "Visas"].map((tab) => (
              <button
                key={tab}
                onClick={() => {
                  setActiveTab(tab.toLowerCase());
                  if (tab === "Visas") {
                    setDestinationInput("Visa");
                  } else {
                    setDestinationInput("");
                  }
                }}
                className={cn(
                  "px-4 py-2 text-[11px] font-bold uppercase tracking-wider rounded-full transition-all cursor-pointer",
                  activeTab === tab.toLowerCase()
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:bg-slate-200",
                )}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex-1 flex items-center bg-transparent px-4 relative">
            <Search className="text-slate-400 w-4 h-4 mr-3" />
            <input
              type="text"
              className="bg-transparent text-slate-800 border-none outline-none text-sm placeholder:text-slate-400 w-full font-medium"
              placeholder={
                activeTab === "packages"
                  ? "Where do you want to go?"
                  : "Search visa countries..."
              }
              value={destinationInput}
              onChange={(e) => {
                setDestinationInput(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  setShowSuggestions(false);
                  navigate(\`/packages/all?search=\${encodeURIComponent(destinationInput)}&tab=\${activeTab}\`);
                }
              }}
            />
            {/* Real-time Search Suggestions List */}
            {showSuggestions && destinationInput.trim().length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-4 bg-white rounded-2xl shadow-2xl border border-slate-100 p-3 z-50 text-slate-800 text-left">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100 mb-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Suggestions ({activeTab})
                  </span>
                  <button
                    onClick={() => setShowSuggestions(false)}
                    className="text-[10px] text-slate-400 hover:text-slate-600 font-bold"
                  >
                    Close
                  </button>
                </div>

                <div className="space-y-1 max-h-64 overflow-y-auto no-scrollbar">
                  {allPackages
                    .filter((pkg) => {
                      const matchStr = destinationInput.toLowerCase();
                      const basicMatch =
                        pkg.title.toLowerCase().includes(matchStr) ||
                        (pkg.locations?.toLowerCase().includes(matchStr) ?? false) ||
                        pkg.category.toLowerCase().includes(matchStr);
                      if (activeTab === "visas") {
                        return basicMatch && (pkg.type === "visa" || pkg.category.toLowerCase().includes("visa"));
                      }
                      return basicMatch;
                    })
                    .slice(0, 5)
                    .map((pkg) => (
                      <div
                        key={pkg.id}
                        onClick={() => {
                          setShowSuggestions(false);
                          navigate(\`/package/\${pkg.id}\`);
                        }}
                        className="flex items-center gap-3 p-2 hover:bg-slate-50 rounded-xl cursor-pointer transition-colors"
                      >
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-bold text-slate-900 truncate">
                            {pkg.title}
                          </h4>
                          <p className="text-[10px] text-slate-400 font-medium">
                            {pkg.category} • {pkg.duration}
                          </p>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
          
          <button
            onClick={() => {
              setShowSuggestions(false);
              navigate(
                \`/packages/all?search=\${encodeURIComponent(destinationInput)}&tab=\${activeTab}\`,
              );
            }}
            className="bg-slate-900 hover:bg-orange-500 text-white rounded-full px-6 py-2.5 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex-shrink-0"
          >
            Search
          </button>
        </div>
      </div>

      {/* Marquee Categories */}
      <section className="py-12 bg-white overflow-hidden border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 mb-6">
           <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest text-center">
             Explore Our Specialties
           </h2>
        </div>
        <div className="relative flex overflow-x-hidden group">
          <div className="py-4 animate-marquee whitespace-nowrap flex items-center">
            {CATEGORIES.map((cat, idx) => (
              <div
                key={\`\${cat.id}-\${idx}\`}
                onClick={() => navigate(cat.href)}
                className="mx-4 flex items-center space-x-3 px-6 py-3 bg-white border border-slate-200 rounded-full hover:border-slate-900 hover:bg-slate-50 cursor-pointer transition-all shrink-0 group/item"
              >
                <cat.icon className="w-5 h-5 text-slate-900 group-hover/item:text-orange-500 transition-colors" />
                <span className="text-sm font-bold text-slate-900">{cat.title}</span>
              </div>
            ))}
          </div>
          <div className="absolute top-0 py-4 animate-marquee2 whitespace-nowrap flex items-center">
            {CATEGORIES.map((cat, idx) => (
              <div
                key={\`\${cat.id}-clone-\${idx}\`}
                onClick={() => navigate(cat.href)}
                className="mx-4 flex items-center space-x-3 px-6 py-3 bg-white border border-slate-200 rounded-full hover:border-slate-900 hover:bg-slate-50 cursor-pointer transition-all shrink-0 group/item"
              >
                <cat.icon className="w-5 h-5 text-slate-900 group-hover/item:text-orange-500 transition-colors" />
                <span className="text-sm font-bold text-slate-900">{cat.title}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Redesigned Section: Umrah & Sacred Journeys */}`;

content = content.replace(searchAndCategoriesRegex, newSearchAndCategories);

fs.writeFileSync('src/pages/Home.tsx', content);
