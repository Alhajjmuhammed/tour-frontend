"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { reviewsApi } from "@/lib/api";
import { StarRating } from "@/components/ui/StarRating";
import { Pagination } from "@/components/ui/Pagination";
import { Spinner } from "@/components/ui/Spinner";

interface Props {
  listingType: string;
  listingId: string;
}

export function ReviewsSection({ listingType, listingId }: Props) {
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["reviews", listingType, listingId, page],
    queryFn: () => reviewsApi.getListingReviews(listingType, listingId, { page }).then((r) => r.data),
  });

  const reviews: any[] = data?.results ?? data ?? [];
  const totalPages: number = data?.total_pages ?? 1;

  if (isLoading) {
    return (
      <div className="flex justify-center py-6">
        <Spinner size="sm" />
      </div>
    );
  }

  if (reviews.length === 0) return null;

  return (
    <div>
      <h3 className="font-semibold text-gray-900 mb-3">Guest Reviews</h3>
      <div className="space-y-3">
        {reviews.map((review: any) => (
          <div key={review.id} className="bg-gray-50 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="font-medium text-sm text-gray-900">{review.user_name}</p>
              <StarRating rating={review.rating} size="sm" showValue={false} />
            </div>
            <p className="text-sm text-gray-600">{review.comment}</p>
            {review.vendor_reply && (
              <div className="mt-2 pl-3 border-l-2 border-[#0A7E8C]">
                <p className="text-xs text-gray-500 font-medium">Hotel Reply:</p>
                <p className="text-sm text-gray-600">{review.vendor_reply}</p>
              </div>
            )}
          </div>
        ))}
      </div>
      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} className="mt-4" />
    </div>
  );
}
