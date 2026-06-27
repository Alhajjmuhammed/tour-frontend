import Link from "next/link";
import Image from "next/image";
import { MapPin, Wifi, Car, Coffee, Star, Hotel as HotelIcon } from "lucide-react";
import { Hotel } from "@/types";
import { cn, formatCurrency } from "@/lib/utils";
import { StarRating } from "@/components/ui/StarRating";
import { Badge } from "@/components/ui/Badge";

interface HotelCardProps {
  hotel: Hotel;
  className?: string;
}

const amenityIcons: Record<string, React.ReactNode> = {
  "WiFi": <Wifi size={14} />,
  "Parking": <Car size={14} />,
  "Breakfast": <Coffee size={14} />,
};

export function HotelCard({ hotel, className }: HotelCardProps) {
  return (
    <Link href={`/hotels/${hotel.slug}`}>
      <div className={cn(
        "bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm",
        "hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 cursor-pointer",
        className
      )}>
        {/* Image */}
        <div className="relative h-48 bg-gray-100">
          {hotel.primary_image ? (
            <Image src={hotel.primary_image} alt={hotel.name} fill className="object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#0A7E8C]/20 to-[#2A9D8F]/30 flex items-center justify-center">
              <HotelIcon size={36} className="text-[#0A7E8C]/40" />
            </div>
          )}
          <div className="absolute top-3 left-3">
            <Badge variant="info">{hotel.star_rating}★ Hotel</Badge>
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          <h3 className="font-semibold text-gray-900 text-base mb-1 line-clamp-1">{hotel.name}</h3>
          <div className="flex items-center gap-1 text-gray-500 text-xs mb-2">
            <MapPin size={12} />
            <span>{hotel.city}</span>
          </div>
          <StarRating rating={hotel.average_rating} size="sm" reviewCount={hotel.review_count} />

          {/* Amenities */}
          {(hotel.amenities?.length ?? 0) > 0 && (
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              {hotel.amenities.slice(0, 3).map((a) => (
                <span key={a} className="flex items-center gap-1 text-xs text-gray-500 bg-gray-50 px-2 py-0.5 rounded-full">
                  {amenityIcons[a] || null} {a}
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50">
            <div>
              <span className="text-lg font-bold text-[#0A7E8C]">{formatCurrency(hotel.min_price)}</span>
              <span className="text-xs text-gray-400 ml-1">/night</span>
            </div>
            <span className="text-xs font-medium text-[#0A7E8C] bg-[#0A7E8C]/10 px-3 py-1 rounded-full">
              Book Now →
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
