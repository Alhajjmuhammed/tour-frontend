"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { CheckCircle, Download, Home } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { bookingsApi, paymentsApi } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { useAppSelector } from "@/store";
import { formatCurrency } from "@/lib/utils";

export default function BookingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { isAuthenticated } = useAppSelector((s) => s.auth);
  const [paymentMethod, setPaymentMethod] = useState<"stripe" | "mpesa">("stripe");
  const [mpesaPhone, setMpesaPhone] = useState("");
  const [paymentInitiated, setPaymentInitiated] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!isAuthenticated) router.replace("/auth/login");
  }, [isAuthenticated]);

  const { data: booking, isLoading } = useQuery({
    queryKey: ["booking", id],
    queryFn: () => bookingsApi.getBooking(id).then((r) => r.data),
    enabled: !!id && isAuthenticated,
  });

  const payMutation = useMutation({
    mutationFn: async () => {
      if (paymentMethod === "stripe") {
        const res = await paymentsApi.initiateStripe(id);
        return res.data;
      } else {
        const res = await paymentsApi.initiateMpesa(id, mpesaPhone);
        return res.data;
      }
    },
    onSuccess: (data) => {
      setPaymentInitiated(true);
      if (paymentMethod === "stripe" && data.client_secret) {
        setMessage("Redirecting to Stripe checkout…");
        // In production, redirect to Stripe.js payment element page
        window.location.href = `/payments/stripe?secret=${data.client_secret}&booking=${id}`;
      } else {
        setMessage("M-Pesa STK Push sent to your phone. Enter your PIN to complete payment.");
      }
    },
    onError: (e: any) => {
      setMessage(e?.response?.data?.message || "Payment initiation failed. Please try again.");
    },
  });

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Spinner size="lg" />
    </div>
  );

  if (!booking) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <p className="text-gray-500">Booking not found.</p>
      <Button onClick={() => router.push("/bookings")}>View All Bookings</Button>
    </div>
  );

  const isPaid = booking.payment_status === "paid";

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-xl mx-auto px-4">
        {/* Confirmation header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 mb-4">
            <CheckCircle className="text-green-600" size={40} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Booking Confirmed!</h1>
          <p className="text-gray-500 mt-1">Your reservation is confirmed and ready.</p>
        </div>

        {/* Booking card */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Booking Details</h2>
          <div className="space-y-3 text-sm">
            <Row label="Reference" value={booking.booking_ref} mono />
            <Row label="Type" value={booking.booking_type} capitalize />
            <Row label="Status" value={booking.status} capitalize />
            <Row label="Subtotal" value={formatCurrency(booking.subtotal, "USD")} />
            <Row label="Taxes (18% VAT)" value={formatCurrency(booking.taxes, "USD")} />
            <Row label="Total" value={formatCurrency(booking.total_price, "USD")} bold />
            <Row label="Payment Status" value={booking.payment_status} capitalize colored={!isPaid} />
          </div>
        </div>

        {/* Payment section */}
        {!isPaid && !paymentInitiated && (
          <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Complete Payment</h2>
            <div className="flex gap-3 mb-5">
              {(["stripe", "mpesa"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setPaymentMethod(m)}
                  className={`flex-1 py-3 rounded-xl text-sm font-semibold border-2 transition-colors ${paymentMethod === m ? "border-[#0A7E8C] bg-teal-50 text-[#0A7E8C]" : "border-gray-200 text-gray-500"}`}
                >
                  {m === "stripe" ? "💳 Card (Stripe)" : "📱 M-Pesa"}
                </button>
              ))}
            </div>

            {paymentMethod === "mpesa" && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">M-Pesa Phone Number</label>
                <input
                  type="tel"
                  placeholder="e.g. 0712345678"
                  value={mpesaPhone}
                  onChange={(e) => setMpesaPhone(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A7E8C]/20 focus:border-[#0A7E8C]"
                />
              </div>
            )}

            <Button
              onClick={() => payMutation.mutate()}
              isLoading={payMutation.isPending}
              fullWidth
            >
              Pay {formatCurrency(booking.total_price, "USD")}
            </Button>
          </div>
        )}

        {message && (
          <div className={`rounded-xl p-4 mb-6 text-sm ${paymentInitiated ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
            {message}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button variant="outline" fullWidth onClick={() => router.push("/bookings")}>
            View All Bookings
          </Button>
          <Button variant="ghost" fullWidth onClick={() => router.push("/")}>
            <Home size={16} className="mr-1.5" /> Back to Home
          </Button>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, mono, capitalize, bold, colored }: {
  label: string; value: string; mono?: boolean; capitalize?: boolean; bold?: boolean; colored?: boolean;
}) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
      <span className="text-gray-500">{label}</span>
      <span className={`font-${bold ? "bold" : "medium"} ${bold ? "text-[#0A7E8C] text-base" : "text-gray-900"} ${mono ? "font-mono" : ""} ${capitalize ? "capitalize" : ""} ${colored ? "text-amber-600" : ""}`}>
        {value}
      </span>
    </div>
  );
}
