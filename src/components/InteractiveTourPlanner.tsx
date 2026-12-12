import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Compass, Users, Calendar, ArrowRight, Check, SlidersHorizontal, MessageSquare, Landmark, Briefcase, GraduationCap, FileText, Landmark as Mosque } from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/src/components/layout/ToastContext';
import { NeumorphicCornerContours } from '@/src/components/ui/NeumorphicDecor';

const TRAVEL_SERVICES = [
  { id: 'umrah', title: 'Premium Umrah', desc: 'Pilgrimage with Holy Haram hotels', icon: Mosque },
  { id: 'haj', title: 'Haj 2026', desc: 'Official, guided, secure logistics', icon: Landmark },
  { id: 'tours', title: 'Northern Pakistan', desc: 'Hunza, Skardu, family & corporate trips', icon: Compass },
  { id: 'visa', title: 'Visa Consulting', desc: 'Saudi, Dubai, UK, USA, Europe visas', icon: FileText },
  { id: 'expo', title: 'Corporate Expo', desc: 'Trade show arrangements & business VIP', icon: Briefcase },
  { id: 'study', title: 'Study Abroad', desc: 'Admission & student visa guidance', icon: GraduationCap },
];

const HOTEL_STANDARDS = [
  { id: '3star', title: '3-Star Economy', desc: 'Comfortable, budget-friendly lodging' },
  { id: '4star', title: '4-Star Executive', desc: 'Premium luxury, close proximity' },
  { id: '5star', title: '5-Star Signature', desc: 'Ultimate luxury immediately facing Holy Courtyards' },
];

