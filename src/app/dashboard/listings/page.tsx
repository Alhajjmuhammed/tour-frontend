"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useAppSelector } from "@/store";
import { listingsApi } from "@/lib/api";
import { Spinner } from "@/components/ui/Spinner";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { ImageManager } from "@/components/listings/ImageManager";
import { Hotel, MapPin, UtensilsCrossed, Plus, ArrowLeft, Star, Images } from "lucide-react";

export default function VendorListingsPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAppSelector((s) => s.auth);

  useEffect(() => {
    if (!isAuthenticated) router.replace("/auth/login");
    else if (!["hotel", "tour_operator", "restaurant"].includes(user?.role || "")) {
      router.replace("/");
    }
  }, [isAuthenticated, user]);

  const isHotel = user?.role === "hotel";
  const isTour = user?.role === "tour_operator";
  const isRestaurant = user?.role === "restaurant";

  const [page, setPage] = useState(1);
  const [imageManagerItem, setImageManagerItem] = useState<{ id: string; name: string; listingType: "hotel" | "tour_operator" | "restaurant" | "tour_package" } | null>(null);

  const { data: hotels, isLoading: loadingHotels } = useQuery({
    queryKey: ["my-hotels", page],
    queryFn: () => listingsApi.getMyHotels({ page }).then((r) => r.data),
    enabled: isAuthenticated && isHotel,
  });

  const { data: tours, isLoading: loadingTours } = useQuery({
    queryKey: ["my-tours", page],
    queryFn: () => listingsApi.getMyTours({ page }).then((r) => r.data),
    enabled: isAuthenticated && isTour,
  });

  const { data: restaurants, isLoading: loadingRestaurants } = useQuery({
    queryKey: ["my-restaurants", page],
    queryFn: () => listingsApi.getMyRestaurants({ page }).then((r) => r.data),
    enabled: isAuthenticated && isRestaurant,
  });

  const isLoading = loadingHotels || loadingTours || loadingRestaurants;
  const activeData = isHotel ? hotels : isTour ? tours : restaurants;
  const listings = activeData?.results ?? activeData ?? [];
  const totalPages: number = activeData?.total_pages ?? 1;

  const RoleIcon = isHotel ? Hotel : isTour ? MapPin : UtensilsCrossed;
  const roleLabel = user?.role?.replace("_", " ");
  const createHref = isHotel ? "/listings/new/hotel" : isTour ? "/listings/new/tour" : "/listings/new/restaurant";

  const statusVariant = (s: string) =>
    s === "active" ? "success" : s === "pending" ? "warning" : "danger";

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/dashboard" className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
                <ArrowLeft size={18} />
              </Link>
              <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center">
                <RoleIcon size={20} className="text-[#0A7E8C]" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">My Listings</h1>
                <p className="text-sm text-gray-500 capitalize">{roleLabel} properties</p>
              </div>
            </div>
            <Button onClick={() => router.push(createHref)}>
              <Plus size={16} className="mr-1.5" /> Add New
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="flex justify-center py-20"><Spinner size="lg" /></div>
        ) : listings.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <RoleIcon size={48} className="mx-auto text-gray-200 mb-4" />
            <h3 className="text-lg font-semibold text-gray-700 mb-2">No listings yet</h3>
            <p className="text-gray-400 text-sm mb-6">Add your first {roleLabel} to start receiving bookings</p>
            <Button onClick={() => router.push(createHref)}>
              <Plus size={16} className="mr-1.5" /> Create Listing
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {listings.map((item: any) => (
              <div key={item.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                <div className="p-5 flex items-center justify-between gap-4 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <h3 className="font-semibold text-gray-900 text-lg">{item.name}</h3>
                    <Badge variant={statusVariant(item.status)}>{item.status}</Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-500 flex-wrap">
                    <span className="flex items-center gap-1"><MapPin size={13} />{item.city}</span>
                    {item.average_rating > 0 && (
                      <span className="flex items-center gap-1"><Star size={13} className="text-amber-400" />{Number(item.average_rating).toFixed(1)} ({item.review_count} reviews)</span>
                    )}
                    {isHotel && item.min_price && (
                      <span className="font-medium text-[#0A7E8C]">From ${item.min_price}/night</span>
                    )}
                    {isTour && item.packages && (
                      <span className="font-medium text-[#0A7E8C]">{item.packages.length} package(s)</span>
                    )}
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setImageManagerItem({ id: item.id, name: item.name, listingType: isHotel ? "hotel" : isTour ? "tour_operator" : "restaurant" })}
                  >
                    <Images size={14} className="mr-1" /> Photos
                  </Button>
                  <Link href={`/${isHotel ? "hotels" : isTour ? "tours" : "restaurants"}/${item.slug || item.id}`}>
                    <Button size="sm" variant="outline">View</Button>
                  </Link>
                </div>
              </div>
              {/* Per-package photo management for tour operators */}
              {isTour && item.packages?.length > 0 && (
                <div className="border-t border-gray-50 px-5 pb-4 pt-3 bg-gray-50/50 rounded-b-2xl">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Packages</p>
                  <div className="space-y-2">
                    {item.packages.map((pkg: any) => (
                      <div key={pkg.id} className="flex items-center justify-between bg-white rounded-xl px-4 py-2 border border-gray-100">
                        <div>
                          <span className="text-sm font-medium text-gray-800">{pkg.name}</span>
                          <span className="text-xs text-gray-400 ml-2">{pkg.duration_days}d · ${pkg.price_per_person}/person</span>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setImageManagerItem({ id: pkg.id, name: pkg.name, listingType: "tour_package" })}
                        >
                          <Images size={13} className="mr-1" /> Photos
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              </div>
            ))}
          </div>
        )}
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} className="mt-8" />
      </div>

      {imageManagerItem && (
        <ImageManager
          listingType={imageManagerItem.listingType}
          listingId={imageManagerItem.id}
          listingName={imageManagerItem.name}
          onClose={() => setImageManagerItem(null)}
        />
      )}
    </div>
  );
}
