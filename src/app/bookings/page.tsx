"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { bookingsApi } from "@/lib/api";
import { Booking } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { Spinner } from "@/components/ui/Spinner";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Calendar, User, XCircle, AlertTriangle, CalendarDays } from "lucide-react";
import { useAppSelector } from "@/store";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Pagination } from "@/components/ui/Pagination";

export default function BookingsPage() {
  const { isAuthenticated } = useAppSelector((s) => s.auth);
  const router = useRouter();
  const qc = useQueryClient();

  const [page, setPage] = useState(1);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelError, setCancelError] = useState("");

  useEffect(() => {
    if (!isAuthenticated) router.push("/auth/login?next=/bookings");
  }, [isAuthenticated]);

  const { data, isLoading } = useQuery({
    queryKey: ["my-bookings", page],
    queryFn: () => bookingsApi.getMyBookings({ page }).then((r) => r.data),
    enabled: isAuthenticated,
  });

  const cancelMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      bookingsApi.cancelBooking(id, reason),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["my-bookings"] });
      setCancelTarget(null);
      setCancelReason("");
      setCancelError("");
    },
    onError: (err: any) => {
      setCancelError(err?.response?.data?.message || "Failed to cancel. Please try again.");
    },
  });

  const handleCancelSubmit = () => {
    if (!cancelReason.trim()) { setCancelError("Please provide a reason."); return; }
    if (!cancelTarget) return;
    cancelMutation.mutate({ id: cancelTarget.id, reason: cancelReason });
  };

  if (!isAuthenticated) return null;

  const bookings: Booking[] = data?.results ?? [];
  const totalPages: number = data?.total_pages ?? 1;
  const canCancel = (b: Booking) => !["cancelled", "completed"].includes(b.status);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">My Bookings</h1>
      <p className="text-gray-500 mb-8">Manage all your reservations</p>

      {isLoading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : bookings.length === 0 ? (
        <div className="text-center py-20">
          <CalendarDays size={48} className="text-gray-300 mx-auto mb-2" />
          <h3 className="text-xl font-semibold text-gray-700 mt-4">No bookings yet</h3>
          <p className="text-gray-500 mt-2">Start exploring and book your next Tanzania adventure!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking: Booking) => (
            <div key={booking.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="font-mono text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded">{booking.booking_ref}</span>
                    <Badge variant={booking.status === "confirmed" ? "success" : booking.status === "cancelled" ? "danger" : "warning"}>
                      {booking.status}
                    </Badge>
                    <Badge variant={booking.payment_status === "paid" ? "success" : booking.payment_status === "failed" ? "danger" : "warning"}>
                      {booking.payment_status}
                    </Badge>
                  </div>
                  <h3 className="font-semibold text-gray-900 capitalize">{booking.booking_type} Booking</h3>

                  <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-500">
                    {booking.check_in && (
                      <span className="flex items-center gap-1"><Calendar size={14} />{formatDate(booking.check_in)} – {formatDate(booking.check_out!)}</span>
                    )}
                    {booking.travel_date && (
                      <span className="flex items-center gap-1"><Calendar size={14} />Travel: {formatDate(booking.travel_date)}</span>
                    )}
                    <span className="flex items-center gap-1"><User size={14} />{booking.guests || booking.number_of_participants || 1} guest(s)</span>
                  </div>

                  {booking.status === "cancelled" && (booking as any).cancellation_reason && (
                    <p className="text-xs text-red-500 mt-2 italic">Reason: {(booking as any).cancellation_reason}</p>
                  )}
                </div>

                <div className="flex flex-col items-end gap-3">
                  <div className="text-right">
                    <p className="text-2xl font-bold text-[#0A7E8C]">{formatCurrency(booking.total_price)}</p>
                    <p className="text-xs text-gray-400 mt-0.5">incl. 18% VAT</p>
                  </div>
                  {canCancel(booking) && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-red-600 border-red-200 hover:bg-red-50"
                      onClick={() => { setCancelTarget(booking); setCancelReason(""); setCancelError(""); }}
                    >
                      <XCircle size={14} className="mr-1.5" /> Cancel
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} className="mt-8" />
      )}

      {/* Cancel Confirmation Modal */}
      <Modal
        isOpen={!!cancelTarget}
        onClose={() => { setCancelTarget(null); setCancelError(""); }}
        title="Cancel Booking"
        size="sm"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 bg-red-50 border border-red-100 rounded-xl p-4">
            <AlertTriangle size={18} className="text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-red-800">Are you sure you want to cancel?</p>
              <p className="text-xs text-red-600 mt-1">
                Booking <span className="font-mono font-semibold">{cancelTarget?.booking_ref}</span>. This action cannot be undone.
              </p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Reason for cancellation <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-400 resize-none"
              placeholder="e.g. Change of travel plans, unexpected circumstances..."
              value={cancelReason}
              onChange={(e) => { setCancelReason(e.target.value); setCancelError(""); }}
            />
            {cancelError && <p className="text-xs text-red-500 mt-1">{cancelError}</p>}
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              fullWidth
              onClick={() => { setCancelTarget(null); setCancelError(""); }}
            >
              Keep Booking
            </Button>
            <Button
              fullWidth
              className="bg-red-600 hover:bg-red-700 text-white border-red-600"
              isLoading={cancelMutation.isPending}
              onClick={handleCancelSubmit}
            >
              Yes, Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
