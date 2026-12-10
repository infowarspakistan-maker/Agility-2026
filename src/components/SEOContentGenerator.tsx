import { useState } from 'react';
import { Sparkles, Loader2, Copy, Check, FileBarChart2, PenSquare } from 'lucide-react';
import Markdown from 'react-markdown';
import { useToast } from './layout/ToastContext';
import SEOStrategyReport from './SEOStrategyReport';

const KEYWORD_PRESETS = [
  { label: 'Umrah Package Lahore', topic: '2026 Umrah Package Lahore (LHE) with Direct Saudi Airlines', type: 'Service' },
  { label: 'Umrah Package Islamabad', topic: 'Umrah Package Islamabad & Rawalpindi (ISB) 2026 PKR Prices', type: 'Service' },
  { label: 'Umrah Package Karachi', topic: '2026 Cheap & 5-Star Umrah Package Karachi (KHI) Direct Flights', type: 'Service' },
  { label: 'Umrah Package Sargodha', topic: 'Family Umrah Package Sargodha via Lahore & Islamabad Airports', type: 'Service' },
  { label: 'Umrah Package Sialkot', topic: '2026 Umrah Package Sialkot (SKT) & M-11 LHE Departures', type: 'Service' },
  { label: 'Umrah Package Faisalabad', topic: 'Umrah Package Faisalabad (LYP) Budget & Family PKR Deals', type: 'Service' },
  { label: 'Umrah Package Rawalpindi', topic: 'Umrah Package Rawalpindi Saddar Chaklala Direct ISB Flights', type: 'Service' },
  { label: 'Umrah Package Multan', topic: 'Umrah Package Multan (MUX) Direct Flights South Punjab 2026', type: 'Service' },
  { label: 'Ramzan Umrah Packages', topic: 'Ramzan Umrah Packages 2026 Pakistan (1st, 2nd & Last 10 Nights Ashra)', type: 'Category' },
  { label: '21 Days Umrah Package', topic: '21 Days Direct Saudi Airlines Umrah Package PKR Sharing Quad Triple Double', type: 'Product' },
  { label: 'Budget Umrah Package', topic: 'Budget & Cheap Economy Umrah Packages 2026 Pakistan PKR 235k', type: 'Category' },
  { label: 'Hajj Packages 2026-2027', topic: 'Private & VIP Hajj Packages 2026 and 2027 Pakistan Maktab A B', type: 'Service' },
  { label: 'Dubai via Umrah Visa', topic: 'Dubai via Umrah Visa & UAE Stopover Umrah Combo Packages Pakistan 2026', type: 'Category' },
];

