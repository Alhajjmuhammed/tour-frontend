"use client";
import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { listingsApi } from "@/lib/api";
import { HotelCard } from "@/components/listings/HotelCard";
import { TourCard } from "@/components/listings/TourCard";
import { RestaurantCard } from "@/components/listings/RestaurantCard";
import { SearchBar } from "@/components/search/SearchBar";
import { SearchFiltersPanel, SearchFilters } from "@/components/search/SearchFilters";
import { Spinner } from "@/components/ui/Spinner";
import { Pagination } from "@/components/ui/Pagination";
import { Hotel, TourOperator, Restaurant } from "@/types";
import { Search } from "lucide-react";

function SearchContent() {
  const params = useSearchParams();
  const type = params.get("type") || "hotel";
  const query = params.get("q") || "";
  const city = params.get("city") || "";
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<SearchFilters>({});

  useEffect(() => setPage(1), [type, query, city]);

  const apiParams = {
    search: query || undefined,
    city: city || undefined,
    page,
    min_price: filters.min_price,
    max_price: filters.max_price,
    min_rating: filters.min_rating,
    amenities: filters.amenities?.join(","),
    cuisine_type: filters.cuisine_type,
    max_duration_days: filters.max_duration_days,
  };

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["search", type, query, city, page, filters],
    queryFn: () => {
      if (type === "hotel") return listingsApi.getHotels(apiParams).then((r) => r.data);
      if (type === "tour") return listingsApi.getTours(apiParams).then((r) => r.data);
      return listingsApi.getRestaurants(apiParams).then((r) => r.data);
    },
    placeholderData: (prev: any) => prev,
  });

  const results = data?.results || [];
  const totalPages = data?.total_pages || 1;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <SearchBar defaultType={type} defaultQuery={query} defaultCity={city} className="mb-6" />

      {/* Filter bar */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-sm text-gray-500">
            {isLoading ? "Searching..." : `${data?.count || 0} results found`}
          </p>
        </div>
        <SearchFiltersPanel filters={filters} onChange={(f) => { setFilters(f); setPage(1); }} listingType={type} />
      </div>

      {/* Results grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20"><Spinner size="lg" /></div>
      ) : results.length === 0 ? (
        <div className="text-center py-20">
          <Search size={48} className="text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-700 mb-2">No results found</h3>
          <p className="text-gray-500">Try adjusting your search terms or filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {type === "hotel" && (results as Hotel[]).map((h) => <HotelCard key={h.id} hotel={h} />)}
          {type === "tour" && (results as TourOperator[]).flatMap((op) =>
            op.packages?.map((pkg) => <TourCard key={pkg.id} tour={{ ...pkg, operator_name: op.name, operator_slug: op.slug }} />) || []
          )}
          {type === "restaurant" && (results as Restaurant[]).map((r) => <RestaurantCard key={r.id} restaurant={r} />)}
        </div>
      )}

      {/* Pagination */}
      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} className="mt-10" />
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center py-20"><Spinner size="lg" /></div>}>
      <SearchContent />
    </Suspense>
  );
}
