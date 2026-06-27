"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { BarChart3, Hotel, UtensilsCrossed, MapPin, CalendarDays, TrendingUp, Plus, CheckCircle, XCircle, Clock } from "lucide-react";
import { listingsApi, bookingsApi } from "@/lib/api";
import { useAppSelector } from "@/store";
import { Spinner } from "@/components/ui/Spinner";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatCurrency } from "@/lib/utils";

const LISTING_ICON: Record<string, any> = {
  hotel: Hotel,
  tour_operator: MapPin,
  restaurant: UtensilsCrossed,
};

export default function VendorDashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAppSelector((s) => s.auth);
  const qc = useQueryClient();

  useEffect(() => {
    if (!isAuthenticated) router.replace("/auth/login");
    else if (!["hotel", "tour_operator", "restaurant"].includes(user?.role || "")) {
      router.replace("/");
    }
  }, [isAuthenticated, user]);

  const { data: bookings, isLoading: loadingBookings } = useQuery({
    queryKey: ["vendor-bookings"],
    queryFn: () => bookingsApi.getVendorBookings().then((r) => r.data),
    enabled: isAuthenticated,
  });

  const confirmMutation = useMutation({
    mutationFn: (id: string) => bookingsApi.confirmBooking(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["vendor-bookings"] }),
  });

  const recentBookings = bookings?.results?.slice(0, 5) || [];
  const totalRevenue = bookings?.results?.reduce((sum: number, b: any) => b.payment_status === "paid" ? sum + parseFloat(b.total_price) : sum, 0) || 0;
  const pendingCount = bookings?.results?.filter((b: any) => b.status === "pending").length || 0;
  const confirmedCount = bookings?.results?.filter((b: any) => b.status === "confirmed").length || 0;

  const RoleIcon = LISTING_ICON[user?.role || "hotel"] || Hotel;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-teal-100 flex items-center justify-center">
                <RoleIcon className="text-[#0A7E8C]" size={22} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Vendor Dashboard</h1>
                <p className="text-gray-500 text-sm capitalize">{user?.role?.replace("_", " ")} · {user?.full_name}</p>
              </div>
            </div>
            <Link href="/dashboard/listings/new">
              <Button><Plus size={16} className="mr-1.5" />Add Listing</Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <StatCard label="Total Revenue" value={formatCurrency(totalRevenue, "USD")} icon={TrendingUp} color="text-[#0A7E8C]" bg="bg-teal-50" />
          <StatCard label="Confirmed Bookings" value={String(confirmedCount)} icon={CheckCircle} color="text-green-600" bg="bg-green-50" />
          <StatCard label="Pending Bookings" value={String(pendingCount)} icon={Clock} color="text-amber-600" bg="bg-amber-50" />
        </div>

        {/* Recent Bookings */}
        <div className="bg-white rounded-2xl shadow-sm">
          <div className="flex items-center justify-between p-6 border-b border-gray-50">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <CalendarDays size={18} className="text-[#0A7E8C]" /> Recent Bookings
            </h2>
            <Link href="/bookings" className="text-sm text-[#0A7E8C] font-medium hover:underline">View all</Link>
          </div>

          {loadingBookings ? (
            <div className="flex justify-center py-12"><Spinner /></div>
          ) : recentBookings.length === 0 ? (
            <div className="text-center py-12 text-gray-400">No bookings yet.</div>
          ) : (
            <div className="divide-y divide-gray-50">
              {recentBookings.map((b: any) => (
                <div key={b.id} className="flex items-center justify-between p-5 hover:bg-gray-50/60 transition-colors">
                  <div>
                    <p className="font-semibold text-gray-900 font-mono text-sm">{b.booking_ref}</p>
                    <p className="text-xs text-gray-400 mt-0.5 capitalize">{b.booking_type} · {b.created_at?.split("T")[0]}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={b.status === "confirmed" ? "success" : b.status === "cancelled" ? "danger" : "warning"}>
                      {b.status}
                    </Badge>
                    <span className="font-bold text-[#0A7E8C] text-sm">{formatCurrency(b.total_price, "USD")}</span>
                    {b.status === "pending" && (
                      <Button
                        size="sm"
                        variant="outline"
                        isLoading={confirmMutation.isPending}
                        onClick={() => confirmMutation.mutate(b.id)}
                      >
                        Confirm
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick links */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <QuickLink href="/dashboard/listings" icon={RoleIcon} title="Manage Listings" desc="View and edit your property listings" />
          <QuickLink href="/dashboard/offers" icon={BarChart3} title="Offers & Promotions" desc="Create discount codes and special offers" />
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color, bg }: { label: string; value: string; icon: any; color: string; bg: string }) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm flex items-center gap-4">
      <div className={`w-11 h-11 rounded-xl ${bg} flex items-center justify-center shrink-0`}>
        <Icon size={20} className={color} />
      </div>
      <div>
        <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-bold text-gray-900 mt-0.5">{value}</p>
      </div>
    </div>
  );
}

function QuickLink({ href, icon: Icon, title, desc }: { href: string; icon: any; title: string; desc: string }) {
  return (
    <Link href={href} className="bg-white rounded-2xl p-5 shadow-sm flex items-center gap-4 hover:border-[#0A7E8C] border border-transparent transition-colors group">
      <div className="w-11 h-11 rounded-xl bg-teal-50 flex items-center justify-center shrink-0 group-hover:bg-teal-100 transition-colors">
        <Icon size={20} className="text-[#0A7E8C]" />
      </div>
      <div>
        <p className="font-semibold text-gray-900">{title}</p>
        <p className="text-sm text-gray-400">{desc}</p>
      </div>
    </Link>
  );
}
