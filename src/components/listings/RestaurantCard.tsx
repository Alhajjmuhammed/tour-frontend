import Link from "next/link";
import Image from "next/image";
import { MapPin, Clock, Utensils } from "lucide-react";
import { Restaurant } from "@/types";
import { cn } from "@/lib/utils";
import { StarRating } from "@/components/ui/StarRating";
import { Badge } from "@/components/ui/Badge";

interface RestaurantCardProps {
  restaurant: Restaurant;
  className?: string;
}

export function RestaurantCard({ restaurant, className }: RestaurantCardProps) {
  const priceLabel = restaurant.price_range;

  return (
    <Link href={`/restaurants/${restaurant.slug}`}>
      <div className={cn(
        "bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm",
        "hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 cursor-pointer",
        className
      )}>
        <div className="relative h-48 bg-gray-100">
          {restaurant.primary_image ? (
            <Image src={restaurant.primary_image} alt={restaurant.name} fill className="object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#F4A261]/20 to-[#E76F51]/30 flex items-center justify-center">
              <Utensils size={36} className="text-[#F4A261]/50" />
            </div>
          )}
          <div className="absolute top-3 left-3">
            <Badge variant="warning">{restaurant.cuisine_types?.[0]}</Badge>
          </div>
        </div>

        <div className="p-4">
          <h3 className="font-semibold text-gray-900 text-base mb-1 line-clamp-1">{restaurant.name}</h3>
          <div className="flex items-center gap-1 text-gray-500 text-xs mb-2">
            <MapPin size={12} />
            <span>{restaurant.city}</span>
            <span className="mx-1">·</span>
            <span className="font-medium text-gray-700">{priceLabel}</span>
          </div>
          <StarRating rating={restaurant.average_rating} size="sm" reviewCount={restaurant.review_count} />

          {restaurant.opening_hours && typeof restaurant.opening_hours === "string" && (
            <div className="flex items-center gap-1 text-xs text-gray-500 mt-2">
              <Clock size={12} />
              <span>{restaurant.opening_hours}</span>
            </div>
          )}

          <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50">
            <span className="text-xs text-gray-500">{restaurant.cuisine_types?.slice(0, 2).join(" · ")}</span>
            <span className="text-xs font-medium text-[#F4A261] bg-[#F4A261]/10 px-3 py-1 rounded-full">
              Reserve →
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
