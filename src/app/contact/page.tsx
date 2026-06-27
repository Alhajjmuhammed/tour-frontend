import { MapPin, Phone, Mail, Clock, Send } from "lucide-react";

export const metadata = { title: "Contact Us | TanzaniaTourism" };

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="bg-[#0A7E8C] text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-teal-200 text-xs font-semibold uppercase tracking-[0.25em] mb-3">Get in Touch</p>
          <h1 className="text-4xl sm:text-5xl font-black mb-4">Contact Us</h1>
          <p className="text-teal-100 text-lg max-w-xl mx-auto">
            Have a question or want to work together? We&apos;d love to hear from you.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Contact Info */}
        <div className="space-y-8">
          <div>
            <h2 className="text-2xl font-black text-gray-900 mb-6">Our Information</h2>
            <ul className="space-y-5">
              <li className="flex items-start gap-4">
                <div className="w-11 h-11 bg-teal-50 rounded-xl flex items-center justify-center shrink-0">
                  <MapPin size={20} className="text-[#0A7E8C]" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">Address</p>
                  <p className="text-gray-500 text-sm mt-0.5">Dar es Salaam, Tanzania</p>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <div className="w-11 h-11 bg-teal-50 rounded-xl flex items-center justify-center shrink-0">
                  <Phone size={20} className="text-[#0A7E8C]" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">Phone</p>
                  <p className="text-gray-500 text-sm mt-0.5">+255 XXX XXX XXX</p>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <div className="w-11 h-11 bg-teal-50 rounded-xl flex items-center justify-center shrink-0">
                  <Mail size={20} className="text-[#0A7E8C]" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">Email</p>
                  <a href="mailto:info@tanzaniatourism.co.tz" className="text-[#0A7E8C] text-sm mt-0.5 hover:underline">
                    info@tanzaniatourism.co.tz
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <div className="w-11 h-11 bg-teal-50 rounded-xl flex items-center justify-center shrink-0">
                  <Clock size={20} className="text-[#0A7E8C]" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">Working Hours</p>
                  <p className="text-gray-500 text-sm mt-0.5">Mon – Fri, 8:00 AM – 6:00 PM (EAT)</p>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Contact Form */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <h2 className="text-2xl font-black text-gray-900 mb-6">Send a Message</h2>
          <form className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">First Name</label>
                <input
                  type="text"
                  placeholder="John"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A7E8C]/30 focus:border-[#0A7E8C]"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Last Name</label>
                <input
                  type="text"
                  placeholder="Doe"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A7E8C]/30 focus:border-[#0A7E8C]"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email</label>
              <input
                type="email"
                placeholder="john@example.com"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A7E8C]/30 focus:border-[#0A7E8C]"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Subject</label>
              <input
                type="text"
                placeholder="How can we help?"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A7E8C]/30 focus:border-[#0A7E8C]"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Message</label>
              <textarea
                rows={5}
                placeholder="Tell us more..."
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A7E8C]/30 focus:border-[#0A7E8C] resize-none"
              />
            </div>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 bg-[#0A7E8C] hover:bg-[#086e7a] text-white font-bold py-3 rounded-xl transition-all text-sm"
            >
              <Send size={16} /> Send Message
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
