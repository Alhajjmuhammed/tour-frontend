"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAppSelector } from "@/store";
import { offersApi } from "@/lib/api";
import { Spinner } from "@/components/ui/Spinner";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Tag, Plus, ArrowLeft, Clock, Percent } from "lucide-react";
import { format, parseISO } from "date-fns";
import { Pagination } from "@/components/ui/Pagination";

const offerSchema = z.object({
  title: z.string().min(3, "Title is required"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  offer_type: z.enum(["hotel", "tour", "restaurant"]),
  discount_percent: z.string().optional(),
  discount_amount: z.string().optional(),
  promo_code: z.string().optional(),
  valid_from: z.string().min(1, "Start date required"),
  valid_until: z.string().min(1, "End date required"),
  max_uses: z.string().optional(),
}).refine((d) => d.discount_percent || d.discount_amount, {
  message: "Either discount % or amount is required",
  path: ["discount_percent"],
});

type OfferForm = z.infer<typeof offerSchema>;

export default function VendorOffersPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAppSelector((s) => s.auth);
  const qc = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [createError, setCreateError] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!isAuthenticated) router.replace("/auth/login");
    else if (!["hotel", "tour_operator", "restaurant"].includes(user?.role || "")) {
      router.replace("/");
    }
  }, [isAuthenticated, user]);

  const { data, isLoading } = useQuery({
    queryKey: ["my-offers", page],
    queryFn: () => offersApi.getMine({ page }).then((r) => r.data),
    enabled: isAuthenticated,
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<OfferForm>({
    resolver: zodResolver(offerSchema),
    defaultValues: { offer_type: user?.role === "tour_operator" ? "tour" : (user?.role as any) ?? "hotel" },
  });

  const createMutation = useMutation({
    mutationFn: (data: object) => offersApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["my-offers"] });
      setShowModal(false);
      reset();
      setCreateError("");
    },
    onError: (err: any) => {
      setCreateError(err?.response?.data?.message || "Failed to create offer.");
    },
  });

  const onSubmit = (data: OfferForm) => {
    createMutation.mutate({
      ...data,
      discount_percent: data.discount_percent || null,
      discount_amount: data.discount_amount || null,
      max_uses: data.max_uses ? Number(data.max_uses) : null,
    });
  };

  const offers = data?.results ?? [];
  const totalPages = data?.total_pages ?? 1;
  const isActive = (o: any) => o.is_active && new Date(o.valid_until) >= new Date();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/dashboard" className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
                <ArrowLeft size={18} />
              </Link>
              <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center">
                <Tag size={20} className="text-orange-500" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Offers & Promotions</h1>
                <p className="text-sm text-gray-500">Manage your discount codes</p>
              </div>
            </div>
            <Button onClick={() => setShowModal(true)}>
              <Plus size={16} className="mr-1.5" /> New Offer
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="flex justify-center py-20"><Spinner size="lg" /></div>
        ) : offers.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <Tag size={48} className="mx-auto text-gray-200 mb-4" />
            <h3 className="text-lg font-semibold text-gray-700 mb-2">No offers yet</h3>
            <p className="text-gray-400 text-sm mb-6">Create special deals and discount codes to attract more customers</p>
            <Button onClick={() => setShowModal(true)}><Plus size={16} className="mr-1.5" /> Create First Offer</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {offers.map((offer: any) => (
              <div key={offer.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="bg-gradient-to-r from-[#0A7E8C] to-[#2A9D8F] px-5 py-4 flex items-center justify-between">
                  <div>
                    <p className="text-white/70 text-xs uppercase tracking-wide">Discount</p>
                    <p className="text-white text-2xl font-bold">
                      {offer.discount_percent
                        ? `${parseFloat(offer.discount_percent).toFixed(0)}% OFF`
                        : `$${parseFloat(offer.discount_amount ?? "0").toFixed(0)} OFF`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={isActive(offer) ? "success" : "danger"}>
                      {isActive(offer) ? "Active" : "Expired"}
                    </Badge>
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="font-semibold text-gray-900 mb-1">{offer.title}</h3>
                  <p className="text-sm text-gray-500 mb-3">{offer.description}</p>
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <span className="flex items-center gap-1"><Clock size={12} />
                      {format(parseISO(offer.valid_from), "MMM d")} – {format(parseISO(offer.valid_until), "MMM d, yyyy")}
                    </span>
                    {offer.promo_code && (
                      <span className="font-mono bg-gray-100 px-2 py-0.5 rounded text-gray-700">{offer.promo_code}</span>
                    )}
                  </div>
                  {offer.max_uses && (
                    <div className="mt-2 text-xs text-gray-400">
                      Uses: {offer.current_uses} / {offer.max_uses}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} className="mt-8" />
      </div>

      {/* Create Offer Modal */}
      <Modal isOpen={showModal} onClose={() => { setShowModal(false); reset(); setCreateError(""); }} title="Create New Offer">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input {...register("title")} label="Offer Title" placeholder="e.g. Weekend Special" error={errors.title?.message} />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea {...register("description")} rows={3} placeholder="Describe the offer..." className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A7E8C]" />
            {errors.description && <p className="text-xs text-red-500 mt-1">{errors.description.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input {...register("discount_percent")} label="Discount %" placeholder="e.g. 20" type="number" error={errors.discount_percent?.message} />
            <Input {...register("discount_amount")} label="Or Fixed Amount ($)" placeholder="e.g. 50" type="number" />
          </div>
          <Input {...register("promo_code")} label="Promo Code (optional)" placeholder="e.g. SAVE20" />
          <div className="grid grid-cols-2 gap-3">
            <Input {...register("valid_from")} label="Valid From" type="date" error={errors.valid_from?.message} />
            <Input {...register("valid_until")} label="Valid Until" type="date" error={errors.valid_until?.message} />
          </div>
          <Input {...register("max_uses")} label="Max Uses (optional)" placeholder="Leave blank for unlimited" type="number" />
          {createError && <p className="text-sm text-red-500">{createError}</p>}
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={() => { setShowModal(false); reset(); }}>Cancel</Button>
            <Button type="submit" className="flex-1" isLoading={createMutation.isPending}>
              <Percent size={15} className="mr-1.5" /> Publish Offer
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
