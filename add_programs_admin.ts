import fs from 'fs';

let content = fs.readFileSync('src/pages/Admin.tsx', 'utf8');

// Add studyPrograms state
content = content.replace(
  /const \[universities, setUniversities\] = useState<any\[\]>\(\[\]\);/,
  `const [universities, setUniversities] = useState<any[]>([]);\n  const [studyPrograms, setStudyPrograms] = useState<any[]>([]);`
);

// Fetch studyPrograms
content = content.replace(
  /onSnapshot\(collection\(db, 'universities'\), \(snapshot\) => \{/,
  `onSnapshot(collection(db, 'study_programs'), (snapshot) => {
        setStudyPrograms(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      });\n\n      onSnapshot(collection(db, 'universities'), (snapshot) => {`
);

// Add program dropdown UI
const regexUI = /(<div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-400">\s*<ChevronRight size={16} className="rotate-90" \/>\s*<\/div>\s*<\/div>\s*<\/div>)/;

const replacementUI = `$1
                              
                              {currentPackage.universityId && (
                                <div className="space-y-2 mt-4">
                                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center">
                                      <GraduationCap size={12} className="mr-2 text-rose-500" />
                                      Study Program
                                  </label>
                                  <div className="relative">
                                    <select
                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-medium outline-none focus:border-rose-500 transition-all appearance-none"
                                        value={currentPackage.programId || ''}
                                        onChange={(e) => setCurrentPackage({ ...currentPackage, programId: e.target.value })}
                                    >
                                        <option value="">Select Program (Optional)</option>
                                        {studyPrograms.filter(p => p.universityId === currentPackage.universityId).map(p => (
                                          <option key={p.id} value={p.id}>{p.name} - {p.level}</option>
                                        ))}
                                    </select>
                                    <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-400">
                                      <ChevronRight size={16} className="rotate-90" />
                                    </div>
                                  </div>
                                </div>
                              )}`;

content = content.replace(regexUI, replacementUI);

fs.writeFileSync('src/pages/Admin.tsx', content);
