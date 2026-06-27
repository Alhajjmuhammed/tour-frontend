import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Phone, Globe, Mail, Star, CheckCircle2 } from "lucide-react";
import { listingsApi } from "@/lib/api";
import { StarRating } from "@/components/ui/StarRating";
import { Badge } from "@/components/ui/Badge";
import { BookingForm } from "@/components/booking/BookingForm";
import { ReviewsSection } from "@/components/listings/ReviewsSection";
import { PhotoGallery } from "@/components/listings/PhotoGallery";
import { formatCurrency } from "@/lib/utils";

interface Props {
  params: { slug: string };
}

export default async function HotelDetailPage({ params }: Props) {
  let hotel: any;
  try {
    const res = await listingsApi.getHotel(params.slug);
    hotel = res.data;
  } catch {
    return notFound();
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Photo gallery */}
          {hotel.images?.length > 0 ? (
            <PhotoGallery images={hotel.images} name={hotel.name} />
          ) : (
            <div className="relative h-72 rounded-2xl overflow-hidden bg-gray-100">
              {hotel.primary_image ? (
                <Image src={hotel.primary_image} alt={hotel.name} fill className="object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#0A7E8C]/20 to-[#2A9D8F]/30 flex items-center justify-center text-6xl">🏨</div>
              )}
            </div>
          )}

          {/* Header */}
          <div>
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{hotel.name}</h1>
                <div className="flex items-center gap-2 mt-1 text-gray-500 text-sm">
                  <MapPin size={14} />
                  <span>{hotel.address}, {hotel.city}</span>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <Badge variant="info">{hotel.star_rating} Stars</Badge>
                {hotel.is_verified && <Badge variant="success"><CheckCircle2 size={12} className="mr-1" />Verified</Badge>}
              </div>
            </div>
            <div className="mt-2">
              <StarRating rating={hotel.average_rating} size="md" reviewCount={hotel.review_count} />
            </div>
          </div>

          {/* Description */}
          <p className="text-gray-600 leading-relaxed">{hotel.description}</p>

          {/* Amenities */}
          {hotel.amenities?.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Amenities</h3>
              <div className="flex flex-wrap gap-2">
                {hotel.amenities.map((a: string) => (
                  <span key={a} className="text-sm text-gray-700 bg-gray-50 border border-gray-100 px-3 py-1 rounded-full">✓ {a}</span>
                ))}
              </div>
            </div>
          )}

          {/* Rooms */}
          {hotel.rooms?.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Room Types</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {hotel.rooms.map((room: any) => (
                  <div key={room.id} className="border border-gray-100 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-medium text-gray-900 capitalize">{room.room_type}</p>
                      <span className="font-bold text-[#0A7E8C]">{formatCurrency(room.price_per_night)}<span className="text-xs font-normal text-gray-400">/night</span></span>
                    </div>
                    <p className="text-xs text-gray-500">Capacity: {room.capacity} guests · {room.total_units} unit{room.total_units !== 1 ? "s" : ""} · {room.is_active ? "available" : "unavailable"}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reviews */}
          <ReviewsSection listingType="hotel" listingId={hotel.id} />
        </div>

        {/* Right: booking panel */}
        <div className="lg:col-span-1">
          <div className="sticky top-20">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-md p-6">
              <div className="mb-4">
                <p className="text-sm text-gray-500">Starts from</p>
                <span className="text-3xl font-bold text-[#0A7E8C]">{formatCurrency(hotel.min_price)}</span>
                <span className="text-sm text-gray-400">/night</span>
              </div>
              <BookingForm listingType="hotel" listingId={hotel.id} rooms={hotel.rooms || []} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
