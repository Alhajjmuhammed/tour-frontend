"use client";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { Search, MapPin, Building2, Compass, Utensils, ChevronDown, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

interface SearchBarProps {
  className?: string;
  defaultType?: string;
  defaultQuery?: string;
  defaultCity?: string;
}

const LISTING_TYPES = [
  { value: "hotel", label: "Hotels", Icon: Building2 },
  { value: "tour", label: "Tours", Icon: Compass },
  { value: "restaurant", label: "Restaurants", Icon: Utensils },
];

const TZ_CITIES = ["Dar es Salaam", "Arusha", "Zanzibar", "Moshi", "Dodoma", "Mwanza", "Serengeti"];

export function SearchBar({ className, defaultType = "hotel", defaultQuery = "", defaultCity = "" }: SearchBarProps) {
  const router = useRouter();
  const [type, setType] = useState(defaultType);
  const [query, setQuery] = useState(defaultQuery);
  const [city, setCity] = useState(defaultCity);
  const [cityOpen, setCityOpen] = useState(false);
  const cityRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (cityRef.current && !cityRef.current.contains(e.target as Node)) setCityOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Keep in sync when URL params change externally (e.g. nav links)
  useEffect(() => { setType(defaultType); }, [defaultType]);
  useEffect(() => { setQuery(defaultQuery); }, [defaultQuery]);
  useEffect(() => { setCity(defaultCity); }, [defaultCity]);

  const buildUrl = (t: string, q: string, c: string) => {
    const params = new URLSearchParams();
    params.set("type", t);
    if (q) params.set("q", q);
    if (c) params.set("city", c);
    return `/search?${params.toString()}`;
  };

  const handleTypeClick = (t: string) => {
    setType(t);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(buildUrl(type, query, city));
  };

  return (
    <form onSubmit={handleSearch} className={cn("bg-white/65 backdrop-blur-xl rounded-2xl shadow-xl border border-white/50 p-3", className)}>
      {/* Type tabs */}
      <div className="flex gap-1 mb-3 p-1 bg-black/5 rounded-xl">
        {LISTING_TYPES.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => handleTypeClick(t.value)}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-base font-semibold transition-all",
              type === t.value ? "bg-white text-[#0A7E8C] shadow-sm" : "text-gray-500 hover:text-gray-700"
            )}
          >
            <t.Icon size={17} /> {t.label}
          </button>
        ))}
      </div>

      {/* Search inputs */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="flex-1 flex items-center gap-2 border border-gray-200 rounded-xl px-4 py-3.5 focus-within:ring-2 focus-within:ring-[#0A7E8C] focus-within:border-transparent transition-all">
          <Search size={20} className="text-gray-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${LISTING_TYPES.find((t) => t.value === type)?.label.toLowerCase()}...`}
            className="w-full text-base outline-none bg-transparent text-gray-900 placeholder:text-gray-400"
          />
        </div>

        {/* Custom city dropdown */}
        <div ref={cityRef} className="relative">
          <button
            type="button"
            onClick={() => setCityOpen((o) => !o)}
            className="flex items-center gap-2 border border-gray-200/60 rounded-xl px-4 py-3.5 text-base text-gray-700 hover:border-[#0A7E8C] focus:outline-none focus:ring-2 focus:ring-[#0A7E8C] transition-all whitespace-nowrap bg-white/60 backdrop-blur-sm"
          >
            <MapPin size={18} className="text-gray-400 shrink-0" />
            <span className="min-w-[110px] text-left">{city || "All Destinations"}</span>
            <ChevronDown size={16} className={cn("text-gray-400 transition-transform", cityOpen && "rotate-180")} />
          </button>

          {cityOpen && (
            <div className="absolute right-0 top-[calc(100%+6px)] z-50 w-52 bg-white border border-gray-200 rounded-2xl shadow-2xl overflow-y-auto max-h-64">
              <div className="py-1">
                {["", ...TZ_CITIES].map((c) => (
                  <button
                    key={c || "__all"}
                    type="button"
                    onClick={() => { setCity(c); setCityOpen(false); }}
                    className={cn(
                      "w-full flex items-center justify-between px-4 py-2.5 text-sm text-left transition-colors",
                      city === c ? "bg-[#0A7E8C]/10 text-[#0A7E8C] font-semibold" : "text-gray-700 hover:bg-gray-50"
                    )}
                  >
                    {c || "All Destinations"}
                    {city === c && <Check size={14} className="text-[#0A7E8C]" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <Button type="submit" size="lg" className="shrink-0 sm:px-10 text-base">
          Search
        </Button>
      </div>
    </form>
  );
}
