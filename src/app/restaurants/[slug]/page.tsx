import { notFound } from "next/navigation";
import { MapPin, Clock, CheckCircle } from "lucide-react";
import { BookingForm } from "@/components/booking/BookingForm";
import { StarRating } from "@/components/ui/StarRating";
import { Badge } from "@/components/ui/Badge";
import { listingsApi } from "@/lib/api";

async function getRestaurant(slug: string) {
  try {
    const res = await listingsApi.getRestaurant(slug);
    return res.data;
  } catch {
    return null;
  }
}

const PRICE_LABELS: Record<string, string> = {
  "$": "Budget-friendly",
  "$$": "Moderate",
  "$$$": "Upscale",
  "$$$$": "Fine dining",
};

export default async function RestaurantDetailPage({ params }: { params: { slug: string } }) {
  const restaurant = await getRestaurant(params.slug);
  if (!restaurant) notFound();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="bg-gradient-to-r from-rose-600 to-orange-500 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex items-start gap-3 mb-3">
            <Badge variant="default">{restaurant.cuisine_type}</Badge>
            <Badge variant="info">{restaurant.price_range} — {PRICE_LABELS[restaurant.price_range]}</Badge>
            {restaurant.is_verified && (
              <span className="flex items-center gap-1.5 bg-green-500/20 text-green-100 text-sm px-3 py-1 rounded-full">
                <CheckCircle size={14} /> Verified
              </span>
            )}
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">{restaurant.name}</h1>
          <div className="flex items-center gap-4 text-rose-100 text-sm flex-wrap">
            <span className="flex items-center gap-1.5"><MapPin size={14} />{restaurant.city}, Tanzania</span>
            {restaurant.opening_hours && (
              <span className="flex items-center gap-1.5">
                <Clock size={14} />
                {typeof restaurant.opening_hours === "string"
                  ? restaurant.opening_hours
                  : Object.entries(restaurant.opening_hours as Record<string, string>)
                      .slice(0, 1)
                      .map(([day, hrs]) => `${day.charAt(0).toUpperCase() + day.slice(1)}: ${hrs}`)
                      .join(", ")}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 mt-3">
            <StarRating rating={restaurant.average_rating} size="sm" showValue reviewCount={restaurant.review_count} />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left */}
          <div className="lg:col-span-2 space-y-8">
            {/* About */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-4">About</h2>
              <p className="text-gray-600 leading-relaxed">{restaurant.description}</p>
            </div>

            {/* Menu */}
            {restaurant.menu_items?.length > 0 && (
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h2 className="text-xl font-bold text-gray-900 mb-5">Menu</h2>
                <div className="divide-y divide-gray-50">
                  {restaurant.menu_items.map((item: any) => (
                    <div key={item.id} className="flex items-center justify-between py-4 first:pt-0">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-gray-900">{item.name}</p>
                          {item.is_vegetarian && <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Veg</span>}
                        </div>
                        <p className="text-sm text-gray-500 mt-0.5">{item.description}</p>
                      </div>
                      <p className="text-base font-bold text-[#0A7E8C] ml-4 shrink-0">${item.price}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Opening Hours */}
            {restaurant.opening_hours && typeof restaurant.opening_hours === "object" && (
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Opening Hours</h2>
                <div className="divide-y divide-gray-50">
                  {Object.entries(restaurant.opening_hours as Record<string, string>).map(([day, hrs]) => (
                    <div key={day} className="flex items-center justify-between py-2.5 text-sm">
                      <span className="text-gray-600 capitalize font-medium">{day}</span>
                      <span className="text-gray-900">{hrs || "Closed"}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right — booking */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <BookingForm
                listingType="restaurant"
                listingId={restaurant.id}
                minPrice={undefined}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
