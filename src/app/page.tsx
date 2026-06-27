import Link from "next/link";
import Image from "next/image";
import { SearchBar } from "@/components/search/SearchBar";
import { HotelCard } from "@/components/listings/HotelCard";
import { TourCard } from "@/components/listings/TourCard";
import { CardCarousel } from "@/components/ui/CardCarousel";
import { listingsApi } from "@/lib/api";
import { Star, CheckCircle, ArrowRight, Compass, Sparkles, MapPin, Building2, Utensils, Bot, ShieldCheck, CreditCard } from "lucide-react";

async function getFeaturedListings() {
  try {
    const [hotels, tours, restaurants] = await Promise.all([
      listingsApi.getHotels({ page_size: 8, ordering: "-average_rating" }),
      listingsApi.getTours({ page_size: 8, ordering: "-average_rating" }),
      listingsApi.getRestaurants({ page_size: 1 }),
    ]);
    return {
      hotels: hotels.data.results || [],
      tours: tours.data.results || [],
      counts: {
        hotels: hotels.data.count || 0,
        tours: tours.data.count || 0,
        restaurants: restaurants.data.count || 0,
      },
    };
  } catch {
    return { hotels: [], tours: [], counts: { hotels: 0, tours: 0, restaurants: 0 } };
  }
}

const DESTINATIONS = [
  {
    name: "Zanzibar",
    tagline: "Spice Island Paradise",
    description: "White-sand beaches, turquoise waters & centuries of Swahili culture",
    photo: "https://images.unsplash.com/photo-1590523741831-ab7e8b8f9c7f?auto=format&fit=crop&w=900&q=85",
    badge: "Beach & Culture",
    size: "large",
  },
  {
    name: "Serengeti",
    tagline: "The Great Migration",
    description: "2 million wildebeest crossing endless golden plains",
    photo: "https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=900&q=85",
    badge: "Wildlife",
    size: "medium",
  },
  {
    name: "Kilimanjaro",
    tagline: "Roof of Africa",
    description: "Summit Africa's highest peak at 5,895 m",
    photo: "https://images.unsplash.com/photo-1609198092458-38a293c7ac4b?auto=format&fit=crop&w=900&q=85",
    badge: "Adventure",
    size: "medium",
  },
  {
    name: "Ngorongoro",
    tagline: "Eden's Crater",
    description: "World's largest intact volcanic caldera teeming with life",
    photo: "https://images.unsplash.com/photo-1551918120-9739cb430c6d?auto=format&fit=crop&w=900&q=85",
    badge: "Nature",
    size: "medium",
  },
  {
    name: "Arusha",
    tagline: "Safari Gateway",
    description: "Heartbeat of Tanzania's northern safari circuit",
    photo: "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=900&q=85",
    badge: "City & Safari",
    size: "medium",
  },
  {
    name: "Dar es Salaam",
    tagline: "Coastal Jewel",
    description: "Vibrant harbour city where ocean breezes meet urban energy",
    photo: "https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=900&q=85",
    badge: "City & Coast",
    size: "medium",
  },
];

const WHY_US = [
  { Icon: ShieldCheck, title: "Government Verified", desc: "Every listing is officially certified by Tanzania Tourism Authority.", color: "bg-teal-50", border: "border-teal-100", dot: "bg-teal-500", iconColor: "text-teal-600" },
  { Icon: Bot, title: "AI Trip Planner", desc: "Personalised day-by-day itineraries built around your style & budget.", color: "bg-violet-50", border: "border-violet-100", dot: "bg-violet-500", iconColor: "text-violet-600" },
  { Icon: Star, title: "Verified Reviews", desc: "Honest reviews only from real travelers who completed bookings.", color: "bg-amber-50", border: "border-amber-100", dot: "bg-amber-500", iconColor: "text-amber-600" },
  { Icon: CreditCard, title: "Secure Payments", desc: "Pay by card or M-Pesa. Protected with 256-bit SSL encryption.", color: "bg-blue-50", border: "border-blue-100", dot: "bg-blue-500", iconColor: "text-blue-600" },
];

