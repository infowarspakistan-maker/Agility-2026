import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Info,
  Sparkles,
  X,
  Check
} from 'lucide-react';
import { NeumorphicCornerContours } from '@/src/components/ui/NeumorphicDecor';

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
    <div className="min-h-screen bg-[#E6ECF2] text-[#111827] pt-28 pb-28 relative overflow-hidden">
      <NeumorphicCornerContours />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8 relative z-10">
        {/* Sub-navigation bar */}
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="neu-btn px-4 py-2.5 text-xs font-extrabold text-[#1E293B] flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <span className="neu-surface-sm px-4 py-2 text-[11px] font-extrabold uppercase tracking-widest text-orange-600">
            Interactive Spiritual Guide
          </span>
        </div>

        {/* Hero Section */}
        <section className="neu-surface-lg p-3">
          <div className="relative rounded-[24px] overflow-hidden h-64 md:h-80">
            <img
              alt="Kaaba Makkah"
              className="w-full h-full object-cover"
              src="https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?q=80&w=1200"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/95 via-[#0F172A]/50 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 text-white">
              <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight text-white">
                Your Umrah & Haj Journey
              </h1>
              <p className="text-xs md:text-sm text-slate-200 mt-1.5 max-w-lg font-medium">
                Follow these sacred steps with intention and peace. Mark steps completed as you perform your rites.
              </p>

              {/* Progress Bar */}
              <div className="mt-4 bg-[#0F172A]/80 backdrop-blur-md rounded-2xl p-3.5 border border-white/15">
                <div className="flex justify-between items-center text-xs text-white font-bold mb-2">
                  <span>Sacred Progress</span>
                  <span className="text-orange-400">{completedCount} of {steps.length} Steps ({progressPercent}%)</span>
                </div>
                <div className="w-full bg-white/20 rounded-full h-2.5 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-[#FF7A18] to-[#EA580C] h-full transition-all duration-500 rounded-full"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Steps List */}
        <section className="flex flex-col gap-6 relative">
          {steps.map((step) => (
            <div
              key={step.id}
              className={`relative z-10 flex flex-col md:flex-row gap-5 neu-surface p-6 md:p-7 transition-all duration-300 ${
                step.completed ? 'ring-2 ring-emerald-500/40' : ''
              }`}
            >
              <div className="md:w-16 flex items-start justify-between md:justify-center">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center font-extrabold text-lg shadow-md ${
                    step.completed
                      ? 'bg-emerald-600 text-white'
                      : 'neu-orange-btn'
                  }`}
                >
                  {step.completed ? <Check className="w-6 h-6" /> : step.id}
                </div>
                <button
                  type="button"
                  onClick={() => toggleStep(step.id)}
                  className={`md:hidden px-3.5 py-2 rounded-full text-xs font-extrabold cursor-pointer ${
                    step.completed ? 'bg-emerald-600 text-white' : 'neu-btn text-[#111827]'
                  }`}
                >
                  {step.completed ? 'Completed' : 'Mark Done'}
                </button>
              </div>

              <div className="flex-1 flex flex-col gap-3.5">
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <h2 className="text-xl font-extrabold text-[#111827] flex items-center gap-2.5">
                      {step.title}
                      {step.completed && (
                        <span className="text-[11px] bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full font-extrabold">
                          Done
                        </span>
                      )}
                    </h2>
                    <p className="text-xs font-bold text-orange-600 mt-0.5">{step.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleStep(step.id)}
                    className={`hidden md:flex items-center gap-2 px-4 py-2 rounded-full text-xs font-extrabold transition-all cursor-pointer shrink-0 ${
                      step.completed
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'neu-btn text-[#1E293B]'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{step.completed ? 'Completed' : 'Mark Completed'}</span>
                  </button>
                </div>

                <div className="neu-inset-sm p-4 text-xs md:text-sm text-[#1E293B] leading-relaxed font-medium">
                  {step.description}
                </div>

                {step.details && (
                  <p className="text-xs text-[#475569] italic px-1 font-medium">
                    <span className="font-extrabold text-[#111827] not-italic">Scholar Tip:</span> {step.details}
                  </p>
                )}

                {/* Actions */}
                <div className="flex flex-wrap gap-3 mt-1">
                  {step.id === 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => setActiveModal('talbiyah')}
                        className="neu-orange-btn text-xs font-extrabold px-5 py-2.5 flex items-center gap-2 cursor-pointer"
                      >
                        <BookOpen className="w-4 h-4" /> Read Talbiyah
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveModal('miqat')}
                        className="neu-btn text-[#111827] text-xs font-extrabold px-5 py-2.5 flex items-center gap-2 cursor-pointer"
                      >
                        <Info className="w-4 h-4 text-orange-600" /> Miqat Details
                      </button>
                    </>
                  )}
                  {step.id === 2 && (
                    <button
                      type="button"
                      onClick={() => setActiveModal('tawaf')}
                      className="neu-orange-btn text-xs font-extrabold px-5 py-2.5 flex items-center gap-2 cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4" /> Tawaf Du&apos;as
                    </button>
                  )}
                  {step.id === 3 && (
                    <button
                      type="button"
                      onClick={() => setActiveModal('sai')}
                      className="neu-orange-btn text-xs font-extrabold px-5 py-2.5 flex items-center gap-2 cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4" /> Sa&apos;i Supplications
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
        <div className="fixed inset-0 z-50 bg-[#0F172A]/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="neu-surface-lg max-w-lg w-full p-6 md:p-8 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-300/60 pb-3">
              <h3 className="font-extrabold text-lg text-[#111827] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-orange-500" />
                {activeModal === 'talbiyah' && 'Talbiyah Prayer'}
                {activeModal === 'miqat' && 'Miqat Locations Guide'}
                {activeModal === 'tawaf' && 'Tawaf Supplications'}
                {activeModal === 'sai' && "Sa'i Supplications"}
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="w-9 h-9 neu-btn flex items-center justify-center text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {activeModal === 'talbiyah' && (
              <div className="space-y-4 text-center">
                <div className="neu-dark-panel rounded-2xl p-5 text-right text-white">
                  <p className="text-2xl leading-loose">
                    لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لاَ شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكُ، لاَ شَرِيكَ لَكَ
                  </p>
                </div>
                <div className="neu-inset-sm p-4 text-left space-y-2 text-xs">
                  <p className="font-extrabold text-[#111827]">Transliteration:</p>
                  <p className="text-slate-700 italic">
                    &quot;Labbayka Allāhumma labbayk, labbayka lā sharīka laka labbayk, inna al-ḥamda wa-n-ni‘mata laka wa-l-mulk, lā sharīka lak.&quot;
                  </p>
                  <p className="font-extrabold text-[#111827] pt-2">Translation:</p>
                  <p className="text-slate-700 font-medium">
                    &quot;Here I am, O Allah, here I am. Here I am, You have no partner, here I am. Verily all praise, grace, and sovereignty belong to You. You have no partner.&quot;
                  </p>
                </div>
              </div>
            )}

            {activeModal === 'miqat' && (
              <div className="space-y-3 text-xs text-slate-700">
                <p className="font-semibold text-[#111827]">The Miqat is the designated boundary where pilgrims must assume Ihram before proceeding to Makkah:</p>
                <div className="neu-inset-sm p-3.5 space-y-1">
                  <p className="font-extrabold text-[#111827]">1. Dhul Hulaifah (Abyar Ali)</p>
                  <p className="text-slate-600">For pilgrims arriving from Madinah (410 km from Makkah).</p>
                </div>
                <div className="neu-inset-sm p-3.5 space-y-1">
                  <p className="font-extrabold text-[#111827]">2. Yalamlam</p>
                  <p className="text-slate-600">For pilgrims arriving by air from Pakistan, India, Yemen, and Southeast Asia.</p>
                </div>
                <div className="neu-inset-sm p-3.5 space-y-1">
                  <p className="font-extrabold text-[#111827]">3. Qarn al-Manazil (Al-Sail Al-Kabeer)</p>
                  <p className="text-slate-600">For pilgrims arriving from Taif and Najd.</p>
                </div>
              </div>
            )}

            {activeModal === 'tawaf' && (
              <div className="space-y-4">
                <div className="neu-dark-panel rounded-2xl p-4 text-right text-white">
                  <p className="text-xl leading-relaxed">
                    رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ
                  </p>
                </div>
                <div className="neu-inset-sm p-4 text-xs text-slate-700 space-y-1.5">
                  <p className="font-extrabold text-[#111827]">Rukn al-Yamani to Hajr al-Aswad:</p>
                  <p className="italic">&quot;Rabbanā ātinā fi-d-dunyā ḥasanatan wa-fi-l-ākhirati ḥasanatan wa-qinā ‘adhāba-n-nār.&quot;</p>
                  <p className="font-medium">&quot;Our Lord, give us in this world that which is good and in the Hereafter that which is good, and save us from the punishment of the Fire.&quot;</p>
                </div>
              </div>
            )}

            {activeModal === 'sai' && (
              <div className="space-y-4">
                <div className="neu-dark-panel rounded-2xl p-4 text-right text-white">
                  <p className="text-xl leading-relaxed">
                    إِنَّ الصَّفَا وَالْمَرْوَةَ مِن شَعَائِرِ اللَّهِ
                  </p>
                </div>
                <div className="neu-inset-sm p-4 text-xs text-slate-700 space-y-1.5">
                  <p className="font-extrabold text-[#111827]">Recite when ascending Safa:</p>
                  <p className="italic">&quot;Inna-ṣ-Ṣafā wa-l-Marwata min sha‘ā’iri-llāh.&quot;</p>
                  <p className="font-medium">&quot;Indeed, Safa and Marwah are among the symbols of Allah.&quot;</p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="w-full py-3.5 neu-orange-btn text-xs font-extrabold uppercase tracking-wider mt-4 cursor-pointer"
            >
              Close Guide
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
