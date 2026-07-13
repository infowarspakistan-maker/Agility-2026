import fs from 'fs';

let content = fs.readFileSync('src/pages/Admin.tsx', 'utf8');

// Add universities state
if (!content.includes('const [universities, setUniversities]')) {
  content = content.replace(
    "const [users, setUsers] = useState<UserProfile[]>([]);",
    "const [users, setUsers] = useState<UserProfile[]>([]);\n  const [universities, setUniversities] = useState<any[]>([]);"
  );
}

// Add fetch inside useEffect
if (!content.includes("collection(db, 'universities')")) {
  const fetchEffect = `    const unsubscribeChat = onSnapshot(collection(db, 'chatSessions'), (snapshot) => {`;
  const fetchWithUniv = `    const unsubscribeUniv = onSnapshot(collection(db, 'universities'), (snapshot) => {
      const items: any[] = [];
      snapshot.forEach(doc => items.push({ id: doc.id, ...doc.data() }));
      setUniversities(items.sort((a, b) => a.name.localeCompare(b.name)));
    });

    const unsubscribeChat = onSnapshot(collection(db, 'chatSessions'), (snapshot) => {`;
  content = content.replace(fetchEffect, fetchWithUniv);
  
  const returnUnsub = `      unsubscribeChat();`;
  const returnWithUniv = `      unsubscribeChat();\n      unsubscribeUniv();`;
  content = content.replace(returnUnsub, returnWithUniv);
}

// Insert dropdown
const selectTarget = `<div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-400">
                                   <ChevronRight size={16} className="rotate-90" />
                                 </div>
                               </div>
                            </div>`;

const replaceWithSelect = `<div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-400">
                                   <ChevronRight size={16} className="rotate-90" />
                                 </div>
                               </div>
                            </div>

                            {currentPackage.type === 'study-abroad' && (
                              <div className="space-y-2 mt-4">
                                 <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center">
                                    <GraduationCap size={12} className="mr-2 text-rose-500" />
                                    Affiliated University
                                 </label>
                                 <div className="relative">
                                   <select 
                                     className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-medium outline-none focus:border-rose-500 transition-all appearance-none"
                                     value={currentPackage.universityId || ''}
                                     onChange={(e) => setCurrentPackage({ ...currentPackage, universityId: e.target.value })}
                                   >
                                      <option value="">Select University (Optional)</option>
                                      {universities.map(u => (
                                        <option key={u.id} value={u.id}>{u.name} ({u.country})</option>
                                      ))}
                                   </select>
                                   <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-400">
                                     <ChevronRight size={16} className="rotate-90" />
                                   </div>
                                 </div>
                              </div>
                            )}`;

content = content.replace(selectTarget, replaceWithSelect);

fs.writeFileSync('src/pages/Admin.tsx', content);