export default function InteractiveTourPlanner() {
  const toast = useToast();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    service: 'umrah',
    travelers: 2,
    hotelStandard: '4star',
    targetMonth: 'October 2026',
    fullName: '',
    phone: '',
    email: '',
    additionalNotes: ''
  });

  const handleServiceSelect = (serviceId: string) => {
    setFormData({ ...formData, service: serviceId });
    setStep(2);
  };

  const handleNextStep = () => {
    if (step === 2) {
      setStep(3);
    }
  };

  const handlePrevStep = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = formData.fullName.trim();
    const trimmedPhone = formData.phone.trim();
    if (!trimmedName || !trimmedPhone) {
      toast.error('Please provide your name and phone number.');
      return;
    }

    setLoading(true);
    try {
      const payload: Record<string, any> = {
        service: formData.service.trim().slice(0, 40) || 'umrah',
        travelers: Math.max(1, Math.min(500, Math.round(Number(formData.travelers) || 1))),
        hotelStandard: formData.hotelStandard.trim().slice(0, 40) || '4star',
        targetMonth: formData.targetMonth.trim().slice(0, 80) || 'Custom',
        fullName: trimmedName.slice(0, 120),
        phone: trimmedPhone.slice(0, 40),
        email: formData.email.trim().slice(0, 160),
        additionalNotes: formData.additionalNotes.trim().slice(0, 2000),
        createdAt: serverTimestamp(),
        status: 'pending'
      };
      if (auth.currentUser?.uid) {
        payload.userId = auth.currentUser.uid;
      }

      await addDoc(collection(db, 'customInquiries'), payload);

      toast.success('Your custom travel plan has been submitted successfully!');
      setStep(4);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, 'customInquiries');
      } catch (loggedErr) {
        console.error('Error saving custom plan:', loggedErr);
      }
      toast.error('Failed to submit plan. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getWhatsAppLink = () => {
    const serviceName = TRAVEL_SERVICES.find(s => s.id === formData.service)?.title || formData.service;
    const hotelDesc = HOTEL_STANDARDS.find(h => h.id === formData.hotelStandard)?.title || formData.hotelStandard;
    const text = `As-salam-alaikum Agility Travels! I would like to request a custom quote:
- *Service:* ${serviceName}
- *No. of Travelers:* ${formData.travelers} Persons
- *Standard:* ${hotelDesc}
- *Target Month:* ${formData.targetMonth}
- *My Name:* ${formData.fullName}
- *Contact:* ${formData.phone}
- *Additional notes:* ${formData.additionalNotes || 'None'}`;

    return `https://wa.me/923154256263?text=${encodeURIComponent(text)}`;
  };

  const serviceInfo = TRAVEL_SERVICES.find(s => s.id === formData.service);

  return (
    <section className="bg-[#E6ECF2] py-20 md:py-24 relative overflow-hidden" id="section-interactive-planner">
      <NeumorphicCornerContours className="z-[1]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
        {/* Title & Subtitle */}
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-14">
          <div className="inline-flex items-center gap-2 neu-surface-sm px-4 py-2 rounded-full text-[#111827] font-extrabold text-[11px] uppercase tracking-wider mb-4">
            <SlidersHorizontal size={13} className="text-[#1E293B]" />
            <span>Premium Customization Tool</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-black text-[#111827] tracking-tight leading-tight mb-4">
            Plan Your Journey <span className="text-[#F97316]">Your Way</span>
          </h2>
          <p className="text-sm md:text-base text-slate-600 font-medium leading-relaxed">
            Answer a few quick questions to design your custom itinerary. We will calculate lodging details, optimal flight schedules, and coordinate directly with you.
          </p>
        </div>

        {/* Dynamic Neumorphic Split Card */}
        <div className="max-w-4xl mx-auto rounded-[2.5rem] neu-surface-lg overflow-hidden min-h-[480px] flex flex-col md:flex-row">
          {/* Dark Navy Sidebar */}
          <div className="md:w-[34%] neu-dark-panel p-7 md:p-8 text-white flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-7">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#FB923C] to-[#EA580C] flex items-center justify-center text-white shadow-[0_6px_16px_rgba(249,115,22,0.4)] shrink-0">
                  <Compass size={22} />
                </div>
                <div>
                  <h4 className="font-extrabold text-xs tracking-wide uppercase text-orange-400 leading-tight">
                    Agility Travels Customizer
                  </h4>
                  <p className="text-[11px] text-slate-300 mt-0.5">Personalized Travel Desk</p>
                </div>
              </div>

              {/* Pill Progress Steps matching reference */}
              <div className="space-y-3">
                {[
                  { num: 1, label: 'Choose Service', desc: 'Select travel type' },
                  { num: 2, label: 'Preferences', desc: 'Travelers & standards' },
                  { num: 3, label: 'Inquiry Details', desc: 'Contact details' },
                  { num: 4, label: 'Complete', desc: 'Instant quote options' }
                ].map((s) => {
                  const isActive = step === s.num;
                  const isDone = step > s.num;
                  return (
                    <button
                      key={s.num}
                      type="button"
                      onClick={() => {
                        if (s.num <= step || s.num <= 3) setStep(s.num);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-full text-left transition-all cursor-pointer ${
                        isActive
                          ? 'bg-gradient-to-r from-[#FB923C] via-[#F97316] to-[#EA580C] text-white shadow-[0_8px_20px_rgba(249,115,22,0.38)]'
                          : isDone
                          ? 'bg-emerald-500/20 border border-emerald-400/30 text-emerald-100'
                          : 'bg-slate-600/45 border border-white/10 text-slate-200 hover:bg-slate-600/65'
                      }`}
                    >
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 ${
                          isActive
                            ? 'bg-white/25 text-white'
                            : isDone
                            ? 'bg-emerald-500 text-white'
                            : 'bg-slate-700/80 text-slate-200'
                        }`}
                      >
                        {isDone ? <Check size={13} /> : s.num}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold leading-tight truncate">{s.label}</p>
                        <p className={`text-[10px] truncate ${isActive ? 'text-orange-50' : 'text-slate-300'}`}>
                          {s.desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-white/10 text-[11px] text-slate-300 leading-relaxed">
              <span className="text-orange-400 font-bold">*</span> Guaranteed response from certified booking managers within <span className="text-orange-400 font-bold">2 Hours</span>.
            </div>
          </div>

          {/* Right Light Neumorphic Content Panel */}
          <div className="flex-grow bg-[#E6ECF2] p-7 md:p-10 flex flex-col justify-between">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  className="space-y-6"
                >
                  <div>
                    <h3 className="text-2xl font-black text-[#111827] mb-1">What service are you planning?</h3>
                    <p className="text-xs text-slate-600 font-medium">
                      Select the primary service to begin designing your quote.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {TRAVEL_SERVICES.map((srv) => {
                      const Icon = srv.icon;
                      const isSelected = formData.service === srv.id;
                      return (
                        <button
                          key={srv.id}
                          type="button"
                          onClick={() => handleServiceSelect(srv.id)}
                          className={`flex items-start text-left p-4 rounded-2xl transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-gradient-to-br from-[#FB923C] via-[#F97316] to-[#EA580C] text-white shadow-[6px_6px_16px_rgba(249,115,22,0.38),-4px_-4px_12px_rgba(255,255,255,0.75)] border border-white/25'
                              : 'neu-btn text-[#111827]'
                          }`}
                        >
                          <div
                            className={`w-11 h-11 rounded-xl flex items-center justify-center mr-3.5 shrink-0 ${
                              isSelected
                                ? 'bg-white/20 text-white border border-white/25 shadow-inner'
                                : 'neu-surface-sm text-[#1E293B]'
                            }`}
                          >
                            <Icon size={20} />
                          </div>
                          <div className="min-w-0">
                            <h4 className={`font-extrabold text-sm leading-tight ${isSelected ? 'text-white' : 'text-[#111827]'}`}>
                              {srv.title}
                            </h4>
                            <p className={`text-[11px] mt-1 leading-snug ${isSelected ? 'text-orange-50' : 'text-slate-600'}`}>
                              {srv.desc}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  className="space-y-6"
                >
                  <div>
                    <h3 className="text-2xl font-black text-[#111827] mb-1">Specify your parameters</h3>
                    <p className="text-xs text-slate-600 font-medium">
                      Help us optimize the accommodations and group transport size.
                    </p>
                  </div>

                  <div className="space-y-5">
                    {/* Traveler Counter */}
                    <div className="space-y-2">
                      <label className="text-[11px] font-extrabold text-slate-600 uppercase tracking-widest flex items-center">
                        <Users size={13} className="mr-2 text-slate-500" />
                        Number of Travelers
                      </label>
                      <div className="inline-flex items-center gap-3 neu-inset rounded-2xl p-2">
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, travelers: Math.max(1, formData.travelers - 1) })}
                          className="w-10 h-10 rounded-xl neu-btn text-[#111827] font-extrabold flex items-center justify-center cursor-pointer"
                        >
                          -
                        </button>
                        <span className="text-sm font-extrabold text-[#111827] px-3">
                          {formData.travelers} Person{formData.travelers > 1 ? 's' : ''}
                        </span>
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, travelers: formData.travelers + 1 })}
                          className="w-10 h-10 rounded-xl neu-btn text-[#111827] font-extrabold flex items-center justify-center cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Standard Rating */}
                    {['umrah', 'haj'].includes(formData.service) && (
                      <div className="space-y-2">
                        <label className="text-[11px] font-extrabold text-slate-600 uppercase tracking-widest">
                          Hotel & Accommodation Class
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {HOTEL_STANDARDS.map((h) => {
                            const active = formData.hotelStandard === h.id;
                            return (
                              <button
                                key={h.id}
                                type="button"
                                onClick={() => setFormData({ ...formData, hotelStandard: h.id })}
                                className={`p-3.5 text-left rounded-2xl transition-all cursor-pointer ${
                                  active
                                    ? 'bg-gradient-to-br from-[#FB923C] to-[#EA580C] text-white shadow-[0_8px_18px_rgba(249,115,22,0.3)]'
                                    : 'neu-btn text-[#111827]'
                                }`}
                              >
                                <h4 className={`text-xs font-extrabold ${active ? 'text-white' : 'text-[#111827]'}`}>
                                  {h.title}
                                </h4>
                                <p className={`text-[10px] mt-1 leading-snug ${active ? 'text-orange-50' : 'text-slate-600'}`}>
                                  {h.desc}
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Target Date */}
                    <div className="space-y-2">
                      <label className="text-[11px] font-extrabold text-slate-600 uppercase tracking-widest flex items-center">
                        <Calendar size={13} className="mr-2 text-slate-500" />
                        Preferred Month of Departure
                      </label>
                      <select
                        value={formData.targetMonth}
                        onChange={(e) => setFormData({ ...formData, targetMonth: e.target.value })}
                        className="w-full neu-inset rounded-2xl px-5 py-3.5 text-xs font-bold text-[#111827] focus:outline-none focus:ring-2 focus:ring-orange-500/40"
                      >
                        <option value="August 2026">August 2026</option>
                        <option value="September 2026">September 2026</option>
                        <option value="October 2026">October 2026</option>
                        <option value="November 2026">November 2026</option>
                        <option value="December 2026 (Winter Holidays)">December 2026 (Winter Holidays)</option>
                        <option value="Haj Season (Early 2027)">Haj Season (Early 2027)</option>
                        <option value="Later / Custom">Later / Custom Date</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-4">
                    <button
                      type="button"
                      onClick={handlePrevStep}
                      className="neu-btn px-5 py-2.5 rounded-full text-xs font-extrabold text-slate-700 uppercase cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="neu-orange-btn text-white font-extrabold py-3 px-7 rounded-full text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer"
                    >
                      <span>Next Step</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  className="space-y-5"
                >
                  <div>
                    <h3 className="text-2xl font-black text-[#111827] mb-1">Who should we prepare the quote for?</h3>
                    <p className="text-xs text-slate-600 font-medium">
                      Please enter your verified details to secure proper priority queues.
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-extrabold text-slate-600 uppercase tracking-widest ml-1">
                          Your Full Name *
                        </label>
                        <input
                          required
                          type="text"
                          value={formData.fullName}
                          onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                          placeholder="John Doe"
                          className="w-full neu-inset rounded-2xl px-4 py-3 text-xs font-semibold text-[#111827] placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-orange-500/40"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-extrabold text-slate-600 uppercase tracking-widest ml-1">
                          WhatsApp / Phone *
                        </label>
                        <input
                          required
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          placeholder="e.g. 0315 4256263"
                          className="w-full neu-inset rounded-2xl px-4 py-3 text-xs font-semibold text-[#111827] placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-orange-500/40"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-extrabold text-slate-600 uppercase tracking-widest ml-1">
                        Email Address (Optional)
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="john@example.com"
                        className="w-full neu-inset rounded-2xl px-4 py-3 text-xs font-semibold text-[#111827] placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-orange-500/40"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-extrabold text-slate-600 uppercase tracking-widest ml-1">
                        Special Requirements (Optional)
                      </label>
                      <textarea
                        rows={2}
                        value={formData.additionalNotes}
                        onChange={(e) => setFormData({ ...formData, additionalNotes: e.target.value })}
                        placeholder="Let us know of any special needs, flight preferences, or hotel requests..."
                        className="w-full neu-inset rounded-2xl px-4 py-3 text-xs font-semibold text-[#111827] placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-orange-500/40 resize-none"
                      />
                    </div>

                    <div className="flex justify-between items-center pt-3">
                      <button
                        type="button"
                        onClick={handlePrevStep}
                        className="neu-btn px-5 py-2.5 rounded-full text-xs font-extrabold text-slate-700 uppercase cursor-pointer"
                      >
                        Back
                      </button>
                      <button
                        type="submit"
                        disabled={loading}
                        className="neu-orange-btn text-white font-extrabold py-3.5 px-7 rounded-full text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer disabled:opacity-60"
                      >
                        {loading ? (
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <>
                            <span>Calculate & Request Quote</span>
                            <ArrowRight size={14} />
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </motion.div>
              )}

              {step === 4 && (
                <motion.div
                  key="step4"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-6 text-center py-4"
                >
                  <div className="w-16 h-16 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto shadow-[0_8px_20px_rgba(16,185,129,0.35)]">
                    <Check size={30} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-[#111827] mb-1">Quote Request Received!</h3>
                    <p className="text-xs text-slate-600 font-medium">
                      Your customized plan was securely submitted to our ticketing and reservations team.
                    </p>
                  </div>

                  <div className="neu-inset p-5 rounded-3xl text-left max-w-md mx-auto space-y-2.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-600 font-bold uppercase">Travel Service:</span>
                      <span className="text-[#111827] font-black">{serviceInfo?.title}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-600 font-bold uppercase">No. of Travelers:</span>
                      <span className="text-[#111827] font-black">
                        {formData.travelers} Person{formData.travelers > 1 ? 's' : ''}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-600 font-bold uppercase">Standard Requested:</span>
                      <span className="text-[#111827] font-black">
                        {HOTEL_STANDARDS.find(h => h.id === formData.hotelStandard)?.title || 'Standard'}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-600 font-bold uppercase">Departure Month:</span>
                      <span className="text-[#111827] font-black">{formData.targetMonth}</span>
                    </div>
                  </div>

                  <div className="space-y-3 max-w-md mx-auto pt-2">
                    <a
                      href={getWhatsAppLink()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full bg-[#10B981] hover:bg-[#059669] text-white font-extrabold py-3.5 px-8 rounded-full flex items-center justify-center gap-2.5 transition-all shadow-[0_8px_20px_rgba(16,185,129,0.35)] text-xs uppercase tracking-wider"
                    >
                      <MessageSquare size={16} />
                      <span>Connect with Agent on WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setStep(1);
                        setFormData({
                          service: 'umrah',
                          travelers: 2,
                          hotelStandard: '4star',
                          targetMonth: 'October 2026',
                          fullName: '',
                          phone: '',
                          email: '',
                          additionalNotes: ''
                        });
                      }}
                      className="text-xs font-extrabold text-[#EA580C] hover:underline cursor-pointer"
                    >
                      Plan Another Journey
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
