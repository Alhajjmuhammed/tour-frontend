"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { offersApi } from "@/lib/api";
import { Spinner } from "@/components/ui/Spinner";
import { Pagination } from "@/components/ui/Pagination";
import { Tag, Clock, Percent, Building2, UtensilsCrossed, MapPin } from "lucide-react";
import { format, parseISO } from "date-fns";

interface Offer {
  id: string;
  offer_type: "hotel" | "tour" | "restaurant";
  title: string;
  description: string;
  discount_percent: string | null;
  discount_amount: string | null;
  promo_code: string | null;
  valid_from: string;
  valid_until: string;
  vendor_name: string;
  max_uses: number | null;
  current_uses: number;
}

const TYPE_CONFIG = {
  hotel: { icon: Building2, color: "bg-blue-50 text-blue-600 border-blue-100", label: "Hotel" },
  tour: { icon: MapPin, color: "bg-green-50 text-green-600 border-green-100", label: "Tour" },
  restaurant: { icon: UtensilsCrossed, color: "bg-orange-50 text-orange-600 border-orange-100", label: "Restaurant" },
};

export default function OffersPage() {
  const [page, setPage] = useState(1);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["active-offers", page],
    queryFn: () => offersApi.getActive({ page }).then((r) => r.data),
  });

  const offers: Offer[] = data?.results ?? data ?? [];
  const totalPages: number = data?.total_pages ?? 1;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 bg-orange-50 text-orange-600 px-4 py-1.5 rounded-full text-sm font-medium mb-4">
          <Tag size={16} /> Limited Time Deals
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-3">Special Offers</h1>
        <p className="text-gray-500 max-w-xl mx-auto">
          Exclusive discounts on hotels, tours, and restaurants across Tanzania.
        </p>
      </div>

      {isLoading && (
        <div className="flex justify-center py-20">
          <Spinner size="lg" />
        </div>
      )}

      {isError && (
        <div className="text-center py-20 text-red-500">Failed to load offers. Please try again.</div>
      )}

      {!isLoading && !isError && offers.length === 0 && (
        <div className="text-center py-20">
          <Tag size={48} className="text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">No active offers at the moment.</p>
          <p className="text-gray-400 text-sm mt-1">Check back soon for exclusive deals!</p>
        </div>
      )}

      {offers.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {offers.map((offer) => {
            const cfg = TYPE_CONFIG[offer.offer_type] ?? TYPE_CONFIG.hotel;
            const Icon = cfg.icon;
            const usesLeft = offer.max_uses ? offer.max_uses - offer.current_uses : null;

            return (
              <div key={offer.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                {/* Discount badge */}
                <div className="bg-gradient-to-r from-[#0A7E8C] to-[#2A9D8F] px-5 py-4 flex items-center justify-between">
                  <div>
                    <p className="text-white/80 text-xs font-medium uppercase tracking-wide">Discount</p>
                    <p className="text-white text-3xl font-bold">
                      {offer.discount_percent
                        ? `${parseFloat(offer.discount_percent).toFixed(0)}% OFF`
                        : `$${parseFloat(offer.discount_amount ?? "0").toFixed(0)} OFF`}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                    <Percent size={24} className="text-white" />
                  </div>
                </div>

                <div className="p-5">
                  {/* Type badge */}
                  <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${cfg.color} mb-3`}>
                    <Icon size={12} /> {cfg.label}
                  </span>

                  <h3 className="font-bold text-gray-900 text-lg leading-tight mb-1">{offer.title}</h3>
                  {offer.vendor_name && (
                    <p className="text-sm text-gray-500 mb-2">by {offer.vendor_name}</p>
                  )}
                  {offer.description && (
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">{offer.description}</p>
                  )}

                  {/* Promo code */}
                  {offer.promo_code && (
                    <div className="bg-gray-50 border border-dashed border-gray-200 rounded-lg px-4 py-2.5 flex items-center justify-between mb-4">
                      <span className="text-xs text-gray-500 font-medium">Promo Code</span>
                      <span className="font-mono font-bold text-[#0A7E8C] tracking-wider text-sm">{offer.promo_code}</span>
                    </div>
                  )}

                  {/* Footer */}
                  <div className="flex items-center justify-between text-xs text-gray-400 pt-3 border-t border-gray-100">
                    <div className="flex items-center gap-1">
                      <Clock size={12} />
                      <span>Expires {format(parseISO(offer.valid_until), "MMM d, yyyy")}</span>
                    </div>
                    {usesLeft !== null && (
                      <span className={usesLeft < 5 ? "text-red-500 font-medium" : ""}>
                        {usesLeft} left
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} className="mt-10" />
    </div>
  );
}
