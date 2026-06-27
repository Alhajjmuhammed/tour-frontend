import { notFound } from "next/navigation";
import { Clock, Users, CheckCircle } from "lucide-react";
import { BookingForm } from "@/components/booking/BookingForm";
import { StarRating } from "@/components/ui/StarRating";
import { Badge } from "@/components/ui/Badge";
import { PhotoGallery } from "@/components/listings/PhotoGallery";
import { listingsApi } from "@/lib/api";

async function getTourOperator(slug: string) {
  try {
    const res = await listingsApi.getTour(slug);
    return res.data;
  } catch {
    return null;
  }
}

export default async function TourDetailPage({ params }: { params: { id: string } }) {
  const operator = await getTourOperator(params.id);
  if (!operator) notFound();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="bg-gradient-to-r from-amber-600 to-orange-500 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <Badge variant="info">{operator.operator_type?.replace("_", " ")}</Badge>
                {operator.is_verified && (
                  <span className="flex items-center gap-1.5 bg-green-500/20 text-green-100 text-sm px-3 py-1 rounded-full">
                    <CheckCircle size={14} /> Verified Operator
                  </span>
                )}
              </div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2">{operator.name}</h1>
              <p className="text-orange-100 text-lg">{operator.city}, Tanzania</p>
              <div className="flex items-center gap-2 mt-3">
                <StarRating rating={operator.average_rating} size="sm" showValue reviewCount={operator.review_count} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Photo gallery */}
            {operator.images?.length > 0 && (
              <PhotoGallery images={operator.images} name={operator.name} />
            )}

            {/* About */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-4">About {operator.name}</h2>
              <p className="text-gray-600 leading-relaxed">{operator.description}</p>
              {operator.specializations?.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {operator.specializations.map((s: string) => (
                    <span key={s} className="bg-orange-50 text-orange-700 text-sm px-3 py-1 rounded-full">{s}</span>
                  ))}
                </div>
              )}
            </div>

            {/* Packages */}
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-5">Tour Packages</h2>
              <div className="space-y-4">
                {operator.packages?.map((pkg: any) => (
                  <div key={pkg.id} className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100 hover:border-orange-200 transition-colors">
                    {/* Package photo gallery */}
                    {pkg.images?.length > 0 && (
                      <PhotoGallery images={pkg.images} name={pkg.name} />
                    )}
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="text-lg font-semibold text-gray-900">{pkg.name}</h3>
                        <span className="text-xl font-bold text-[#0A7E8C]">${pkg.price_per_person}<span className="text-sm font-normal text-gray-500">/person</span></span>
                      </div>
                      <p className="text-gray-600 text-sm mb-4">{pkg.description}</p>
                      <div className="flex items-center gap-5 text-sm text-gray-500">
                        <span className="flex items-center gap-1.5"><Clock size={14} />{pkg.duration_days} Days</span>
                        <span className="flex items-center gap-1.5"><Users size={14} />Max {pkg.max_group_size}</span>
                      </div>
                      {pkg.included_activities?.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-gray-50">
                          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Included</p>
                          <div className="flex flex-wrap gap-1.5">
                            {pkg.included_activities.map((a: string) => (
                              <span key={a} className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded">✓ {a}</span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right — booking form */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <BookingForm
                listingType="tour"
                listingId={operator.id}
                packages={operator.packages}
                minPrice={operator.packages?.[0]?.price_per_person}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
