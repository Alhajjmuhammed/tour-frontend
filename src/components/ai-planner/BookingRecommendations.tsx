"use client";
import Link from "next/link";
import Image from "next/image";
import { Star, MapPin, ArrowRight, Hotel, Compass } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface RecommendedHotel {
  id: string;
  name: string;
  slug: string;
  city: string;
  star_rating: number;
  min_price: number;
  average_rating: number;
  review_count: number;
  amenities: string[];
  primary_image: string | null;
}

interface TourPackage {
  id: string;
  name: string;
  duration_days: number;
  price_per_person: number;
  difficulty: string;
  highlights: string[];
}

interface RecommendedTour {
  id: string;
  name: string;
  slug: string;
  city: string;
  average_rating: number;
  review_count: number;
  specializations: string[];
  primary_image: string | null;
  packages: TourPackage[];
}

interface BookingRecommendationsProps {
  hotels: RecommendedHotel[];
  tours: RecommendedTour[];
  destination: string;
}

export function BookingRecommendations({ hotels, tours, destination }: BookingRecommendationsProps) {
  if (hotels.length === 0 && tours.length === 0) return null;

  return (
    <div className="mt-8 space-y-8">
      <div className="flex items-center gap-3">
        <div className="flex-1 h-px bg-gray-200" />
        <span className="text-sm font-semibold text-gray-500 uppercase tracking-wide px-2">
          Recommended for Your Trip
        </span>
        <div className="flex-1 h-px bg-gray-200" />
      </div>

      {/* Hotels */}
      {hotels.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Hotel size={18} className="text-[#0A7E8C]" />
              <h3 className="font-bold text-gray-900">Available Hotels in {destination}</h3>
            </div>
            <Link
              href={`/search?type=hotel&city=${encodeURIComponent(destination)}`}
              className="text-xs text-[#0A7E8C] hover:underline flex items-center gap-1"
            >
              See all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {hotels.map((hotel) => (
              <div key={hotel.id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow group">
                {/* Image */}
                <div className="relative h-36 bg-gradient-to-br from-[#0A7E8C]/20 to-[#2A9D8F]/30">
                  {hotel.primary_image ? (
                    <Image src={hotel.primary_image} alt={hotel.name} fill className="object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center"><Hotel size={32} className="text-[#0A7E8C]/40" /></div>
                  )}
                  <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm text-xs font-bold text-yellow-600 px-2 py-0.5 rounded-full">
                    {"★".repeat(hotel.star_rating)}
                  </div>
                </div>
                {/* Content */}
                <div className="p-3">
                  <h4 className="font-semibold text-gray-900 text-sm leading-tight line-clamp-1">{hotel.name}</h4>
                  <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
                    <MapPin size={10} /> {hotel.city}
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-1">
                      <Star size={11} className="text-yellow-400 fill-yellow-400" />
                        <span className="text-xs font-medium text-gray-700">{Number(hotel.average_rating).toFixed(1)}</span>
                        <span className="text-xs text-gray-400">({hotel.review_count})</span>
                      </div>
                      <span className="text-xs font-bold text-[#0A7E8C]">
                        from {formatCurrency(Number(hotel.min_price))}<span className="font-normal text-gray-400">/night</span>
                    </span>
                  </div>
                  {hotel.amenities?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {hotel.amenities.slice(0, 3).map((a) => (
                        <span key={a} className="text-[10px] bg-gray-50 text-gray-500 border border-gray-100 px-1.5 py-0.5 rounded-full">{a}</span>
                      ))}
                    </div>
                  )}
                  <Link
                    href={`/hotels/${hotel.slug}`}
                    className="mt-3 w-full flex items-center justify-center gap-1.5 bg-[#0A7E8C] hover:bg-[#086a77] text-white text-xs font-semibold py-2 rounded-lg transition-colors"
                  >
                    Book Now <ArrowRight size={12} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tours */}
      {tours.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Compass size={18} className="text-amber-500" />
              <h3 className="font-bold text-gray-900">Tours & Operators in {destination}</h3>
            </div>
            <Link
              href={`/search?type=tour&city=${encodeURIComponent(destination)}`}
              className="text-xs text-[#0A7E8C] hover:underline flex items-center gap-1"
            >
              See all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {tours.map((tour) => {
              const cheapestPkg = tour.packages?.length
                ? tour.packages.reduce((min, p) => p.price_per_person < min.price_per_person ? p : min, tour.packages[0])
                : null;
              return (
                <div key={tour.id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow group">
                  {/* Image */}
                  <div className="relative h-36 bg-gradient-to-br from-amber-100 to-orange-100">
                    {tour.primary_image ? (
                      <Image src={tour.primary_image} alt={tour.name} fill className="object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center"><Compass size={32} className="text-amber-400/60" /></div>
                    )}
                  </div>
                  {/* Content */}
                  <div className="p-3">
                    <h4 className="font-semibold text-gray-900 text-sm leading-tight line-clamp-1">{tour.name}</h4>
                    <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
                      <MapPin size={10} /> {tour.city}
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-1">
                        <Star size={11} className="text-yellow-400 fill-yellow-400" />
                        <span className="text-xs font-medium text-gray-700">{Number(tour.average_rating).toFixed(1)}</span>
                        <span className="text-xs text-gray-400">({tour.review_count})</span>
                      </div>
                      {cheapestPkg && (
                        <span className="text-xs font-bold text-amber-600">
                          from {formatCurrency(Number(cheapestPkg.price_per_person))}<span className="font-normal text-gray-400">/person</span>
                        </span>
                      )}
                    </div>
                    {tour.specializations?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {tour.specializations.slice(0, 3).map((s) => (
                          <span key={s} className="text-[10px] bg-amber-50 text-amber-700 border border-amber-100 px-1.5 py-0.5 rounded-full capitalize">{s.replace(/_/g, " ")}</span>
                        ))}
                      </div>
                    )}
                    <Link
                      href={`/tours/${tour.slug}`}
                      className="mt-3 w-full flex items-center justify-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold py-2 rounded-lg transition-colors"
                    >
                      View Tours <ArrowRight size={12} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
