import { Link } from 'react-router-dom';
import { Facebook, Instagram, Twitter, Phone, Mail, MapPin, Plane, MessageCircle } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Brand Info */}
          <div className="space-y-6">
            <Link to="/" className="flex items-center space-x-2">
              <div className="bg-orange-500 p-2 rounded-lg">
                <Plane className="text-white w-6 h-6" />
              </div>
              <span className="text-2xl font-bold text-white tracking-tight">
              Agility <span className="text-orange-500">Travels</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed max-w-xs text-slate-400">
              Premium travel agency specializing in spiritual journeys, visa assistance, and scenic tours. Experience the world with Agility Travels.
            </p>
            <div className="flex space-x-4">
              <a href="https://www.facebook.com/agilitytravels29" target="_blank" rel="noopener noreferrer" aria-label="Visit our Facebook page" className="p-2 bg-slate-800 rounded-full hover:bg-orange-500 hover:text-white transition-all">
                <Facebook size={18} aria-hidden="true" />
              </a>
              <a href="https://www.instagram.com/agilitytravels29" target="_blank" rel="noopener noreferrer" aria-label="Visit our Instagram page" className="p-2 bg-slate-800 rounded-full hover:bg-orange-500 hover:text-white transition-all">
                <Instagram size={18} aria-hidden="true" />
              </a>
              <a href="https://www.tiktok.com/@agilitytravels" target="_blank" rel="noopener noreferrer" aria-label="Visit our TikTok page" className="p-2 bg-slate-800 rounded-full hover:bg-orange-500 hover:text-white transition-all flex items-center justify-center">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5v3a3 3 0 0 1-3-3v11a7 7 0 0 1-14 0c0-3.35 2.3-6.17 5.42-6.85"/></svg>
              </a>
              <a href="#" aria-label="Visit our Twitter page" className="p-2 bg-slate-800 rounded-full hover:bg-orange-500 hover:text-white transition-all">
                <Twitter size={18} aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-6">
            <h4 className="text-white font-semibold">Discovery</h4>
            <ul className="space-y-4 text-sm">
              <li><Link to="/packages/umrah" className="hover:text-orange-500 transition-colors">Umrah Packages</Link></li>
              <li><Link to="/packages/haj" className="hover:text-orange-500 transition-colors">Haj 2026 Registry</Link></li>
              <li><Link to="/packages/domestic-group" className="hover:text-orange-500 transition-colors">Northern Pakistan</Link></li>
              <li><Link to="/packages/visa" className="hover:text-orange-500 transition-colors">Visa Services</Link></li>
              <li><Link to="/blog" className="hover:text-orange-500 transition-colors">Blogs</Link></li>
              <li><Link to="/news" className="hover:text-orange-500 transition-colors">News</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div className="space-y-6">
            <h4 className="text-white font-semibold">Support</h4>
            <ul className="space-y-4 text-sm">
              <li><Link to="/contact" className="hover:text-orange-500 transition-colors">Contact Us</Link></li>
              <li><Link to="/faq" className="hover:text-orange-500 transition-colors">FAQs & Requirements</Link></li>
              <li><Link to="/placeholder/terms" className="hover:text-orange-500 transition-colors">Terms of Service</Link></li>
              <li><Link to="/placeholder/privacy" className="hover:text-orange-500 transition-colors">Privacy Policy</Link></li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="space-y-6">
            <h4 className="text-white font-semibold">Contact Us</h4>
            <ul className="space-y-4 text-sm">
              <li className="flex items-start space-x-3">
                <MapPin size={18} className="text-orange-500 shrink-0 mt-0.5" />
                <span>2nd Floor 315 Block N, Johar town, Lahore, Pakistan 54782</span>
              </li>
              <li className="flex items-center space-x-3">
                <Phone size={18} className="text-orange-500 shrink-0" />
                <div className="flex flex-col">
                  <span>0315 425 6263 (Mobile & WhatsApp)</span>
                  <span className="text-xs text-slate-400">Landline: +92 42 3233 4872</span>
                </div>
              </li>
              <li className="flex items-center space-x-3">
                <Mail size={18} className="text-orange-500 shrink-0" />
                <span>contact@agilitytravels.pk</span>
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