export default function SEOContentGenerator() {
  const [activeView, setActiveView] = useState<'report' | 'generator'>('report');
  const [topic, setTopic] = useState('');
  const [type, setType] = useState('Service');
  const [wordCount, setWordCount] = useState(1500);
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const toast = useToast();

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setIsGenerating(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/ai/seo-generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: topic.trim(), type, wordCount }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setResult(data.data);
        toast.success('SEO content generated successfully!');
      } else {
        throw new Error(data.error || `Server returned status ${res.status}`);
      }
    } catch (err: any) {
      console.error(err);
      const message = err?.message || 'Failed to generate content.';
      setErrorMsg(message);
      toast.error(message);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="space-y-8">
      {/* Sub-view Switcher between SEO Strategy Report & AI Generator */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1.5 neu-inset rounded-2xl w-fit">
          <button
            type="button"
            onClick={() => setActiveView('report')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'report'
                ? 'neu-orange-btn text-white'
                : 'text-[#475569] hover:text-[#111827]'
            }`}
          >
            <FileBarChart2 size={14} />
            <span>SEO Strategy &amp; Progress Report</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveView('generator')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'generator'
                ? 'neu-orange-btn text-white'
                : 'text-[#475569] hover:text-[#111827]'
            }`}
          >
            <PenSquare size={14} />
            <span>AI Content Generator</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() =>
            copyToClipboard(
              `${typeof window !== 'undefined' ? window.location.origin : 'https://agilitytravels.com'}/sitemap.xml`,
              'sitemap'
            )
          }
          className="neu-btn px-4 py-2.5 rounded-xl text-xs font-bold text-[#111827] inline-flex items-center gap-2 w-fit whitespace-nowrap shrink-0 cursor-pointer"
        >
          {copied === 'sitemap' ? <Check size={14} className="text-[#059669]" /> : <Copy size={14} className="text-[#EA580C]" />}
          <span>{copied === 'sitemap' ? 'Copied sitemap.xml' : 'Copy Sitemap URL'}</span>
        </button>
      </div>

      {activeView === 'report' ? (
        <SEOStrategyReport />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-6">
            <div className="neu-surface rounded-[2.5rem] p-8 space-y-6">
              <div>
                <h3 className="text-lg font-extrabold text-[#111827]">AI SEO Cluster Writer</h3>
                <p className="text-xs text-[#475569] mt-1">
                  Generate meta tags, H1 headings, and long-form semantic copy aligned with Agility Travels keyword pillars.
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold text-[#475569]">Quick Pillar Presets</p>
                <div className="flex flex-wrap gap-1.5">
                  {KEYWORD_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setTopic(preset.topic);
                        setType(preset.type);
                      }}
                      className="neu-btn px-3 py-1.5 rounded-lg text-xs font-bold text-[#111827] hover:text-[#EA580C] transition-colors cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={handleGenerate} className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-[#111827] mb-2">
                    Main Topic / Primary Keyword
                  </label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g. Umrah Packages Lahore 2026"
                    className="w-full neu-inset rounded-xl px-4 py-3 outline-none font-medium text-sm text-[#111827]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#111827] mb-2">Page Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full neu-inset rounded-xl px-4 py-3 outline-none font-medium text-sm text-[#111827]"
                  >
                    <option value="Service">Service Page (1,500+ words)</option>
                    <option value="Category">Category Page (1,000 - 1,500 words)</option>
                    <option value="Product">Product Page (500 - 1,000 words)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#111827] mb-2">
                    Target Word Count
                  </label>
                  <input
                    type="number"
                    value={wordCount}
                    onChange={(e) => setWordCount(parseInt(e.target.value, 10) || 1000)}
                    min={300}
                    max={3500}
                    step={100}
                    className="w-full neu-inset rounded-xl px-4 py-3 outline-none font-mono tabular-nums font-medium text-sm text-[#111827]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isGenerating || !topic.trim()}
                  className="w-full neu-orange-btn text-white rounded-xl py-4 font-bold text-sm tracking-wide transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      <span>Generating Content...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={18} />
                      <span>Generate SEO Content</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            {errorMsg && (
              <div className="neu-surface rounded-2xl p-5 border border-rose-200 text-rose-700 text-sm font-medium">
                {errorMsg}
              </div>
            )}

            {result ? (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="neu-surface rounded-3xl p-6 relative group">
                    <button
                      type="button"
                      onClick={() => copyToClipboard(result.titleTag, 'title')}
                      className="absolute top-4 right-4 p-2 text-[#475569] hover:text-[#EA580C] neu-btn rounded-lg cursor-pointer"
                      aria-label="Copy title tag"
                    >
                      {copied === 'title' ? <Check size={16} /> : <Copy size={16} />}
                    </button>
                    <h3 className="text-xs font-bold text-[#475569] mb-2">Title Tag</h3>
                    <p className="text-sm text-[#111827] font-bold pr-8">{result.titleTag}</p>
                  </div>

                  <div className="neu-surface rounded-3xl p-6 relative group">
                    <button
                      type="button"
                      onClick={() => copyToClipboard(result.h1Heading, 'h1')}
                      className="absolute top-4 right-4 p-2 text-[#475569] hover:text-[#EA580C] neu-btn rounded-lg cursor-pointer"
                      aria-label="Copy H1 heading"
                    >
                      {copied === 'h1' ? <Check size={16} /> : <Copy size={16} />}
                    </button>
                    <h3 className="text-xs font-bold text-[#475569] mb-2">H1 Heading</h3>
                    <p className="text-sm text-[#111827] font-bold pr-8">{result.h1Heading}</p>
                  </div>
                </div>

                <div className="neu-surface rounded-3xl p-6 relative group">
                  <button
                    type="button"
                    onClick={() => copyToClipboard(result.metaDescription, 'meta')}
                    className="absolute top-4 right-4 p-2 text-[#475569] hover:text-[#EA580C] neu-btn rounded-lg cursor-pointer"
                    aria-label="Copy meta description"
                  >
                    {copied === 'meta' ? <Check size={16} /> : <Copy size={16} />}
                  </button>
                  <h3 className="text-xs font-bold text-[#475569] mb-2">Meta Description</h3>
                  <p className="text-sm text-[#111827] font-medium pr-8">{result.metaDescription}</p>
                </div>

                <div className="neu-surface rounded-3xl p-8 relative group">
                  <button
                    type="button"
                    onClick={() => copyToClipboard(result.content, 'content')}
                    className="absolute top-6 right-6 p-2 text-[#475569] hover:text-[#EA580C] neu-btn rounded-lg cursor-pointer"
                    aria-label="Copy markdown content"
                  >
                    {copied === 'content' ? <Check size={16} /> : <Copy size={16} />}
                  </button>
                  <h3 className="text-xs font-bold text-[#475569] mb-4">Semantic Body Content</h3>
                  <div className="prose prose-slate max-w-none text-sm">
                    <Markdown>{result.content}</Markdown>
                  </div>
                </div>
              </div>
            ) : (
              <div className="neu-surface rounded-[2.5rem] p-12 flex flex-col items-center justify-center text-center h-full min-h-[400px]">
                <Sparkles size={40} className="text-[#EA580C] mb-4" />
                <h3 className="text-xl font-extrabold text-[#111827] mb-2">Ready to Draft SEO Content</h3>
                <p className="text-sm text-[#475569] max-w-md">
                  Select one of your regional keyword presets or enter a custom query to generate meta titles, H1 tags, and structured body copy.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
