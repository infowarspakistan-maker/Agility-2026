import { useState } from 'react';
import { motion } from 'motion/react';
import { MapPin, Phone, Mail, Send, Clock, MessageCircle, ExternalLink } from 'lucide-react';
import { useToast } from '@/src/components/layout/ToastContext';
import { NeumorphicCornerContours } from '@/src/components/ui/NeumorphicDecor';

export default function Contact() {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      toast.success("Message Sent Successfully! We will get back to you shortly.");
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
    }, 1500);
  };

  const contactMethods = [
    {
      icon: Phone,
      title: "Call Us",
      details: ["Mobile: 0315 425 6263", "Landline: +92 42 3233 4872"],
      description: "Mon-Sat from 9am to 6pm.",
      iconColor: "text-emerald-600",
      actionUrl: "tel:+923154256263",
      actionLabel: "Call 0315 425 6263",
      actionColor: "text-emerald-700",
      external: false
    },
    {
      icon: MessageCircle,
      title: "WhatsApp Us",
      details: ["0315 425 6263"],
      description: "Available for quick queries.",
      iconColor: "text-emerald-600",
      actionUrl: "https://wa.me/923154256263",
      actionLabel: "Chat on WhatsApp",
      actionColor: "text-emerald-700",
      external: true
    },
    {
      icon: Mail,
      title: "Email Us",
      details: ["contact@agilitytravels.com"],
      description: "We'll respond within 24 hours.",
      iconColor: "text-orange-600",
      actionUrl: "mailto:contact@agilitytravels.com",
      actionLabel: "Email Support",
      actionColor: "text-[#C2410C]",
      external: false
    },
    {
      icon: MapPin,
      title: "Visit Us",
      details: ["2nd Floor 315 Block N, Johar town", "Lahore, Pakistan 54782"],
      description: "Visit our main office.",
      iconColor: "text-blue-600",
      actionUrl: "https://maps.app.goo.gl/24hdbwgyJhLuvWg97",
      actionLabel: "Open in Google Maps",
      actionColor: "text-blue-700",
      external: true
    }
  ];

  return (
    <div className="min-h-screen bg-[#E6ECF2] pt-28 pb-20 relative overflow-hidden">
      <NeumorphicCornerContours />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header Section */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center space-x-2 neu-surface-sm text-orange-600 px-5 py-2.5 rounded-full font-extrabold text-xs uppercase tracking-widest mb-6"
          >
            <Clock size={15} />
            <span>24/7 Dedicated Support</span>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="text-4xl md:text-5xl font-extrabold text-[#111827] tracking-tight mb-5"
          >
            Get in <span className="text-orange-500">Touch</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="text-base md:text-lg text-[#475569] font-medium"
          >
            Whether you're planning a sacred pilgrimage, seeking study abroad opportunities, or booking a corporate EXPO package, our travel consultants are here to help.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contact Methods Cards */}
          <div className="lg:col-span-1 space-y-5">
            {contactMethods.map((method, index) => (
              <motion.div
                key={method.title}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + index * 0.08 }}
                className="neu-surface p-7"
              >
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 rounded-2xl neu-inset-sm flex items-center justify-center shrink-0">
                    <method.icon size={22} className={method.iconColor} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-extrabold text-[#111827] mb-1">{method.title}</h3>
                    <p className="text-xs text-[#475569] font-medium mb-2.5">{method.description}</p>
                    <div className="space-y-1">
                      {method.details.map((detail, idx) => (
                        <p key={idx} className="text-sm font-bold text-[#1E293B]">{detail}</p>
                      ))}
                    </div>
                    {method.actionUrl && (
                      <a
                        href={method.actionUrl}
                        target={method.external ? "_blank" : undefined}
                        rel={method.external ? "noopener noreferrer" : undefined}
                        className={`mt-4 inline-flex items-center gap-2 neu-btn px-4 py-2 text-xs font-extrabold ${method.actionColor}`}
                      >
                        <method.icon size={14} />
                        <span>{method.actionLabel}</span>
                        {method.external && <ExternalLink size={12} />}
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="lg:col-span-2 neu-surface-lg p-8 md:p-12"
          >
            <div className="mb-8">
              <h2 className="text-2xl font-extrabold text-[#111827] mb-2">Send us a Message</h2>
              <p className="text-[#475569] font-medium text-sm">Fill out the form below and our team will get back to you promptly.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label htmlFor="name" className="text-[11px] font-extrabold text-[#475569] uppercase tracking-widest ml-1">Full Name</label>
                  <input
                    id="name"
                    required
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="John Doe"
                    className="w-full neu-inset px-5 py-4 font-semibold text-sm text-[#111827] placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="email" className="text-[11px] font-extrabold text-[#475569] uppercase tracking-widest ml-1">Email Address</label>
                  <input
                    id="email"
                    required
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="john@example.com"
                    className="w-full neu-inset px-5 py-4 font-semibold text-sm text-[#111827] placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label htmlFor="phone" className="text-[11px] font-extrabold text-[#475569] uppercase tracking-widest ml-1">Phone Number</label>
                  <input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+92 3XX XXXXXXX"
                    className="w-full neu-inset px-5 py-4 font-semibold text-sm text-[#111827] placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="subject" className="text-[11px] font-extrabold text-[#475569] uppercase tracking-widest ml-1">Subject</label>
                  <select
                    id="subject"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full neu-inset px-5 py-4 font-semibold text-sm text-[#111827] focus:outline-none appearance-none"
                  >
                    <option value="" disabled>Select Inquiry Type</option>
                    <option value="umrah">Umrah & Haj Packages</option>
                    <option value="study">Study Abroad Assistance</option>
                    <option value="expo">EXPO & Corporate Bookings</option>
                    <option value="visa">Visa Services</option>
                    <option value="other">Other Inquiry</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="message" className="text-[11px] font-extrabold text-[#475569] uppercase tracking-widest ml-1">Message</label>
                <textarea
                  id="message"
                  required
                  rows={5}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="How can we help you?"
                  className="w-full neu-inset px-5 py-4 font-semibold text-sm text-[#111827] placeholder:text-slate-400 focus:outline-none resize-none"
                ></textarea>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full neu-orange-btn py-4 px-8 flex items-center justify-center space-x-2 text-sm uppercase tracking-wider cursor-pointer disabled:opacity-70"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Send Message</span>
                      <Send size={17} />
                    </>
                  )}
                </button>
                <a
                  href={`https://wa.me/923154256263?text=${encodeURIComponent(
                    `Hello Agility Travels, my name is ${formData.name || 'a traveler'}. ${formData.subject ? `Inquiry (${formData.subject}): ` : ''}${formData.message || 'I would like to inquire about a package.'}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full neu-btn py-4 px-6 flex items-center justify-center gap-2 text-sm font-extrabold uppercase tracking-wider text-emerald-700"
                >
                  <MessageCircle size={17} />
                  <span>Instant WhatsApp Inquiry</span>
                </a>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
