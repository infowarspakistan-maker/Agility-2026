import fs from 'fs';

let content = fs.readFileSync('src/pages/Home.tsx', 'utf8');

const oldSearch = `<div className="bg-white shadow-2xl rounded-full p-2 border-white/30 backdrop-blur-md relative z-40 flex items-center justify-between">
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
              className="bg-transparent text-slate-800 border-none outline-none text-sm placeholder:text-slate-400 w-full font-medium"`;

const newSearch = `<div className="bg-white shadow-2xl rounded-[2rem] md:rounded-full p-2 border-white/30 backdrop-blur-md relative z-40 flex flex-col md:flex-row items-center gap-2 md:gap-0 justify-between">
          <div className="flex bg-slate-100 rounded-full overflow-hidden p-1 w-full md:w-auto flex-shrink-0 md:mr-2">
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
                  "flex-1 md:flex-none px-4 py-2 text-[11px] font-bold uppercase tracking-wider rounded-full transition-all cursor-pointer text-center",
                  activeTab === tab.toLowerCase()
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:bg-slate-200",
                )}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex-1 flex items-center bg-transparent px-4 relative w-full h-10 md:h-auto border-b md:border-none border-slate-100">
            <Search className="text-slate-400 w-4 h-4 mr-3 shrink-0" />
            <input
              type="text"
              className="bg-transparent text-slate-800 border-none outline-none text-sm placeholder:text-slate-400 w-full font-medium"`;

content = content.replace(oldSearch, newSearch);

const oldSearchBtn = `          <button
            onClick={() => {
              setShowSuggestions(false);
              navigate(
                \`/packages/all?search=\${encodeURIComponent(destinationInput)}&tab=\${activeTab}\`,
              );
            }}
            className="bg-slate-900 hover:bg-orange-500 text-white rounded-full px-6 py-2.5 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex-shrink-0"
          >
            Search
          </button>`;

const newSearchBtn = `          <button
            onClick={() => {
              setShowSuggestions(false);
              navigate(
                \`/packages/all?search=\${encodeURIComponent(destinationInput)}&tab=\${activeTab}\`,
              );
            }}
            className="w-full md:w-auto bg-slate-900 hover:bg-orange-500 text-white rounded-full px-6 py-3 md:py-2.5 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex-shrink-0 mt-2 md:mt-0"
          >
            Search
          </button>`;

content = content.replace(oldSearchBtn, newSearchBtn);

fs.writeFileSync('src/pages/Home.tsx', content);
