import fs from 'fs';

let content = fs.readFileSync('src/pages/PackageDetails.tsx', 'utf8');

const universityUI = `                    {university && (
                      <div className="mb-8">
                        <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
                           <GraduationCap size={24} className="text-rose-500" />
                           Partner University
                        </h3>
                        <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 flex flex-col md:flex-row gap-6 items-start">
                          {university.logoUrl && (
                            <img src={university.logoUrl} alt={university.name} className="w-24 h-24 object-contain bg-white rounded-2xl p-2 shadow-sm border border-slate-100 shrink-0" />
                          )}
                          <div>
                            <h4 className="text-xl font-bold text-slate-900 mb-1">{university.name}</h4>
                            <p className="text-sm font-bold text-slate-500 flex items-center gap-1 mb-4">
                              <MapPin size={14} /> {university.city ? \`\${university.city}, \` : ''}{university.country}
                            </p>
                            {university.website && (
                              <a href={university.website} target="_blank" rel="noopener noreferrer" className="text-rose-600 hover:text-rose-700 font-bold text-sm underline mb-4 inline-block">
                                Visit Official Website
                              </a>
                            )}
                          </div>
                        </div>

                        {programs.length > 0 && (
                          <div className="mt-6">
                            <h4 className="text-lg font-bold mb-3">Available Study Programs</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {programs.map(prog => (
                                <div key={prog.id} className="bg-white border border-slate-200 rounded-2xl p-5 hover:shadow-lg transition-all">
                                  <div className="flex justify-between items-start mb-2">
                                    <h5 className="font-bold text-slate-900 text-sm">{prog.name}</h5>
                                    <span className="text-[10px] font-bold bg-rose-100 text-rose-700 px-2 py-1 rounded-full uppercase tracking-wider">{prog.level}</span>
                                  </div>
                                  <p className="text-xs font-bold text-slate-500 mb-2">{prog.field} • {prog.duration}</p>
                                  <div className="flex justify-between items-end mt-4">
                                    <div>
                                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Est. Tuition</p>
                                      <p className="text-sm font-bold text-emerald-600">{prog.tuitionFee?.toLocaleString()} {prog.currency}</p>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                    
                    {pkg.includedServices && pkg.includedServices.length > 0 && (`;

content = content.replace("{pkg.includedServices && pkg.includedServices.length > 0 && (", universityUI);

// add GraduationCap to imports
content = content.replace("Globe, Navigation, Download", "Globe, Navigation, Download, GraduationCap");

fs.writeFileSync('src/pages/PackageDetails.tsx', content);
