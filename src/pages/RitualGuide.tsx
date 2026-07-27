import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  CheckCircle2, 
  BookOpen, 
  Info, 
  Sparkles, 
  ChevronRight, 
  Volume2, 
  X, 
  Search,
  Check
} from 'lucide-react';
import { useDeviceView } from '@/src/context/DeviceViewContext';

interface Step {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  duas?: { title: string; arabic: string; transliteration: string; translation: string }[];
  details?: string;
  actionText?: string;
  completed: boolean;
}

export default function RitualGuide() {
  const navigate = useNavigate();
  const { isMobileView } = useDeviceView();
  const [activeModal, setActiveModal] = useState<'talbiyah' | 'miqat' | 'tawaf' | 'sai' | null>(null);

  const [steps, setSteps] = useState<Step[]>([
    {
      id: 1,
      title: 'Ihram',
      subtitle: 'The sacred state of intention and purity.',
      description: 'Assume the state of Ihram before crossing the Miqat. Perform Ghusl, put on the Ihram garments, and make the sincere intention (Niyyah) for Umrah.',
      details: 'Miqat locations depend on your direction of approach (e.g. Dhul Hulaifah for Madinah arrivals, Yalamlam for Pakistan/Asia flights). Maintain purity and recite the Talbiyah continuously.',
      completed: true,
      duas: [
        {
          title: 'Talbiyah Prayer',
          arabic: 'لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لاَ شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكُ، لاَ شَرِيكَ لَكَ',
          transliteration: 'Labbayka Allāhumma labbayk, labbayka lā sharīka laka labbayk, inna al-ḥamda wa-n-ni‘mata laka wa-l-mulk, lā sharīka lak.',
          translation: 'Here I am, O Allah, here I am. Here I am, You have no partner, here I am. Verily all praise, grace, and sovereignty belong to You. You have no partner.'
        }
      ]
    },
    {
      id: 2,
      title: 'Tawaf',
      subtitle: 'Circling the Holy Kaaba seven times.',
      description: 'Begin at the Black Stone (Hajr al-Aswad) and circumambulate the Kaaba seven times in an anti-clockwise direction, keeping the Kaaba on your left.',
      details: 'Pray 2 Rakat behind Maqam Ibrahim or anywhere in the Masjid al-Haram after completing 7 rounds, then drink Zamzam water.',
      completed: false,
      duas: [
        {
          title: 'Between Yamani Corner & Hajr al-Aswad',
          arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
          transliteration: 'Rabbanā ātinā fi-d-dunyā ḥasanatan wa-fi-l-ākhirati ḥasanatan wa-qinā ‘adhāba-n-nār.',
          translation: 'Our Lord, give us in this world that which is good and in the Hereafter that which is good, and save us from the punishment of the Fire.'
        }
      ]
    },
    {
      id: 3,
      title: "Sa'i",
      subtitle: 'Walking between Safa and Marwah.',
      description: "Walk seven times between the hills of Safa and Marwah, starting at Safa and ending at Marwah, reflecting on the devotion of Hajar (AS).",
      details: "Men run lightly between the green light markers. Make dua at the top of Safa and Marwah facing the Qibla.",
      completed: false,
      duas: [
        {
          title: "Starting Sa'i at Safa",
          arabic: 'إِنَّ الصَّفَا وَالْمَرْوَةَ مِن شَعَائِرِ اللَّهِ',
          transliteration: 'Inna-ṣ-Ṣafā wa-l-Marwata min sha‘ā’iri-llāh.',
          translation: 'Indeed, Safa and Marwah are among the symbols of Allah.'
        }
      ]
    },
    {
      id: 4,
      title: 'Halq / Taqsir',
      subtitle: 'Shaving or trimming the hair.',
      description: 'To complete the Umrah and exit the state of Ihram, men should shave their heads (Halq) or trim their hair evenly (Taqsir). Women trim a fingertip\'s length of hair.',
      details: 'Once completed, all Ihram restrictions are lifted, and your Umrah is officially complete. May Allah accept your worship!',
      completed: false
    }
  ]);

  const toggleStep = (id: number) => {
    setSteps(prev => prev.map(s => s.id === id ? { ...s, completed: !s.completed } : s));
  };

  const completedCount = steps.filter(s => s.completed).length;
  const progressPercent = Math.round((completedCount / steps.length) * 100);

  return (
    <div className="min-h-screen bg-[#f7f9fb] text-[#191c1e] pb-28">
      {/* Top Bar Header */}
      <header className="sticky top-0 z-50 flex items-center justify-between px-5 h-14 bg-[#131b2e] text-white shadow-md">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-1 hover:bg-white/10 rounded-full transition-colors">
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-orange-400 text-xl font-bold">mosque</span>
            <span className="font-bold text-lg font-['Plus_Jakarta_Sans'] text-white">Ritual Guide</span>
          </div>
        </div>
        <button onClick={() => navigate('/packages/all')} className="p-2 hover:bg-white/10 rounded-full text-white">
          <Search className="w-5 h-5" />
        </button>
      </header>

      {/* Main Container */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Hero Section */}
        <section className="relative rounded-3xl overflow-hidden h-64 md:h-80 shadow-md">
          <img 
            alt="Kaaba Makkah" 
            className="w-full h-full object-cover" 
            src="https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=1200"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent"></div>
          <div className="absolute bottom-6 left-6 right-6 text-white">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#ffb690] bg-black/60 px-3 py-1 rounded-full backdrop-blur-sm border border-orange-500/30">
                Interactive Spiritual Guide
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold font-['Plus_Jakarta_Sans'] text-white">
              Your Umrah & Haj Journey
            </h1>
            <p className="text-xs md:text-sm text-slate-200 mt-1 max-w-md">
              Follow these sacred steps with intention and peace. Mark steps completed as you perform your rites.
            </p>

            {/* Progress Bar */}
            <div className="mt-4 bg-white/20 backdrop-blur-md rounded-2xl p-3 border border-white/20">
              <div className="flex justify-between items-center text-xs text-white font-semibold mb-1">
                <span>Sacred Progress</span>
                <span>{completedCount} of {steps.length} Steps Completed ({progressPercent}%)</span>
              </div>
              <div className="w-full bg-white/30 rounded-full h-2 overflow-hidden">
                <div 
                  className="bg-[#fd761a] h-full transition-all duration-500" 
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Steps List */}
        <section className="flex flex-col gap-6 relative">
          {steps.map((step) => (
            <div 
              key={step.id}
              className={`relative z-10 flex flex-col md:flex-row gap-4 bg-white rounded-3xl p-6 shadow-sm border transition-all duration-300 ${
                step.completed ? 'border-emerald-200 bg-emerald-50/20' : 'border-[#e0e3e5]'
              }`}
            >
              <div className="md:w-16 flex items-start justify-between md:justify-center">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ring-4 ring-white shadow-md ${
                  step.completed ? 'bg-emerald-600 text-white' : 'bg-[#fd761a] text-white'
                }`}>
                  {step.completed ? <Check className="w-6 h-6" /> : step.id}
                </div>
                <label className="flex items-center cursor-pointer md:hidden">
                  <input 
                    type="checkbox"
                    checked={step.completed}
                    onChange={() => toggleStep(step.id)}
                    className="w-6 h-6 text-orange-600 rounded border-slate-300 focus:ring-orange-500 cursor-pointer"
                  />
                </label>
              </div>

              <div className="flex-1 flex flex-col gap-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-xl font-bold text-[#131b2e] font-['Plus_Jakarta_Sans'] flex items-center gap-2">
                      {step.title}
                      {step.completed && (
                        <span className="text-xs bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full font-semibold">
                          Done
                        </span>
                      )}
                    </h2>
                    <p className="text-xs font-semibold text-[#9d4300] mt-0.5">{step.subtitle}</p>
                  </div>
                  <label className="hidden md:flex items-center gap-2 cursor-pointer bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100">
                    <input 
                      type="checkbox"
                      checked={step.completed}
                      onChange={() => toggleStep(step.id)}
                      className="w-5 h-5 text-orange-600 rounded border-slate-300 focus:ring-orange-500 cursor-pointer"
                    />
                    <span className="text-xs font-semibold text-slate-700">Mark Completed</span>
                  </label>
                </div>

                <div className="bg-[#f7f9fb] rounded-2xl p-4 border border-[#e0e3e5] text-xs text-[#191c1e] leading-relaxed">
                  {step.description}
                </div>

                {step.details && (
                  <p className="text-[11px] text-[#45464d] italic px-1">
                    💡 <span className="font-semibold">Scholar Tip:</span> {step.details}
                  </p>
                )}

                {/* Actions */}
                <div className="flex flex-wrap gap-3 mt-2">
                  {step.id === 1 && (
                    <>
                      <button 
                        onClick={() => setActiveModal('talbiyah')}
                        className="bg-[#9d4300] hover:bg-[#fd761a] text-white text-xs font-semibold px-5 py-2.5 rounded-2xl transition-colors flex items-center gap-2"
                      >
                        <BookOpen className="w-4 h-4" /> Read Talbiyah
                      </button>
                      <button 
                        onClick={() => setActiveModal('miqat')}
                        className="bg-white hover:bg-slate-100 text-[#191c1e] text-xs font-semibold px-5 py-2.5 rounded-2xl border border-slate-300 transition-colors flex items-center gap-2"
                      >
                        <Info className="w-4 h-4 text-[#9d4300]" /> Miqat Details
                      </button>
                    </>
                  )}
                  {step.id === 2 && (
                    <button 
                      onClick={() => setActiveModal('tawaf')}
                      className="bg-[#9d4300] hover:bg-[#fd761a] text-white text-xs font-semibold px-5 py-2.5 rounded-2xl transition-colors flex items-center gap-2"
                    >
                      <BookOpen className="w-4 h-4" /> Tawaf Du'as
                    </button>
                  )}
                  {step.id === 3 && (
                    <button 
                      onClick={() => setActiveModal('sai')}
                      className="bg-[#9d4300] hover:bg-[#fd761a] text-white text-xs font-semibold px-5 py-2.5 rounded-2xl transition-colors flex items-center gap-2"
                    >
                      <BookOpen className="w-4 h-4" /> Sa'i Supplications
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </section>
      </main>

      {/* Modal Dialog for Du'as & Guidance */}
      {activeModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-lg text-[#131b2e] font-['Plus_Jakarta_Sans'] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#fd761a]" />
                {activeModal === 'talbiyah' && 'Talbiyah Prayer'}
                {activeModal === 'miqat' && 'Miqat Locations Guide'}
                {activeModal === 'tawaf' && 'Tawaf Supplications'}
                {activeModal === 'sai' && 'Sa\'i Supplications'}
              </h3>
              <button onClick={() => setActiveModal(null)} className="p-1 hover:bg-slate-100 rounded-full">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            {activeModal === 'talbiyah' && (
              <div className="space-y-4 text-center">
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 text-right">
                  <p className="text-2xl font-serif text-slate-800 leading-loose">
                    لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لاَ شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكُ، لاَ شَرِيكَ لَكَ
                  </p>
                </div>
                <div className="bg-slate-50 rounded-2xl p-4 text-left space-y-2 text-xs">
                  <p className="font-semibold text-slate-700">Transliteration:</p>
                  <p className="text-slate-600 italic">
                    "Labbayka Allāhumma labbayk, labbayka lā sharīka laka labbayk, inna al-ḥamda wa-n-ni‘mata laka wa-l-mulk, lā sharīka lak."
                  </p>
                  <p className="font-semibold text-slate-700 pt-2">Translation:</p>
                  <p className="text-slate-600">
                    "Here I am, O Allah, here I am. Here I am, You have no partner, here I am. Verily all praise, grace, and sovereignty belong to You. You have no partner."
                  </p>
                </div>
              </div>
            )}

            {activeModal === 'miqat' && (
              <div className="space-y-3 text-xs text-slate-700">
                <p className="font-medium">The Miqat is the designated boundary where pilgrims must assume Ihram before proceeding to Makkah:</p>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                  <p className="font-bold text-[#131b2e]">1. Dhul Hulaifah (Abyar Ali)</p>
                  <p className="text-slate-600">For pilgrims arriving from Madinah (410 km from Makkah).</p>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                  <p className="font-bold text-[#131b2e]">2. Yalamlam</p>
                  <p className="text-slate-600">For pilgrims arriving by air from Pakistan, India, Yemen, and Southeast Asia.</p>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                  <p className="font-bold text-[#131b2e]">3. Qarn al-Manazil (Al-Sail Al-Kabeer)</p>
                  <p className="text-slate-600">For pilgrims arriving from Taif and Najd.</p>
                </div>
              </div>
            )}

            {activeModal === 'tawaf' && (
              <div className="space-y-4">
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-right">
                  <p className="text-xl font-serif text-slate-800">
                    رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ
                  </p>
                </div>
                <div className="text-xs text-slate-600 space-y-1">
                  <p className="font-semibold text-slate-800">Rukn al-Yamani to Hajr al-Aswad:</p>
                  <p className="italic">"Rabbanā ātinā fi-d-dunyā ḥasanatan wa-fi-l-ākhirati ḥasanatan wa-qinā ‘adhāba-n-nār."</p>
                  <p>"Our Lord, give us in this world that which is good and in the Hereafter that which is good, and save us from the punishment of the Fire."</p>
                </div>
              </div>
            )}

            {activeModal === 'sai' && (
              <div className="space-y-4">
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-right">
                  <p className="text-xl font-serif text-slate-800">
                    إِنَّ الصَّفَا وَالْمَرْوَةَ مِن شَعَائِرِ اللَّهِ
                  </p>
                </div>
                <div className="text-xs text-slate-600 space-y-1">
                  <p className="font-semibold text-slate-800">Recite when ascending Safa:</p>
                  <p className="italic">"Inna-ṣ-Ṣafā wa-l-Marwata min sha‘ā’iri-llāh."</p>
                  <p>"Indeed, Safa and Marwah are among the symbols of Allah."</p>
                </div>
              </div>
            )}

            <button 
              onClick={() => setActiveModal(null)}
              className="w-full py-3 bg-[#131b2e] text-white text-xs font-bold rounded-2xl mt-4"
            >
              Close Guide
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
