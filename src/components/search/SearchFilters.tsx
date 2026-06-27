"use client";
import { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

export interface SearchFilters {
  min_price?: number;
  max_price?: number;
  min_rating?: number;
  city?: string;
  amenities?: string[];
  // Tour-specific
  max_duration_days?: number;
  // Restaurant-specific
  cuisine_type?: string;
}

interface SearchFiltersProps {
  filters: SearchFilters;
  onChange: (filters: SearchFilters) => void;
  listingType: string;
}

const AMENITIES = ["WiFi", "Parking", "Pool", "Gym", "Breakfast", "Air Conditioning", "Bar"];
const CUISINES = ["Swahili", "International", "Indian", "Chinese", "Italian", "Seafood", "BBQ"];

export function SearchFiltersPanel({ filters, onChange, listingType }: SearchFiltersProps) {
  const [open, setOpen] = useState(false);

  const update = (patch: Partial<SearchFilters>) => onChange({ ...filters, ...patch });

  const activeCount = Object.values(filters).filter((v) => v !== undefined && v !== "" && (!Array.isArray(v) || v.length > 0)).length;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          "flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all",
          activeCount > 0 ? "border-[#0A7E8C] bg-[#0A7E8C]/5 text-[#0A7E8C]" : "border-gray-200 text-gray-600 hover:border-gray-300"
        )}
      >
        <SlidersHorizontal size={16} />
        Filters
        {activeCount > 0 && (
          <span className="w-5 h-5 rounded-full bg-[#0A7E8C] text-white text-xs flex items-center justify-center">{activeCount}</span>
        )}
      </button>

      {open && (
        <div className="absolute top-12 left-0 z-30 bg-white rounded-2xl shadow-xl border border-gray-100 p-5 w-80">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Filters</h3>
            <button onClick={() => setOpen(false)} className="p-1 hover:bg-gray-100 rounded-lg">
              <X size={16} />
            </button>
          </div>

          {/* Price range */}
          <div className="mb-4">
            <label className="block text-xs font-medium text-gray-600 mb-2">Price Range (USD)</label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                placeholder="Min"
                value={filters.min_price || ""}
                onChange={(e) => update({ min_price: e.target.value ? Number(e.target.value) : undefined })}
                className="w-full border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A7E8C]"
              />
              <span className="text-gray-400">—</span>
              <input
                type="number"
                placeholder="Max"
                value={filters.max_price || ""}
                onChange={(e) => update({ max_price: e.target.value ? Number(e.target.value) : undefined })}
                className="w-full border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A7E8C]"
              />
            </div>
          </div>

          {/* Minimum rating */}
          <div className="mb-4">
            <label className="block text-xs font-medium text-gray-600 mb-2">Minimum Rating</label>
            <div className="flex gap-2">
              {[3, 3.5, 4, 4.5, 5].map((r) => (
                <button
                  key={r}
                  onClick={() => update({ min_rating: filters.min_rating === r ? undefined : r })}
                  className={cn(
                    "flex-1 py-1 text-xs rounded-lg border transition-all",
                    filters.min_rating === r ? "border-[#0A7E8C] bg-[#0A7E8C] text-white" : "border-gray-200 text-gray-600 hover:border-gray-300"
                  )}
                >
                  {r}+
                </button>
              ))}
            </div>
          </div>

          {/* Hotel amenities */}
          {listingType === "hotel" && (
            <div className="mb-4">
              <label className="block text-xs font-medium text-gray-600 mb-2">Amenities</label>
              <div className="flex flex-wrap gap-2">
                {AMENITIES.map((a) => (
                  <button
                    key={a}
                    onClick={() => {
                      const current = filters.amenities || [];
                      update({ amenities: current.includes(a) ? current.filter((x) => x !== a) : [...current, a] });
                    }}
                    className={cn(
                      "text-xs px-2.5 py-1 rounded-full border transition-all",
                      filters.amenities?.includes(a) ? "border-[#0A7E8C] bg-[#0A7E8C] text-white" : "border-gray-200 text-gray-600 hover:border-gray-300"
                    )}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Restaurant cuisine */}
          {listingType === "restaurant" && (
            <div className="mb-4">
              <label className="block text-xs font-medium text-gray-600 mb-2">Cuisine Type</label>
              <div className="flex flex-wrap gap-2">
                {CUISINES.map((c) => (
                  <button
                    key={c}
                    onClick={() => update({ cuisine_type: filters.cuisine_type === c ? undefined : c })}
                    className={cn(
                      "text-xs px-2.5 py-1 rounded-full border transition-all",
                      filters.cuisine_type === c ? "border-[#F4A261] bg-[#F4A261] text-white" : "border-gray-200 text-gray-600 hover:border-gray-300"
                    )}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Tour duration */}
          {listingType === "tour" && (
            <div className="mb-4">
              <label className="block text-xs font-medium text-gray-600 mb-2">Max Duration (days)</label>
              <input
                type="range"
                min={1}
                max={30}
                value={filters.max_duration_days || 30}
                onChange={(e) => update({ max_duration_days: Number(e.target.value) })}
                className="w-full accent-[#0A7E8C]"
              />
              <p className="text-xs text-gray-500 mt-1">Up to {filters.max_duration_days || 30} days</p>
            </div>
          )}

          <div className="flex gap-2 pt-2 border-t border-gray-100">
            <Button variant="ghost" size="sm" className="flex-1" onClick={() => onChange({})}>Clear All</Button>
            <Button size="sm" className="flex-1" onClick={() => setOpen(false)}>Apply</Button>
          </div>
        </div>
      )}
    </div>
  );
}
