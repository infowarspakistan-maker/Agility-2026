import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, HelpCircle, Landmark, ShieldCheck, Map, Clock, ArrowRight } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { NeumorphicCornerContours } from '@/src/components/ui/NeumorphicDecor';
import FAQSchema from '@/src/components/FAQSchema';

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQSection {
  title: string;
  icon: any;
  items: FAQItem[];
}

const FAQ_DATA: FAQSection[] = [
  {
    title: 'Umrah & Haj',
    icon: Landmark,
    items: [
      {
        question: 'What is the required passport validity for Umrah?',
        answer: 'Your passport must be valid for at least 6 months from your date of departure. We also recommend having at least two blank pages for visa stamping.'
      },
      {
        question: 'Are vaccinations mandatory for religious travel?',
        answer: 'Yes, Meningococcal (Meningitis) vaccination is mandatory. Depending on current health advisories, COVID-19 or Polio vaccinations may also be required. We will provide the latest requirements upon booking.'
      },
      {
        question: 'Can I perform Umrah alone or do I need a group?',
        answer: 'We offer both group and private Umrah packages. Group packages are more cost-effective and include guided tours, while private packages offer more flexibility and personalized transport.'
      }
    ]
  },
  {
    title: 'Visa Services',
    icon: ShieldCheck,
    items: [
      {
        question: 'How to apply for a 1-year multiple-entry Umrah visa?',
        answer: 'Submit your passport copy (minimum 6 months validity), 1 white-background photograph, and CNIC copy online with Agility Travels Lahore. Approved applicants receive a 365-day multiple-entry Saudi Tourist & Umrah e-visa (PKR 45,000) allowing up to 90 cumulative days of stay per year.'
      },
      {
        question: 'What are the Nusuk app requirements?',
        answer: 'Every pilgrim traveling for Umrah must install the official Nusuk mobile app and register using their passport number and issued Saudi visa number to book Umrah arrival time slots and Masjid an-Nabawi Rawdah (Riyadh ul-Jannah) permits.'
      },
      {
        question: 'What is the Umrah visa only price 2026 without flight ticket?',
        answer: 'Our 2026 Umrah Visa Only price from Lahore starts at PKR 56,000 (including Saudi medical insurance and BRN coordination). Land-only Umrah packages without flight tickets start from PKR 98,000.'
      },
      {
        question: 'When does the Hajj Season Dhu al-Hijjah Umrah suspension apply in 2026?',
        answer: 'Saudi authorities pause seasonal Umrah visa issuance in late Shawwal / Dhu al-Qi’dah ahead of Hajj operations, restricting Makkah access to official Hajj permit holders through mid-Dhu al-Hijjah before reopening cleanly for the new Umrah season.'
      },
      {
        question: 'What documents are needed for a Saudi Arab Visa or Umrah Visa?',
        answer: 'Typically, for a Saudi Arab Visa (Tourist or Umrah), we require a clear scanned copy of your passport (first two pages), a white background photograph, and your CNIC copy. Call Agility Travels at 03154256263 for a customized document checklist based on your profile.'
      },
      {
        question: 'How long does Dubai Visit Visa (UAE) processing take?',
        answer: 'Dubai Visit Visa processing usually takes 24 to 48 hours for most applicants. We provide 30-day and 60-day UAE visa options from Lahore with a 100% success rate. Contact us at 03154256263 for express service.'
      },
      {
        question: 'Can I get a Saudi Arab Visa on arrival?',
        answer: 'Currently, most Pakistani passport holders require a pre-processed E-visa or sticker visa. Agility Travels handles the entire E-visa process remotely for your convenience.'
      }
    ]
  },
  {
    title: 'Domestic Pakistan Tours',
    icon: Map,
    items: [
      {
        question: 'Is it safe to travel to Northern Pakistan?',
        answer: 'Yes, areas like Hunza, Skardu, and Naran are very safe for tourists. We provide experienced local drivers and choose verified hotels to ensure your safety and comfort.'
      },
      {
        question: 'What should I pack for a Hunza/Skardu trip?',
        answer: 'Even in summer, nights can be cold. Pack layers, sturdy walking shoes, sunblock, and any specific personal medications. For winter trips, heavy woollens and thermal wear are essential.'
      }
    ]
  },
  {
    title: 'Booking & Payments',
    icon: Clock,
    items: [
      {
        question: 'What are the available payment methods?',
        answer: 'We accept direct bank transfers to our HBL account, Easypaisa, JazzCash, and cash payments at our Lahore branch. We are currently working on integrating online Credit/Debit card payments.'
      },
      {
        question: 'What is your cancellation policy?',
        answer: 'Cancellations 30 days before departure are eligible for a 75% refund. 15-30 days receive 50%. Cancellations within 15 days of departure or non-refundable bookings (like certain flight deals) may not be eligible for a refund. Please check specific package terms.'
      }
    ]
  }
];

