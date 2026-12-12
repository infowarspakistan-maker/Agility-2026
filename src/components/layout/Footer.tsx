import { Link } from 'react-router-dom';
import { Facebook, Instagram, MessageCircle, Phone, Mail, MapPin, Compass } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="relative z-20 bg-[#0F172A] text-slate-300 pt-16 pb-10 border-t border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand Info */}
          <div className="space-y-5">
            <Link to="/" className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full neu-dark-card flex items-center justify-center text-[#F97316]">
                <Compass className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">
                Agility <span className="text-[#F97316]">Travels</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed max-w-xs text-slate-400">
              Premium travel agency specializing in spiritual journeys, visa assistance, corporate expos, and scenic tours.
            </p>
            <div className="flex space-x-3">
              <a
                href="https://www.facebook.com/agilitytravels29"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit our Facebook page"
                className="w-10 h-10 rounded-full neu-dark-card flex items-center justify-center text-slate-300 hover:text-[#F97316] transition-colors"
              >
                <Facebook size={17} aria-hidden="true" />
              </a>
              <a
                href="https://www.instagram.com/agilitytravels29"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit our Instagram page"
                className="w-10 h-10 rounded-full neu-dark-card flex items-center justify-center text-slate-300 hover:text-[#F97316] transition-colors"
              >
                <Instagram size={17} aria-hidden="true" />
              </a>
              <a
                href="https://www.tiktok.com/@agilitytravels"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit our TikTok page"
                className="w-10 h-10 rounded-full neu-dark-card flex items-center justify-center text-slate-300 hover:text-[#F97316] transition-colors"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5v3a3 3 0 0 1-3-3v11a7 7 0 0 1-14 0c0-3.35 2.3-6.17 5.42-6.85"/></svg>
              </a>
              <a
                href="https://wa.me/923154256263"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with Agility Travels on WhatsApp"
                className="w-10 h-10 rounded-full neu-dark-card flex items-center justify-center text-slate-300 hover:text-emerald-400 transition-colors"
              >
                <MessageCircle size={17} aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="text-white font-bold text-sm tracking-wide">Umrah Cities &amp; Clusters</h4>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
              <li><Link to="/umrah-packages-lahore" className="hover:text-[#F97316] transition-colors">Umrah Lahore</Link></li>
              <li><Link to="/umrah-packages-islamabad" className="hover:text-[#F97316] transition-colors">Umrah Islamabad</Link></li>
              <li><Link to="/umrah-packages-karachi" className="hover:text-[#F97316] transition-colors">Umrah Karachi</Link></li>
              <li><Link to="/umrah-packages-rawalpindi" className="hover:text-[#F97316] transition-colors">Umrah Rawalpindi</Link></li>
              <li><Link to="/umrah-packages-peshawar" className="hover:text-[#F97316] transition-colors">Umrah Peshawar</Link></li>
              <li><Link to="/umrah-packages-kpk" className="hover:text-[#F97316] transition-colors">Umrah KPK &amp; Swabi</Link></li>
              <li><Link to="/umrah-packages-azad-kashmir" className="hover:text-[#F97316] transition-colors">Umrah Azad Kashmir</Link></li>
              <li><Link to="/umrah-packages-sindh" className="hover:text-[#F97316] transition-colors">Umrah Sindh</Link></li>
              <li><Link to="/umrah-packages-sargodha" className="hover:text-[#F97316] transition-colors">Umrah Sargodha</Link></li>
              <li><Link to="/umrah-packages-sialkot" className="hover:text-[#F97316] transition-colors">Umrah Sialkot</Link></li>
              <li><Link to="/umrah-packages-faisalabad" className="hover:text-[#F97316] transition-colors">Umrah Faisalabad</Link></li>
              <li><Link to="/umrah-packages-multan" className="hover:text-[#F97316] transition-colors">Umrah Multan</Link></li>
              <li><Link to="/ramzan-umrah-packages" className="hover:text-[#F97316] transition-colors">Ramzan Umrah</Link></li>
              <li><Link to="/21-days-umrah-package" className="hover:text-[#F97316] transition-colors">21-Day Direct</Link></li>
              <li><Link to="/budget-umrah-packages" className="hover:text-[#F97316] transition-colors">Budget Umrah</Link></li>
              <li><Link to="/hajj-packages-2026-2027" className="hover:text-[#F97316] transition-colors">Hajj 2026–2027</Link></li>
              <li><Link to="/umrah-packages-prices" className="hover:text-[#F97316] transition-colors">2026 PKR Price List</Link></li>
              <li><Link to="/dubai-via-umrah-visa" className="hover:text-[#F97316] transition-colors">Dubai via Umrah</Link></li>
              <li><Link to="/umrah-golden-visa" className="hover:text-[#F97316] transition-colors">1-Year Golden Visa</Link></li>
              <li><Link to="/umrah-without-ticket" className="hover:text-[#F97316] transition-colors">Land-Only Umrah</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div className="space-y-5">
            <h4 className="text-white font-bold text-sm tracking-wide">Support &amp; Company</h4>
            <ul className="space-y-3 text-sm">
              <li><Link to="/about" className="hover:text-[#F97316] transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-[#F97316] transition-colors">Contact Us</Link></li>
              <li><Link to="/faq" className="hover:text-[#F97316] transition-colors">FAQs &amp; Requirements</Link></li>
              <li><Link to="/visa-status" className="hover:text-[#F97316] transition-colors">Track Visa Status</Link></li>
              <li><Link to="/terms" className="hover:text-[#F97316] transition-colors">Terms of Service</Link></li>
              <li><Link to="/privacy" className="hover:text-[#F97316] transition-colors">Privacy Policy</Link></li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="space-y-5">
            <h4 className="text-white font-bold text-sm tracking-wide">Contact Us</h4>
            <ul className="space-y-3.5 text-sm">
              <li className="flex items-start space-x-3">
                <MapPin size={17} className="text-[#F97316] shrink-0 mt-0.5" />
                <a
                  href="https://maps.app.goo.gl/24hdbwgyJhLuvWg97"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors underline decoration-slate-700 underline-offset-4"
                >
                  2nd Floor 315 Block N, Johar Town, Lahore, Pakistan 54782
                </a>
              </li>
              <li className="flex items-center space-x-3">
                <Phone size={17} className="text-[#F97316] shrink-0" />
                <div className="flex flex-col gap-0.5">
                  <a href="tel:+923154256263" className="hover:text-white transition-colors font-semibold">
                    0315 425 6263 (Call)
                  </a>
                  <a
                    href="https://wa.me/923154256263"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-emerald-400 hover:text-emerald-300 transition-colors"
                  >
                    WhatsApp Instant Desk
                  </a>
                  <a href="tel:+924232334872" className="text-xs text-slate-400 hover:text-white transition-colors">
                    Landline: +92 42 3233 4872
                  </a>
                </div>
              </li>
              <li className="flex items-center space-x-3">
                <Mail size={17} className="text-[#F97316] shrink-0" />
                <a href="mailto:contact@agilitytravels.com" className="hover:text-white transition-colors">
                  contact@agilitytravels.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800 text-center text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Agility Travels (Pvt) Ltd. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
