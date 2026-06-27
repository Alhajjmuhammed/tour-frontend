"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format, addDays, differenceInCalendarDays } from "date-fns";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { CreditCard, Phone, Info } from "lucide-react";
import type { Room, TourPackage } from "@/types";
import { cn, formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { bookingsApi } from "@/lib/api";
import { Input } from "@/components/ui/Input";

/* ─── schemas ─── */
const hotelSchema = z.object({
  room_id: z.string().uuid("Select a room"),
  check_in: z.string().min(1, "Required"),
  check_out: z.string().min(1, "Required"),
  guests: z.coerce.number().min(1).max(20),
  payment_method: z.enum(["stripe", "mpesa"]),
  phone: z.string().optional(),
  special_requests: z.string().max(500).optional(),
});

const tourSchema = z.object({
  package_id: z.string().uuid("Select a package"),
  departure_date: z.string().min(1, "Required"),
  guests: z.coerce.number().min(1).max(100),
  payment_method: z.enum(["stripe", "mpesa"]),
  phone: z.string().optional(),
});

const restaurantSchema = z.object({
  reservation_date: z.string().min(1, "Required"),
  reservation_time: z.string().min(1, "Required"),
  guests: z.coerce.number().min(1).max(50),
  payment_method: z.enum(["stripe", "mpesa"]),
  phone: z.string().optional(),
  special_requests: z.string().max(500).optional(),
});

export interface BookingFormProps {
  listingType: "hotel" | "tour" | "restaurant";
  listingId: string;
  rooms?: Room[];
  packages?: TourPackage[];
  minPrice?: number;
}

export function BookingForm({ listingType, listingId, rooms, packages, minPrice }: BookingFormProps) {
  const router = useRouter();
  const [paymentMethod, setPaymentMethod] = useState<"stripe" | "mpesa">("stripe");
  const [apiError, setApiError] = useState<string | null>(null);

  const schema =
    listingType === "hotel" ? hotelSchema :
    listingType === "tour" ? tourSchema :
    restaurantSchema;

  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { payment_method: "stripe", guests: 1 } as any,
  });

  const checkIn = watch("check_in");
  const checkOut = watch("check_out");
  const nights = checkIn && checkOut ? Math.max(0, differenceInCalendarDays(new Date(checkOut), new Date(checkIn))) : 0;

  const selectedRoom = rooms?.find((r) => r.id === watch("room_id"));
  const selectedPkg = packages?.find((p) => p.id === watch("package_id"));

  const subtotal =
    listingType === "hotel" && selectedRoom ? selectedRoom.price_per_night * nights :
    listingType === "tour" && selectedPkg ? selectedPkg.price_per_person * (watch("guests") || 1) :
    minPrice ?? 0;
  const taxes = subtotal * 0.18;
  const total = subtotal + taxes;

  const mutation = useMutation({
    mutationFn: async (formData: any) => {
      const payload = { ...formData, payment_method: paymentMethod };
      if (listingType === "hotel") return bookingsApi.bookHotel({ ...payload, hotel_id: listingId }).then((r) => r.data);
      if (listingType === "tour") return bookingsApi.bookTour({ ...payload, operator_id: listingId }).then((r) => r.data);
      return bookingsApi.bookRestaurant({ ...payload, restaurant_id: listingId }).then((r) => r.data);
    },
    onSuccess: (data) => { router.push(`/bookings/${data.data?.id ?? data.id}`); },
    onError: (e: any) => { setApiError(e?.response?.data?.message || "Booking failed. Please try again."); },
  });

  const onSubmit = (formData: any) => { setApiError(null); mutation.mutate(formData); };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Hotel specific */}
      {listingType === "hotel" && rooms && (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Room Type</label>
            <select
              {...register("room_id")}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A7E8C]"
            >
              <option value="">Select a room...</option>
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.room_type} — {formatCurrency(r.price_per_night)}/night (Max {r.capacity} guests)
                </option>
              ))}
            </select>
            {errors.room_id && <p className="text-xs text-red-600 mt-1">{errors.room_id.message as string}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input {...register("check_in")} label="Check-in" type="date" min={format(new Date(), "yyyy-MM-dd")} error={errors.check_in?.message as string} />
            <Input {...register("check_out")} label="Check-out" type="date" min={checkIn || format(addDays(new Date(), 1), "yyyy-MM-dd")} error={errors.check_out?.message as string} />
          </div>

          <Input {...register("guests")} label="Guests" type="number" min={1} max={20} error={errors.guests?.message as string} />
          <Input {...register("special_requests")} label="Special Requests (optional)" placeholder="e.g., early check-in, dietary requirements" />
        </>
      )}

      {/* Tour specific */}
      {listingType === "tour" && packages && (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Tour Package</label>
            <select {...register("package_id")} className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A7E8C]">
              <option value="">Select a package...</option>
              {packages.map((p) => (
                <option key={p.id} value={p.id}>{p.name} — {formatCurrency(p.price_per_person)}/person ({p.duration_days}d)</option>
              ))}
            </select>
          </div>
          <Input {...register("departure_date")} label="Travel Date" type="date" min={format(new Date(), "yyyy-MM-dd")} error={errors.departure_date?.message as string} />
          <Input {...register("guests")} label="Participants" type="number" min={1} max={100} error={errors.guests?.message as string} />
        </>
      )}

      {/* Payment method */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
        <div className="grid grid-cols-2 gap-3">
          {(["stripe", "mpesa"] as const).map((method) => (
            <button
              key={method}
              type="button"
              onClick={() => setPaymentMethod(method)}
              className={cn(
                "flex items-center gap-2 p-3 rounded-xl border-2 text-sm font-medium transition-all",
                paymentMethod === method ? "border-[#0A7E8C] bg-[#0A7E8C]/5 text-[#0A7E8C]" : "border-gray-200 text-gray-600"
              )}
            >
              {method === "stripe" ? <><CreditCard size={16} /> Card / Stripe</> : <><Phone size={16} /> M-Pesa</>}
            </button>
          ))}
        </div>
      </div>

      {paymentMethod === "mpesa" && (
        <Input {...register("phone")} label="M-Pesa Phone Number" placeholder="0712345678 or +255712345678" leftIcon={<Phone size={16} />} />
      )}

      {/* Restaurant specific */}
      {listingType === "restaurant" && (
        <>
          <Input {...register("reservation_date")} label="Reservation Date" type="date" min={format(new Date(), "yyyy-MM-dd")} error={errors.reservation_date?.message as string} />
          <Input {...register("reservation_time")} label="Reservation Time" type="time" error={errors.reservation_time?.message as string} />
          <Input {...register("guests")} label="Number of Guests" type="number" min={1} max={50} error={errors.guests?.message as string} />
          <Input {...register("special_requests")} label="Special Requests (optional)" placeholder="e.g. birthday, dietary requirements" />
        </>
      )}

      {/* Price summary */}
      {subtotal > 0 && (
        <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm">
          <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
          <div className="flex justify-between text-gray-600"><span>Taxes (18% VAT)</span><span>{formatCurrency(taxes)}</span></div>
          <div className="flex justify-between font-bold text-gray-900 border-t border-gray-200 pt-2 mt-2">
            <span>Total</span><span className="text-[#0A7E8C]">{formatCurrency(total)}</span>
          </div>
        </div>
      )}

      {apiError && (
        <p className="text-sm text-red-600 bg-red-50 rounded-lg px-4 py-3">{apiError}</p>
      )}

      <Button type="submit" isLoading={mutation.isPending} fullWidth size="lg">
        Confirm Booking
      </Button>

      <p className="text-xs text-gray-500 text-center flex items-center justify-center gap-1">
        <Info size={12} /> Secured with 256-bit SSL encryption
      </p>
    </form>
  );
}

export default BookingForm;