function AccordionItem({ item, isOpen, onClick }: { item: FAQItem; isOpen: boolean; onClick: () => void }) {
  return (
    <div className="border-b border-slate-300/60 last:border-0">
      <button
        type="button"
        onClick={onClick}
        className="w-full py-5 flex justify-between items-center text-left hover:text-orange-600 transition-colors group cursor-pointer"
      >
        <span className="font-bold text-[#111827] group-hover:text-orange-600 transition-colors pr-4">{item.question}</span>
        <div className="w-9 h-9 rounded-full neu-btn flex items-center justify-center shrink-0">
          <ChevronDown
            className={cn(
              "text-slate-600 transition-transform duration-300",
              isOpen && "rotate-180 text-orange-600"
            )}
            size={18}
          />
        </div>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="pb-5">
              <p className="neu-inset-sm p-4 text-sm text-[#334155] leading-relaxed font-medium">
                {item.answer}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<string | null>(null);

  const toggle = (id: string) => {
    setOpenIndex(openIndex === id ? null : id);
  };

  const flattenedFaqs = FAQ_DATA.flatMap((section) => section.items);

  return (
    <div className="min-h-screen bg-[#E6ECF2] pt-28 pb-20 px-4 relative overflow-hidden">
      <NeumorphicCornerContours />
      <FAQSchema items={flattenedFaqs} id="faq-jsonld-schema" />
      <div className="max-w-4xl mx-auto relative z-10">
        <div className="text-center mb-14">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-16 h-16 neu-surface-sm text-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-6"
          >
            <HelpCircle size={30} />
          </motion.div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-[#111827] tracking-tight mb-4">
            Frequently Asked <span className="text-orange-500">Questions</span>
          </h1>
          <p className="text-slate-600 max-w-md mx-auto font-medium">
            Everything you need to know about your next spiritual or leisure journey with Agility Travels.
          </p>
        </div>

        <div className="space-y-8">
          {FAQ_DATA.map((section, sIdx) => (
            <div key={section.title} className="neu-surface p-7 md:p-10">
              <div className="flex items-center space-x-4 mb-6">
                <div className="w-12 h-12 neu-inset-sm rounded-2xl flex items-center justify-center text-orange-600">
                  <section.icon size={22} />
                </div>
                <h2 className="text-xl font-extrabold text-[#111827]">{section.title}</h2>
              </div>

              <div>
                {section.items.map((item, iIdx) => {
                  const id = `${sIdx}-${iIdx}`;
                  return (
                    <AccordionItem
                      key={id}
                      item={item}
                      isOpen={openIndex === id}
                      onClick={() => toggle(id)}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-14 neu-dark-panel rounded-[2.5rem] p-10 text-center text-white relative overflow-hidden">
          <div className="relative z-10">
            <h3 className="text-2xl font-extrabold mb-3">Still have questions?</h3>
            <p className="text-slate-300 mb-8 max-w-sm mx-auto text-sm font-medium">
              Our travel experts are available on WhatsApp 24/7 to help you with your specific queries.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <a
                href="https://wa.me/923154256263"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-2 neu-orange-btn px-8 py-4 text-sm font-extrabold"
              >
                <span>Chat on WhatsApp</span>
              </a>
              <Link
                to="/packages/umrah"
                className="inline-flex items-center gap-2 px-7 py-4 rounded-full neu-dark-card hover:bg-white/10 text-white text-sm font-extrabold transition-colors"
              >
                <span>Explore Umrah Packages</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
