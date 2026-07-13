import { useState, useEffect } from 'react';
import { collection, onSnapshot, addDoc, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { University, StudyProgram } from '@/src/types';
import { Plus, Trash2, Edit3, Save, X, GraduationCap, MapPin, Globe } from 'lucide-react';
import { useToast } from '@/src/components/layout/ToastContext';

export default function UniversitiesManager() {
  const [universities, setUniversities] = useState<University[]>([]);
  const [programs, setPrograms] = useState<StudyProgram[]>([]);
  const [isEditingUniv, setIsEditingUniv] = useState(false);
  const [currentUniv, setCurrentUniv] = useState<Partial<University>>({});
  const [selectedUnivId, setSelectedUnivId] = useState<string | null>(null);
  
  const [isEditingProg, setIsEditingProg] = useState(false);
  const [currentProg, setCurrentProg] = useState<Partial<StudyProgram>>({});

  const toast = useToast();

  useEffect(() => {
    const unsubUniv = onSnapshot(collection(db, 'universities'), (snapshot) => {
      const items: University[] = [];
      snapshot.forEach((doc) => items.push({ id: doc.id, ...doc.data() } as University));
      setUniversities(items.sort((a, b) => a.name.localeCompare(b.name)));
    });

    const unsubProg = onSnapshot(collection(db, 'studyPrograms'), (snapshot) => {
      const items: StudyProgram[] = [];
      snapshot.forEach((doc) => items.push({ id: doc.id, ...doc.data() } as StudyProgram));
      setPrograms(items);
    });

    return () => {
      unsubUniv();
      unsubProg();
    };
  }, []);

  const handleSaveUniv = async () => {
    if (!currentUniv.name || !currentUniv.country) {
      toast.error('Name and Country are required');
      return;
    }
    
    try {
      if (currentUniv.id) {
        await updateDoc(doc(db, 'universities', currentUniv.id), currentUniv);
        toast.success('University updated');
      } else {
        await addDoc(collection(db, 'universities'), currentUniv);
        toast.success('University added');
      }
      setIsEditingUniv(false);
      setCurrentUniv({});
    } catch (error) {
      toast.error('Failed to save university');
    }
  };

  const handleDeleteUniv = async (id: string) => {
    if (!window.confirm('Are you sure? This will delete the university. Make sure to delete its programs first.')) return;
    try {
      await deleteDoc(doc(db, 'universities', id));
      if (selectedUnivId === id) setSelectedUnivId(null);
      toast.success('University deleted');
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const handleSaveProg = async () => {
    if (!currentProg.name || !currentProg.level || !selectedUnivId) {
      toast.error('Name and Level are required');
      return;
    }
    
    try {
      const progData = { ...currentProg, universityId: selectedUnivId };
      if (currentProg.id) {
        await updateDoc(doc(db, 'studyPrograms', currentProg.id), progData);
        toast.success('Program updated');
      } else {
        await addDoc(collection(db, 'studyPrograms'), progData);
        toast.success('Program added');
      }
      setIsEditingProg(false);
      setCurrentProg({});
    } catch (error) {
      toast.error('Failed to save program');
    }
  };

  const handleDeleteProg = async (id: string) => {
    if (!window.confirm('Are you sure?')) return;
    try {
      await deleteDoc(doc(db, 'studyPrograms', id));
      toast.success('Program deleted');
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const selectedUnivPrograms = programs.filter(p => p.universityId === selectedUnivId);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Universities Column */}
      <div className="lg:col-span-1 bg-white rounded-[2rem] border border-slate-100 shadow-sm p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <GraduationCap size={20} className="text-orange-500" /> Universities
          </h3>
          <button 
            onClick={() => { setCurrentUniv({}); setIsEditingUniv(true); }}
            className="p-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-600 transition-colors"
          >
            <Plus size={16} />
          </button>
        </div>

        {isEditingUniv && (
          <div className="mb-6 bg-slate-50 p-4 rounded-xl border border-slate-100">
            <input 
              type="text" placeholder="University Name *"
              className="w-full p-2 mb-2 text-sm rounded-lg border border-slate-200"
              value={currentUniv.name || ''}
              onChange={e => setCurrentUniv({...currentUniv, name: e.target.value})}
            />
            <div className="grid grid-cols-2 gap-2 mb-2">
              <input 
                type="text" placeholder="Country *"
                className="w-full p-2 text-sm rounded-lg border border-slate-200"
                value={currentUniv.country || ''}
                onChange={e => setCurrentUniv({...currentUniv, country: e.target.value})}
              />
              <input 
                type="text" placeholder="City"
                className="w-full p-2 text-sm rounded-lg border border-slate-200"
                value={currentUniv.city || ''}
                onChange={e => setCurrentUniv({...currentUniv, city: e.target.value})}
              />
            </div>
            <input 
              type="text" placeholder="Logo URL"
              className="w-full p-2 mb-2 text-sm rounded-lg border border-slate-200"
              value={currentUniv.logoUrl || ''}
              onChange={e => setCurrentUniv({...currentUniv, logoUrl: e.target.value})}
            />
            <input 
              type="text" placeholder="Website"
              className="w-full p-2 mb-3 text-sm rounded-lg border border-slate-200"
              value={currentUniv.website || ''}
              onChange={e => setCurrentUniv({...currentUniv, website: e.target.value})}
            />
            <div className="flex gap-2">
              <button onClick={handleSaveUniv} className="flex-1 bg-slate-900 text-white text-xs font-bold py-2 rounded-lg hover:bg-slate-800">Save</button>
              <button onClick={() => setIsEditingUniv(false)} className="px-3 bg-slate-200 text-slate-700 text-xs font-bold py-2 rounded-lg hover:bg-slate-300">Cancel</button>
            </div>
          </div>
        )}

        <div className="space-y-2 max-h-[600px] overflow-y-auto no-scrollbar">
          {universities.map(univ => (
            <div 
              key={univ.id}
              onClick={() => setSelectedUnivId(univ.id)}
              className={`p-4 rounded-xl border cursor-pointer transition-all flex justify-between items-center ${selectedUnivId === univ.id ? 'bg-orange-50 border-orange-200 shadow-sm' : 'bg-white border-slate-100 hover:border-slate-300'}`}
            >
              <div>
                <h4 className="text-sm font-bold text-slate-900">{univ.name}</h4>
                <p className="text-[10px] text-slate-500 flex items-center gap-1 mt-1">
                  <MapPin size={10} /> {univ.city ? `${univ.city}, ` : ''}{univ.country}
                </p>
              </div>
              <div className="flex gap-1" onClick={e => e.stopPropagation()}>
                <button onClick={() => { setCurrentUniv(univ); setIsEditingUniv(true); }} className="p-1.5 text-slate-400 hover:text-slate-900 bg-white rounded-md shadow-sm border border-slate-100"><Edit3 size={12} /></button>
                <button onClick={() => handleDeleteUniv(univ.id)} className="p-1.5 text-rose-400 hover:text-rose-600 bg-white rounded-md shadow-sm border border-slate-100"><Trash2 size={12} /></button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Programs Column */}
      <div className="lg:col-span-2 bg-white rounded-[2rem] border border-slate-100 shadow-sm p-6">
        {!selectedUnivId ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 min-h-[400px]">
            <Globe size={48} className="mb-4 opacity-50" />
            <p>Select a university to view and manage its programs.</p>
          </div>
        ) : (
          <>
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-xl font-bold">Programs</h3>
                <p className="text-sm text-slate-500">{universities.find(u => u.id === selectedUnivId)?.name}</p>
              </div>
              <button 
                onClick={() => { setCurrentProg({}); setIsEditingProg(true); }}
                className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-xl text-sm font-bold hover:bg-orange-600 transition-colors"
              >
                <Plus size={16} /> Add Program
              </button>
            </div>

            {isEditingProg && (
              <div className="mb-6 bg-slate-50 p-6 rounded-xl border border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4">
                <input 
                  type="text" placeholder="Program Name (e.g. BSc Computer Science) *"
                  className="w-full p-2 text-sm rounded-lg border border-slate-200 md:col-span-2"
                  value={currentProg.name || ''}
                  onChange={e => setCurrentProg({...currentProg, name: e.target.value})}
                />
                <select 
                  className="w-full p-2 text-sm rounded-lg border border-slate-200"
                  value={currentProg.level || ''}
                  onChange={e => setCurrentProg({...currentProg, level: e.target.value})}
                >
                  <option value="">Select Level *</option>
                  <option value="Bachelors">Bachelors</option>
                  <option value="Masters">Masters</option>
                  <option value="PhD">PhD</option>
                  <option value="Diploma">Diploma</option>
                  <option value="Certificate">Certificate</option>
                </select>
                <input 
                  type="text" placeholder="Field of Study"
                  className="w-full p-2 text-sm rounded-lg border border-slate-200"
                  value={currentProg.field || ''}
                  onChange={e => setCurrentProg({...currentProg, field: e.target.value})}
                />
                <input 
                  type="text" placeholder="Duration (e.g. 3 Years)"
                  className="w-full p-2 text-sm rounded-lg border border-slate-200"
                  value={currentProg.duration || ''}
                  onChange={e => setCurrentProg({...currentProg, duration: e.target.value})}
                />
                <div className="flex gap-2">
                  <input 
                    type="number" placeholder="Tuition Fee"
                    className="w-full p-2 text-sm rounded-lg border border-slate-200"
                    value={currentProg.tuitionFee || ''}
                    onChange={e => setCurrentProg({...currentProg, tuitionFee: Number(e.target.value)})}
                  />
                  <input 
                    type="text" placeholder="Currency (USD)"
                    className="w-24 p-2 text-sm rounded-lg border border-slate-200"
                    value={currentProg.currency || ''}
                    onChange={e => setCurrentProg({...currentProg, currency: e.target.value})}
                  />
                </div>
                <textarea 
                  placeholder="Requirements & Notes"
                  className="w-full p-2 text-sm rounded-lg border border-slate-200 md:col-span-2"
                  rows={3}
                  value={currentProg.requirements || ''}
                  onChange={e => setCurrentProg({...currentProg, requirements: e.target.value})}
                />
                <div className="md:col-span-2 flex justify-end gap-2 mt-2">
                  <button onClick={() => setIsEditingProg(false)} className="px-6 bg-slate-200 text-slate-700 text-xs font-bold py-3 rounded-xl hover:bg-slate-300">Cancel</button>
                  <button onClick={handleSaveProg} className="px-6 bg-slate-900 text-white text-xs font-bold py-3 rounded-xl hover:bg-slate-800">Save Program</button>
                </div>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">
                  <tr>
                    <th className="p-4 rounded-tl-xl">Program</th>
                    <th className="p-4">Level & Field</th>
                    <th className="p-4">Duration</th>
                    <th className="p-4">Fee</th>
                    <th className="p-4 rounded-tr-xl text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedUnivPrograms.map(prog => (
                    <tr key={prog.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                      <td className="p-4 font-bold text-sm text-slate-900">{prog.name}</td>
                      <td className="p-4 text-xs text-slate-500">{prog.level} <br/><span className="text-[10px] opacity-70">{prog.field}</span></td>
                      <td className="p-4 text-xs text-slate-600">{prog.duration}</td>
                      <td className="p-4 text-xs font-medium text-emerald-600">{prog.tuitionFee?.toLocaleString()} {prog.currency}</td>
                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button onClick={() => { setCurrentProg(prog); setIsEditingProg(true); }} className="p-2 text-slate-400 hover:text-slate-900 bg-white rounded-lg shadow-sm border border-slate-100"><Edit3 size={14} /></button>
                          <button onClick={() => handleDeleteProg(prog.id)} className="p-2 text-rose-400 hover:text-rose-600 bg-white rounded-lg shadow-sm border border-slate-100"><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {selectedUnivPrograms.length === 0 && !isEditingProg && (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-400 text-sm">No programs added yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
