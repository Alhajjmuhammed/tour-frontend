"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useAppSelector } from "@/store";
import { governmentApi } from "@/lib/api";
import { Spinner } from "@/components/ui/Spinner";
import { BarChart3, Hotel, MapPin, UtensilsCrossed, Users, CalendarDays, TrendingUp, DollarSign } from "lucide-react";

function StatCard({ label, value, icon: Icon, color, bg }: { label: string; value: string | number; icon: any; color: string; bg: string }) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl ${bg} flex items-center justify-center shrink-0`}>
        <Icon size={22} className={color} />
      </div>
      <div>
        <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-bold text-gray-900 mt-0.5">{value}</p>
      </div>
    </div>
  );
}

export default function GovernmentDashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAppSelector((s) => s.auth);

  useEffect(() => {
    if (!isAuthenticated) router.replace("/auth/login");
    else if (!["admin", "government"].includes(user?.role || "")) router.replace("/");
  }, [isAuthenticated, user]);

  const { data: overview, isLoading: loadingOverview } = useQuery({
    queryKey: ["gov-overview"],
    queryFn: () => governmentApi.getOverview().then((r) => r.data?.data),
    enabled: isAuthenticated,
  });

  const { data: destinations, isLoading: loadingDest } = useQuery({
    queryKey: ["gov-destinations"],
    queryFn: () => governmentApi.getTopDestinations().then((r) => r.data?.data),
    enabled: isAuthenticated,
  });

  const { data: trends, isLoading: loadingTrends } = useQuery({
    queryKey: ["gov-trends"],
    queryFn: () => governmentApi.getBookingTrends().then((r) => r.data?.data),
    enabled: isAuthenticated,
  });

  const isLoading = loadingOverview || loadingDest || loadingTrends;
  const totals = overview?.totals;
  const revenue = overview?.revenue;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-green-100 flex items-center justify-center">
              <BarChart3 className="text-green-600" size={22} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Government Analytics Portal</h1>
              <p className="text-gray-500 text-sm">Tanzania Tourism Platform · Read-only national overview</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {isLoading ? (
          <div className="flex justify-center py-20"><Spinner size="lg" /></div>
        ) : (
          <>
            {/* KPI Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <StatCard label="Verified Hotels" value={totals?.verified_hotels ?? "—"} icon={Hotel} color="text-[#0A7E8C]" bg="bg-teal-50" />
              <StatCard label="Tour Operators" value={totals?.verified_tour_operators ?? "—"} icon={MapPin} color="text-amber-600" bg="bg-amber-50" />
              <StatCard label="Restaurants" value={totals?.verified_restaurants ?? "—"} icon={UtensilsCrossed} color="text-orange-500" bg="bg-orange-50" />
              <StatCard label="Registered Tourists" value={totals?.total_tourists ?? "—"} icon={Users} color="text-purple-600" bg="bg-purple-50" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <StatCard label="Total Bookings" value={totals?.total_bookings ?? "—"} icon={CalendarDays} color="text-blue-600" bg="bg-blue-50" />
              <StatCard label="Confirmed Bookings" value={totals?.confirmed_bookings ?? "—"} icon={TrendingUp} color="text-green-600" bg="bg-green-50" />
              <StatCard label="Confirmed Revenue (USD)" value={revenue?.total_usd != null ? `$${Number(revenue.total_usd).toLocaleString()}` : "—"} icon={DollarSign} color="text-[#0A7E8C]" bg="bg-teal-50" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Top Hotel Cities */}
              <div className="bg-white rounded-2xl shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-5 flex items-center gap-2">
                  <Hotel size={18} className="text-[#0A7E8C]" /> Top Cities by Hotels
                </h2>
                <div className="space-y-3">
                  {destinations?.top_hotel_cities?.length > 0 ? (
                    destinations.top_hotel_cities.map((city: any, i: number) => (
                      <div key={city.city} className="flex items-center gap-3">
                        <span className="w-6 text-xs font-bold text-gray-400">#{i + 1}</span>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-medium text-gray-900">{city.city}</span>
                            <span className="text-xs text-gray-500">{city.count} hotels · ⭐ {Number(city.avg_rating).toFixed(1)}</span>
                          </div>
                          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#0A7E8C] rounded-full"
                              style={{ width: `${Math.min(100, (city.count / (destinations.top_hotel_cities[0]?.count || 1)) * 100)}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-400 text-sm text-center py-4">No data</p>
                  )}
                </div>
              </div>

              {/* Bookings by Type */}
              <div className="bg-white rounded-2xl shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-5 flex items-center gap-2">
                  <CalendarDays size={18} className="text-[#0A7E8C]" /> Bookings by Type
                </h2>
                <div className="space-y-4">
                  {trends?.by_booking_type?.length > 0 ? (
                    trends.by_booking_type.map((t: any) => {
                      const total = trends.by_booking_type.reduce((s: number, x: any) => s + x.count, 0);
                      const pct = total > 0 ? Math.round((t.count / total) * 100) : 0;
                      const colors: Record<string, string> = { hotel: "bg-[#0A7E8C]", tour: "bg-amber-500", restaurant: "bg-orange-400" };
                      return (
                        <div key={t.booking_type}>
                          <div className="flex items-center justify-between mb-1 text-sm">
                            <span className="capitalize font-medium text-gray-700">{t.booking_type}</span>
                            <span className="text-gray-500">{t.count} bookings · {pct}%</span>
                          </div>
                          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full ${colors[t.booking_type] || "bg-gray-400"}`} style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-gray-400 text-sm text-center py-4">No booking data</p>
                  )}
                </div>
              </div>

              {/* Monthly Trends */}
              {trends?.monthly_trends?.length > 0 && (
                <div className="bg-white rounded-2xl shadow-sm p-6 lg:col-span-2">
                  <h2 className="text-lg font-semibold text-gray-900 mb-5 flex items-center gap-2">
                    <TrendingUp size={18} className="text-[#0A7E8C]" /> Monthly Booking Trends
                  </h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-50 text-xs text-gray-400 uppercase tracking-wide">
                          <th className="text-left pb-3">Month</th>
                          <th className="text-right pb-3">Bookings</th>
                          <th className="text-right pb-3">Revenue (USD)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {trends.monthly_trends.slice(-12).map((row: any) => (
                          <tr key={row.month} className="hover:bg-gray-50/50">
                            <td className="py-2.5 text-gray-700">{row.month ? new Date(row.month).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : "—"}</td>
                            <td className="py-2.5 text-right font-medium text-gray-900">{row.total}</td>
                            <td className="py-2.5 text-right font-bold text-[#0A7E8C]">${Number(row.revenue ?? 0).toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
