import Link from "next/link";
import Image from "next/image";
import { MapPin, Clock, Users, Compass } from "lucide-react";
import { TourOperator, TourPackage } from "@/types";
import { cn, formatCurrency } from "@/lib/utils";
import { StarRating } from "@/components/ui/StarRating";
import { Badge } from "@/components/ui/Badge";

interface TourCardProps {
  tour: TourPackage & { operator_name?: string; operator_slug?: string; primary_image?: string | null };
  className?: string;
}

export function TourCard({ tour, className }: TourCardProps) {
  return (
    <Link href={`/tours/${tour.operator_slug ?? ''}`}>
      <div className={cn(
        "bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm",
        "hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 cursor-pointer",
        className
      )}>
        {/* Image */}
        <div className="relative h-48 bg-gray-100">
          {(tour.primary_image || tour.images?.[0]?.image_url) ? (
            <Image src={tour.primary_image ?? tour.images![0].image_url ?? ''} alt={tour.name} fill className="object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#2A9D8F]/20 to-[#F4A261]/30 flex items-center justify-center">
              <Compass size={36} className="text-[#2A9D8F]/50" />
            </div>
          )}
          <div className="absolute top-3 left-3">
            <Badge variant="success">Tour Package</Badge>
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          <h3 className="font-semibold text-gray-900 text-base mb-1 line-clamp-1">{tour.name}</h3>
          {tour.operator_name && (
            <p className="text-xs text-gray-500 mb-2">by {tour.operator_name}</p>
          )}

          <div className="flex items-center gap-4 text-xs text-gray-500 mb-2">
            <span className="flex items-center gap-1"><Clock size={12} /> {tour.duration_days} days</span>
            <span className="flex items-center gap-1"><Users size={12} /> Max {tour.max_group_size}</span>
          </div>

          <p className="text-xs text-gray-600 line-clamp-2 mb-3">{tour.description}</p>

          <div className="flex items-center justify-between pt-3 border-t border-gray-50">
            <div>
              <span className="text-lg font-bold text-[#0A7E8C]">{formatCurrency(tour.price_per_person)}</span>
              <span className="text-xs text-gray-400 ml-1">/person</span>
            </div>
            <span className="text-xs font-medium text-[#F4A261] bg-[#F4A261]/10 px-3 py-1 rounded-full">
              View Tour →
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