const TESTIMONIALS = [
  { name: "Sarah M.", country: "United Kingdom", avatar: "S", text: "The AI planner built our perfect 10-day itinerary in seconds. Every recommendation was spot-on. Absolutely life-changing.", rating: 5 },
  { name: "James K.", country: "United States", avatar: "J", text: "Verified listings gave us total peace of mind. The Serengeti safari exceeded every single expectation we had.", rating: 5 },
  { name: "Yuki T.", country: "Japan", avatar: "Y", text: "Arusha Coffee Lodge was breathtaking. The platform made booking so seamless — I'll use it for every Tanzania trip.", rating: 5 },
];

export default async function HomePage() {
  const { hotels, tours, counts } = await getFeaturedListings();

  return (
    <div className="overflow-x-hidden bg-white">

      {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
          HERO â€” Full-screen cinematic photo with luxury overlay
      â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
      <section className="relative h-screen min-h-[700px] flex flex-col items-center justify-center">
        {/* Background photo — clipped separately so the dropdown can overflow the section */}
        <div className="absolute inset-0 overflow-hidden [&>span]:!overflow-visible">
          <Image
          src="https://images.unsplash.com/photo-1523805009345-7448845a9e53?auto=format&fit=crop&w=1920&q=90"
          alt="Tanzania landscape"
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
        />
        </div>
        {/* Layered dark overlay â€” lighter at top, heavier at bottom */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/50 to-black/75" />
        {/* Subtle warm color tint */}
        <div className="absolute inset-0 bg-gradient-to-tr from-[#0A7E8C]/30 via-transparent to-[#F4A261]/10" />

        {/* Content */}
        <div className="relative z-10 text-center px-4 sm:px-8 w-full max-w-7xl mx-auto">
          {/* Headline */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white mb-6 leading-[1.08] tracking-tight drop-shadow-2xl">
            Experience the
            <br />
            <span className="italic font-black text-transparent bg-clip-text bg-gradient-to-r from-[#F4A261] via-amber-300 to-[#F4A261]">
              Wonder of Africa
            </span>
          </h1>
          <p className="text-lg sm:text-xl text-white/80 mb-10 max-w-2xl mx-auto leading-relaxed font-light">
            Discover verified hotels, epic safaris & authentic dining.
            <br className="hidden sm:block" />
            Let AI craft your perfect Tanzania itinerary — in seconds.
          </p>

          {/* Search bar */}
          <div className="w-full max-w-4xl mx-auto shadow-2xl px-0">
            <SearchBar className="text-left" />
          </div>

          {/* Quick links */}
          <div className="flex flex-wrap items-center justify-center gap-3 mt-7">
            {[
              { label: "Hotels", Icon: Building2, href: "/search?type=hotel" },
              { label: "Safaris", Icon: Compass, href: "/search?type=tour" },
              { label: "Restaurants", Icon: Utensils, href: "/search?type=restaurant" },
              { label: "AI Planner", Icon: Bot, href: "/ai-planner" },
            ].map(({ label, Icon: QuickIcon, href }) => (
              <Link key={label} href={href}
                className="flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/25 text-white px-4 py-2 rounded-full text-sm font-medium transition-all hover:scale-105">
                <QuickIcon size={14} /> {label}
              </Link>
            ))}
          </div>
        </div>

      </section>

      {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
          DESTINATIONS â€” Full-bleed photo grid
      â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
      {/* ABOUT US */}
      <section className="bg-white py-28 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            {/* Left */}
            <div>
              <span className="inline-block text-[#0A7E8C] font-semibold text-xs uppercase tracking-[0.3em] mb-5 border border-[#0A7E8C]/30 px-4 py-1.5 rounded-full bg-[#0A7E8C]/5">
                About Us
              </span>
              <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black text-gray-900 leading-[1.05] mb-6">
                Where Will You<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0A7E8C] to-teal-500">Go Next?</span>
              </h2>
              <p className="text-gray-500 text-lg leading-relaxed mb-6">
                Tanzania Tourism Platform is the country&apos;s first fully government-verified digital travel marketplace — connecting adventurers with the best hotels, tours and restaurants across Tanzania.
              </p>
              <p className="text-gray-400 text-base leading-relaxed mb-10">
                From the snow-capped peaks of Kilimanjaro to the white sands of Zanzibar, we make every journey seamless, safe and unforgettable. Our AI-powered planner crafts personalised itineraries in seconds, while our TTA-certified listings guarantee quality at every stop.
              </p>
              <div className="flex flex-wrap gap-10">
                {[
                  { num: "500+", label: "Verified Listings" },
                  { num: "12K+", label: "Happy Travellers" },
                  { num: "7", label: "Regions Covered" },
                ].map(({ num, label }) => (
                  <div key={label}>
                    <p className="text-3xl font-black text-gray-900">{num}</p>
                    <p className="text-sm text-gray-400 mt-0.5">{label}</p>
                  </div>
                ))}
              </div>
            </div>
            {/* Right — photo collage */}
            <div className="relative h-[520px]">
              <div className="absolute left-0 top-0 w-[62%] h-[72%] rounded-3xl overflow-hidden shadow-2xl">
                <img src="https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=800&q=80" alt="Serengeti safari" className="w-full h-full object-cover" />
              </div>
              <div className="absolute right-0 top-0 w-[35%] h-[46%] rounded-3xl overflow-hidden shadow-xl">
                <img src="https://images.unsplash.com/photo-1489493887464-892be6d1daae?auto=format&fit=crop&w=600&q=80" alt="Zanzibar beach" className="w-full h-full object-cover" />
              </div>
              <div className="absolute right-0 bottom-0 w-[35%] h-[46%] rounded-3xl overflow-hidden shadow-xl">
                <img src="https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=600&q=80" alt="Tanzania wildlife" className="w-full h-full object-cover" />
              </div>
              <div className="absolute left-[5%] bottom-0 w-[52%] h-[24%] rounded-3xl overflow-hidden shadow-lg">
                <img src="https://images.unsplash.com/photo-1523805009345-7448845a9e53?auto=format&fit=crop&w=700&q=80" alt="Kilimanjaro" className="w-full h-full object-cover" />
              </div>
              <div className="absolute left-[57%] top-[44%] -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl shadow-2xl px-5 py-4 flex items-center gap-3 z-10 border border-gray-100">
                <div className="w-10 h-10 rounded-xl bg-[#0A7E8C]/10 flex items-center justify-center">
                  <ShieldCheck size={20} className="text-[#0A7E8C]" />
                </div>
                <div>
                  <p className="text-xs font-black text-gray-900 leading-tight">TTA Certified</p>
                  <p className="text-[11px] text-gray-400">Official Platform</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#0d1117] py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-6">
            <div>
              <p className="text-[#F4A261] font-semibold text-xs uppercase tracking-[0.25em] mb-3 flex items-center gap-2">
                <MapPin size={12} /> Destinations
              </p>
              <h2 className="text-4xl sm:text-5xl font-black text-white leading-tight">
                Where Will You<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0A7E8C] to-teal-400">Go Next?</span>
              </h2>
            </div>
            <Link href="/search"
              className="inline-flex items-center gap-2 text-white/60 hover:text-white text-sm font-medium transition-colors group whitespace-nowrap">
              All destinations <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Photo grid */}
          <div className="grid grid-cols-12 gap-3 sm:gap-4 auto-rows-[200px] sm:auto-rows-[220px]">
            {/* Large card â€” Zanzibar */}
            <Link href="/search?city=Zanzibar"
              className="col-span-12 sm:col-span-7 row-span-2 group relative rounded-3xl overflow-hidden cursor-pointer">
              <img
                src={DESTINATIONS[0].photo}
                alt={DESTINATIONS[0].name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute bottom-0 left-0 p-7">
                <span className="inline-block bg-white/15 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1 rounded-full mb-3 border border-white/20">
                  {DESTINATIONS[0].badge}
                </span>
                <h3 className="text-3xl font-black text-white mb-1">{DESTINATIONS[0].name}</h3>
                <p className="text-white/70 text-sm font-medium mb-1">{DESTINATIONS[0].tagline}</p>
                <p className="text-white/50 text-xs">{DESTINATIONS[0].description}</p>
                <div className="mt-4 inline-flex items-center gap-2 text-white/80 text-sm font-semibold group-hover:text-white group-hover:gap-3 transition-all">
                  Explore <ArrowRight size={14} />
                </div>
              </div>
            </Link>

            {/* 5 smaller cards */}
            {DESTINATIONS.slice(1).map((dest) => (
              <Link key={dest.name} href={`/search?city=${dest.name}`}
                className="col-span-6 sm:col-span-5 group relative rounded-2xl overflow-hidden cursor-pointer">
                <img
                  src={dest.photo}
                  alt={dest.name}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 p-4 sm:p-5">
                  <span className="text-[10px] sm:text-xs text-white/70 font-medium block mb-0.5">{dest.badge}</span>
                  <h3 className="text-lg sm:text-xl font-black text-white">{dest.name}</h3>
                  <p className="text-white/60 text-xs hidden sm:block">{dest.tagline}</p>
                </div>
              </Link>
            ))}
          </div>

          {/* Stats strip */}
          <div className="mt-12 grid grid-cols-3 divide-x divide-white/10 border border-white/10 rounded-2xl overflow-hidden">
            {[
              { num: counts.hotels, label: "Verified Hotels", Icon: Building2 },
              { num: counts.tours, label: "Tour Operators", Icon: Compass },
              { num: counts.restaurants, label: "Restaurants", Icon: Utensils },
            ].map(({ num, label, Icon: StatIcon }) => (
              <div key={label} className="text-center px-4 py-6 bg-white/5">
                <p className="text-3xl sm:text-4xl font-black text-white">{num}<span className="text-[#F4A261]">+</span></p>
                <p className="text-white/60 text-xs sm:text-sm mt-1 flex items-center justify-center gap-1.5"><StatIcon size={12} /> {label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED TOURS */}
      {tours.length > 0 && (
        <section className="bg-[#f8f7f4] py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
              <div>
                <p className="text-amber-600 font-semibold text-xs uppercase tracking-[0.25em] mb-3 flex items-center gap-1.5">
                  <Compass size={12} className="inline" /> Safaris & Tours
                </p>
                <h2 className="text-4xl sm:text-5xl font-black text-gray-900 leading-tight">
                  Iconic<br />Experiences
                </h2>
                <p className="text-gray-400 mt-3 text-base">Wildlife, culture & adventure from top-rated operators</p>
              </div>
              <Link href="/search?type=tour"
                className="group inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-semibold px-6 py-3 rounded-full text-sm transition-all whitespace-nowrap shrink-0">
                View all tours <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
            <CardCarousel cardsPerView={4}>
              {(tours.flatMap((op) => op.packages?.map((pkg) => (
                <TourCard key={pkg.id} tour={{ ...pkg, operator_name: op.name, operator_slug: op.slug, primary_image: pkg.primary_image ?? op.primary_image }} />
              )) || []) as React.ReactNode[])}
            </CardCarousel>
          </div>
        </section>
      )}


      {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
          AI PLANNER â€” Cinematic photo split section
      â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
      <section className="relative overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[600px]">
          {/* Photo side */}
          <div className="relative min-h-[350px] lg:min-h-full order-2 lg:order-1">
            <img
              src="https://images.unsplash.com/photo-1535941339077-2dd1c7963098?auto=format&fit=crop&w=900&q=85"
              alt="Tanzania safari"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#0d1117] hidden lg:block" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0d1117] to-transparent lg:hidden" />
            {/* Floating card on image */}
            <div className="absolute bottom-8 left-8 right-8 lg:right-0">
              <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-5 shadow-2xl max-w-xs">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-[#F4A261] rounded-xl flex items-center justify-center">
                    <Bot size={20} className="text-white" />
                  </div>
                  <div>
                    <p className="text-white font-bold text-sm">AI Itinerary Ready</p>
                    <p className="text-white/50 text-xs">Generated in 28 seconds</p>
                  </div>
                </div>
                <div className="space-y-1.5">
                  {["Day 1 — Zanzibar arrival & Stone Town", "Day 2 — Spice farm & sunset dhow", "Day 3 — Serengeti transfer & game drive"].map((item, i) => (
                    <div key={i} className="flex items-center gap-2 text-white/70 text-xs">
                      <CheckCircle size={11} className="text-emerald-400 shrink-0" />
                      {item}
                    </div>
                  ))}
                  <p className="text-white/40 text-xs pl-5">+ 7 more days…</p>
                </div>
              </div>
            </div>
          </div>

          {/* Content side */}
          <div className="bg-[#0d1117] order-1 lg:order-2 flex items-center px-8 sm:px-12 lg:px-16 py-16 lg:py-20">
            <div className="max-w-lg">
              <div className="inline-flex items-center gap-2 bg-[#F4A261]/15 border border-[#F4A261]/30 text-[#F4A261] px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-widest mb-8">
                <Sparkles size={12} /> Powered by AI
              </div>
              <h2 className="text-4xl sm:text-5xl font-black text-white leading-tight mb-6">
                Your Dream Trip,<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0A7E8C] to-teal-400">
                  Built in Seconds
                </span>
              </h2>
              <p className="text-white/60 text-lg leading-relaxed mb-8">
                Tell our AI your interests, budget and trip length — it instantly crafts a complete personalised itinerary with real hotels, tours and daily activities.
              </p>
              <ul className="space-y-3 mb-10">
                {[
                  "Day-by-day schedule tailored to you",
                  "Real bookable hotels & tour packages",
                  "Budget-aware recommendations",
                  "5 to 14-day itineraries supported",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-white/70 text-sm">
                    <span className="w-5 h-5 rounded-full bg-[#0A7E8C]/20 border border-[#0A7E8C]/40 flex items-center justify-center shrink-0">
                      <CheckCircle size={11} className="text-[#0A7E8C]" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
              <Link href="/ai-planner"
                className="inline-flex items-center gap-3 bg-[#F4A261] hover:bg-[#e8935a] text-white font-bold px-8 py-4 rounded-2xl transition-all hover:shadow-xl hover:shadow-[#F4A261]/25 hover:-translate-y-0.5 text-base">
                <Sparkles size={18} />
                Plan My Trip Free
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>


      {/* FEATURED HOTELS */}
      {hotels.length > 0 && (
        <section className="bg-white py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
              <div>
                <p className="text-[#0A7E8C] font-semibold text-xs uppercase tracking-[0.25em] mb-3 flex items-center gap-1.5">
                  <Building2 size={12} /> Accommodations
                </p>
                <h2 className="text-4xl sm:text-5xl font-black text-gray-900 leading-tight">
                  Exceptional<br />Hotels
                </h2>
                <p className="text-gray-400 mt-3 text-base">Hand-picked, government-verified stays loved by travellers</p>
              </div>
              <Link href="/search?type=hotel"
                className="group inline-flex items-center gap-2 bg-gray-900 hover:bg-[#0A7E8C] text-white font-semibold px-6 py-3 rounded-full text-sm transition-all whitespace-nowrap shrink-0">
                View all hotels <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
            <CardCarousel>
              {(hotels.map((hotel) => (
                <HotelCard key={hotel.id} hotel={hotel} />
              ))) as React.ReactNode[]}
            </CardCarousel>
          </div>
        </section>
      )}

      {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
          WHY US â€” Minimal icon cards on white
      â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
      <section className="bg-[#060d10] py-28 relative overflow-hidden">
        {/* Subtle radial glow */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(10,126,140,0.18),transparent)]" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Header */}
          <div className="text-center mb-16">
            <span className="inline-block text-[#0A7E8C] font-semibold text-xs uppercase tracking-[0.3em] mb-4 border border-[#0A7E8C]/30 px-4 py-1.5 rounded-full bg-[#0A7E8C]/5">
              Built for Serious Travellers
            </span>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white mt-4 leading-tight">
              Every feature designed<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0A7E8C] via-teal-400 to-[#F4A261]">
                for your confidence
              </span>
            </h2>
            <p className="text-white/40 mt-5 max-w-xl mx-auto text-base leading-relaxed">
              Comfort and unforgettable experiences in Tanzania — backed by technology and official certification.
            </p>
          </div>

          {/* Bento grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4">

            {/* Card 1 — Government Verified (tall) */}
            <div className="lg:col-span-5 row-span-2 group relative rounded-3xl bg-gradient-to-br from-[#0A7E8C]/20 via-teal-900/10 to-[#060d10] border border-[#0A7E8C]/20 p-8 flex flex-col justify-between overflow-hidden hover:border-[#0A7E8C]/50 transition-all duration-500 min-h-[320px]">
              <div className="absolute -right-12 -top-12 w-52 h-52 bg-[#0A7E8C]/10 rounded-full blur-3xl group-hover:bg-[#0A7E8C]/20 transition-all duration-700" />
              <div>
                <div className="w-14 h-14 rounded-2xl bg-[#0A7E8C]/15 border border-[#0A7E8C]/25 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  <ShieldCheck size={28} className="text-[#0A7E8C]" />
                </div>
                <h3 className="text-2xl font-black text-white mb-3">Government Verified</h3>
                <p className="text-white/50 leading-relaxed text-[15px]">Every listing is officially certified by Tanzania Tourism Authority — no unverified operators, ever.</p>
              </div>
              <div className="mt-8 flex items-center gap-2 text-[#0A7E8C] text-sm font-semibold">
                <CheckCircle size={16} />
                <span>TTA Certified Platform</span>
              </div>
            </div>

            {/* Card 2 — AI Trip Planner */}
            <div className="lg:col-span-7 group relative rounded-3xl bg-gradient-to-br from-violet-900/20 via-[#060d10] to-[#060d10] border border-violet-500/15 p-8 flex flex-col justify-between overflow-hidden hover:border-violet-500/40 transition-all duration-500 min-h-[150px]">
              <div className="absolute -right-8 -top-8 w-40 h-40 bg-violet-600/10 rounded-full blur-3xl group-hover:bg-violet-600/20 transition-all duration-700" />
              <div className="flex items-start gap-5">
                <div className="w-14 h-14 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-300">
                  <Bot size={28} className="text-violet-400" />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-white mb-2">AI Trip Planner</h3>
                  <p className="text-white/50 leading-relaxed text-[15px]">Personalised day-by-day itineraries built around your travel style & budget — ready in seconds.</p>
                </div>
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                {["Day-by-day schedule", "Budget aware", "Personalised", "Instant"].map((tag) => (
                  <span key={tag} className="text-xs px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 font-medium">{tag}</span>
                ))}
              </div>
            </div>

            {/* Card 3 — Verified Reviews */}
            <div className="lg:col-span-4 group relative rounded-3xl bg-gradient-to-br from-amber-900/20 via-[#060d10] to-[#060d10] border border-amber-500/15 p-8 flex flex-col justify-between overflow-hidden hover:border-amber-500/40 transition-all duration-500 min-h-[150px]">
              <div className="absolute -right-8 -bottom-8 w-36 h-36 bg-amber-500/10 rounded-full blur-3xl group-hover:bg-amber-500/20 transition-all duration-700" />
              <div>
                <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300">
                  <Star size={26} className="text-amber-400" />
                </div>
                <h3 className="text-xl font-black text-white mb-2">Verified Reviews</h3>
                <p className="text-white/50 leading-relaxed text-sm">Honest reviews only from real travellers who completed bookings.</p>
              </div>
              <div className="mt-6 flex gap-1">
                {[1,2,3,4,5].map(i => <Star key={i} size={16} className="text-amber-400 fill-amber-400" />)}
              </div>
            </div>

            {/* Card 4 — Secure Payments */}
            <div className="lg:col-span-3 group relative rounded-3xl bg-gradient-to-br from-blue-900/20 via-[#060d10] to-[#060d10] border border-blue-500/15 p-8 flex flex-col justify-between overflow-hidden hover:border-blue-500/40 transition-all duration-500 min-h-[150px]">
              <div className="absolute -left-8 -bottom-8 w-36 h-36 bg-blue-500/10 rounded-full blur-3xl group-hover:bg-blue-500/20 transition-all duration-700" />
              <div>
                <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300">
                  <CreditCard size={26} className="text-blue-400" />
                </div>
                <h3 className="text-xl font-black text-white mb-2">Secure Payments</h3>
                <p className="text-white/50 leading-relaxed text-sm">Card or M-Pesa. Protected with 256-bit SSL encryption.</p>
              </div>
              <div className="mt-6 text-xs text-blue-400 font-semibold tracking-wide uppercase border border-blue-500/20 rounded-full px-3 py-1 inline-block bg-blue-500/5">
                256-bit SSL
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
          TESTIMONIALS â€” Cream background, elegant quotes
      â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */}
      <section className="bg-[#f8f7f4] py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <p className="text-[#0A7E8C] font-semibold text-xs uppercase tracking-[0.25em] mb-3">Traveller Stories</p>
            <h2 className="text-4xl sm:text-5xl font-black text-gray-900">Loved by Thousands</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 hover:shadow-lg transition-shadow group">
                {/* Quote mark */}
                <div className="text-5xl text-gray-100 font-black leading-none mb-4 select-none group-hover:text-[#0A7E8C]/10 transition-colors">"</div>
                <div className="flex gap-0.5 mb-5">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} size={14} className="text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-gray-700 leading-relaxed mb-8 text-[15px]">{t.text}</p>
                <div className="flex items-center gap-3 pt-6 border-t border-gray-50">
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#0A7E8C] to-teal-400 flex items-center justify-center text-white font-black text-base">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 text-sm">{t.name}</p>
                    <p className="text-gray-400 text-xs flex items-center gap-1"><MapPin size={10} /> {t.country}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA — Full-screen photo with dark overlay */}
      <section className="relative h-[600px] flex items-center justify-center overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1920&q=85"
          alt="Tanzania adventure"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/65" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

        <div className="relative z-10 text-center px-4 max-w-3xl mx-auto">
          <p className="text-[#F4A261] font-semibold text-xs uppercase tracking-[0.25em] mb-4">Your Adventure Awaits</p>
          <h2 className="text-5xl sm:text-6xl font-black text-white mb-6 leading-tight drop-shadow-2xl">
            Start Your Tanzania
            <br />
            <span className="italic">Journey Today</span>
          </h2>
          <p className="text-white/70 text-lg mb-10 max-w-xl mx-auto">
            Join thousands of travellers who discovered Africa&apos;s most extraordinary destination with us.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/search?type=hotel"
              className="inline-flex items-center gap-2 bg-white text-gray-900 font-bold px-8 py-4 rounded-2xl hover:bg-gray-100 transition-all hover:shadow-2xl hover:-translate-y-0.5 text-base min-w-[180px] justify-center">
              <Building2 size={18} /> Browse Hotels
            </Link>
            <Link href="/ai-planner"
              className="inline-flex items-center gap-2 bg-[#F4A261] hover:bg-[#e8935a] text-white font-bold px-8 py-4 rounded-2xl transition-all hover:shadow-2xl hover:shadow-[#F4A261]/30 hover:-translate-y-0.5 text-base min-w-[180px] justify-center">
              <Bot size={18} /> Plan with AI <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
