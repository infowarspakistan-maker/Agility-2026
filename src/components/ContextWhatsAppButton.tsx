import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';

export interface WhatsAppPackageContext {
  title: string;
  price?: number;
  currency?: string;
}

export const WHATSAPP_CONTEXT_EVENT = 'agility:whatsapp-context';

export function emitWhatsAppContext(ctx: WhatsAppPackageContext | null) {
  window.dispatchEvent(new CustomEvent(WHATSAPP_CONTEXT_EVENT, { detail: ctx }));
}

export default function ContextWhatsAppButton() {
  const { pathname, search } = useLocation();
  const [packageCtx, setPackageCtx] = useState<WhatsAppPackageContext | null>(null);

  useEffect(() => {
    const handler = (event: Event) => {
      const customEvent = event as CustomEvent<WhatsAppPackageContext | null>;
      setPackageCtx(customEvent.detail || null);
    };
    window.addEventListener(WHATSAPP_CONTEXT_EVENT, handler);
    return () => window.removeEventListener(WHATSAPP_CONTEXT_EVENT, handler);
  }, []);

  useEffect(() => {
    if (!pathname.startsWith('/package/')) {
      setPackageCtx(null);
    }
  }, [pathname]);

  if (pathname.startsWith('/admin') || pathname.startsWith('/login')) {
    return null;
  }

  const getMessage = () => {
    if (pathname.startsWith('/package/') && packageCtx?.title) {
      const lowerTitle = packageCtx.title.toLowerCase();
      if (lowerTitle.includes('dubai') || lowerTitle.includes('uae')) {
        return `Hi, I need details on the ${packageCtx.title}${packageCtx.price ? ` (PKR ${packageCtx.price.toLocaleString()})` : ''} from Lahore.`;
      }
      const priceStr = packageCtx.price
        ? ` for ${packageCtx.currency || 'PKR'} ${packageCtx.price.toLocaleString()}`
        : '';
      return `Hi, I am interested in the ${packageCtx.title}${priceStr}. Can we discuss?`;
    }

    if (pathname === '/umrah-packages-prices') {
      return 'Hi, I am checking your 2026 Umrah Packages & PKR Price List (All-Inclusive & Land-Only) from Lahore. Can you share availability?';
    }
    if (pathname === '/umrah-packages-lahore') {
      return 'Hi, I need 2026 Umrah package rates and direct flight dates departing Lahore (LHE).';
    }
    if (pathname === '/umrah-packages-islamabad') {
      return 'Hi, I need 2026 Umrah package rates and direct flight dates departing Islamabad (ISB).';
    }
    if (pathname === '/umrah-packages-karachi') {
      return 'Hi, I need 2026 Umrah package rates and direct flight dates departing Karachi (KHI).';
    }
    if (pathname === '/umrah-packages-sargodha') {
      return 'Hi, I need 2026 Umrah package rates from Sargodha (via Lahore LHE or Islamabad ISB).';
    }
    if (pathname === '/dubai-via-umrah-visa') {
      return 'Hi, I need details and PKR pricing for a 2026 Dubai via Umrah Visa & Combo Package from Pakistan.';
    }
    if (pathname === '/umrah-golden-visa') {
      return 'Hi, I need details on the 1-Year Multiple-Entry Umrah Golden Visa (365-day Umrah visa Pakistan, PKR 45,000) from Lahore.';
    }
    if (pathname === '/umrah-without-ticket') {
      return 'Hi, I need details on the Umrah Package Without Ticket & Umrah Visa Only price 2026 from Lahore.';
    }
    if (pathname === '/umrah-suspension-2026') {
      return 'Hi, I need details on Hajj season Dhu al-Hijjah Umrah suspensions and next available Umrah dates.';
    }
    if (pathname === '/nusuk-umrah-2026') {
      return 'Hi, I need details on Nusuk app requirements for Umrah 2026 and Rawdah permit registration.';
    }
    if (pathname === '/visa-application') {
      const lowerSearch = search.toLowerCase();
      if (lowerSearch.includes('uae') || lowerSearch.includes('dubai')) {
        return 'Hi, I need details on the Dubai Tourist Visa from Lahore.';
      }
      return 'Hi, I am submitting my online visa application documents and need quick verification assistance.';
    }
    if (pathname.startsWith('/packages/umrah')) {
      return 'Hi, I need details on 2026 Umrah packages from Lahore and PKR rates.';
    }
    if (pathname.startsWith('/packages/visa')) {
      const lowerSearch = search.toLowerCase();
      if (lowerSearch.includes('saudi')) {
        return 'Hi, I need details on the Saudi Tourist & 1-Year Multiple-Entry Visa from Lahore.';
      }
      return 'Hi, I need details on the Dubai Tourist Visa from Lahore.';
    }
    if (pathname.startsWith('/packages/study-abroad')) {
      return 'Hi, I need details on Study in Finland admissions and student visa counseling from Lahore.';
    }
    return 'Hi, I need details on Umrah packages and Dubai / Saudi visas from Lahore.';
  };

  const whatsappUrl = `https://wa.me/923154256263?text=${encodeURIComponent(getMessage())}`;

  const label =
    pathname.startsWith('/package/') && packageCtx?.title
      ? 'Ask About Package'
      : pathname.startsWith('/packages/visa') && !search.toLowerCase().includes('saudi')
      ? 'Dubai Visa WhatsApp'
      : pathname === '/umrah-packages-prices'
      ? 'Umrah Price Quote'
      : pathname === '/umrah-packages-lahore'
      ? 'Lahore Umrah Quote'
      : pathname === '/umrah-packages-islamabad'
      ? 'Islamabad Quote'
      : pathname === '/umrah-packages-karachi'
      ? 'Karachi Quote'
      : pathname === '/umrah-packages-sargodha'
      ? 'Sargodha Quote'
      : pathname === '/dubai-via-umrah-visa'
      ? 'Dubai+Umrah Quote'
      : pathname === '/umrah-golden-visa'
      ? '1-Year Visa Help'
      : pathname === '/nusuk-umrah-2026'
      ? 'Nusuk Guide Help'
      : 'WhatsApp Desk';

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chat on WhatsApp: ${label}`}
      className="fixed bottom-24 left-4 lg:bottom-8 lg:left-8 z-[55] inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#10B981] hover:bg-[#059669] text-white text-xs font-extrabold tracking-wide shadow-[0_10px_25px_rgba(16,185,129,0.38)] border border-white/30 transition-all hover:scale-105 active:scale-95 whitespace-nowrap"
    >
      <MessageCircle size={17} className="shrink-0" />
      <span className="sm:hidden">WhatsApp</span>
      <span className="hidden sm:inline">{label}</span>
    </a>
  );
}
