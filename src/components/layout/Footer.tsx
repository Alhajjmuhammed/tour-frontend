import Link from "next/link";
import { MapPin, Phone, Mail, Facebook, Twitter, Instagram } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-[#0A7E8C] rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">T</span>
              </div>
              <span className="font-bold text-white text-lg">TanzaniaTourism</span>
            </div>
            <p className="text-sm leading-relaxed mb-4">
              Your verified gateway to Tanzania's finest hotels, tours, and dining experiences.
            </p>
            <div className="flex items-center gap-3">
              <a href="#" className="p-2 rounded-lg bg-gray-800 hover:bg-[#0A7E8C] transition-colors"><Facebook size={16} /></a>
              <a href="#" className="p-2 rounded-lg bg-gray-800 hover:bg-[#0A7E8C] transition-colors"><Twitter size={16} /></a>
              <a href="#" className="p-2 rounded-lg bg-gray-800 hover:bg-[#0A7E8C] transition-colors"><Instagram size={16} /></a>
            </div>
          </div>

          {/* Explore */}
          <div>
            <h4 className="font-semibold text-white mb-4">Explore</h4>
            <ul className="space-y-2 text-sm">
              {["Hotels", "Tour Operators", "Restaurants", "AI Trip Planner", "Offers"].map((item) => (
                <li key={item}>
                  <Link href={`/search?q=${item}`} className="hover:text-[#2A9D8F] transition-colors">{item}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Destinations */}
          <div>
            <h4 className="font-semibold text-white mb-4">Top Destinations</h4>
            <ul className="space-y-2 text-sm">
              {["Zanzibar", "Serengeti", "Kilimanjaro", "Arusha", "Dar es Salaam"].map((city) => (
                <li key={city}>
                  <Link href={`/search?city=${city}`} className="hover:text-[#2A9D8F] transition-colors">{city}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-white mb-4">Contact</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2"><MapPin size={16} className="mt-0.5 shrink-0" /><span>Dar es Salaam, Tanzania</span></li>
              <li className="flex items-center gap-2"><Phone size={16} /><span>+255 XXX XXX XXX</span></li>
              <li className="flex items-center gap-2"><Mail size={16} /><a href="mailto:info@tanzaniatourism.co.tz" className="hover:text-[#2A9D8F]">info@tanzaniatourism.co.tz</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-gray-500">
          <p>© 2026 Tanzania Tourism Platform. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-gray-300">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-gray-300">Terms of Service</Link>
            <Link href="/about" className="hover:text-gray-300">About</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
