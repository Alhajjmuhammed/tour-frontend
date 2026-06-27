"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authApi } from "@/lib/api";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { User, Mail, Lock, Building2, Eye, EyeOff, CheckCircle } from "lucide-react";

const touristSchema = z.object({
  first_name: z.string().min(2, "Required"),
  last_name: z.string().min(2, "Required"),
  email: z.string().email("Invalid email"),
  password: z.string().min(8, "At least 8 characters"),
  confirm_password: z.string(),
  nationality: z.string().optional(),
}).refine((d) => d.password === d.confirm_password, { message: "Passwords don't match", path: ["confirm_password"] });

const vendorSchema = z.object({
  vendor_type: z.enum(["hotel", "tour_operator", "restaurant"]),
  first_name: z.string().min(2, "Required"),
  last_name: z.string().min(2, "Required"),
  email: z.string().email("Invalid email"),
  password: z.string().min(8, "At least 8 characters"),
  confirm_password: z.string(),
  business_name: z.string().min(2, "Required"),
  tax_id: z.string().optional(),
  phone: z.string().min(9, "Valid phone required"),
}).refine((d) => d.password === d.confirm_password, { message: "Passwords don't match", path: ["confirm_password"] });

export default function RegisterPage() {
  const router = useRouter();
  const [accountType, setAccountType] = useState<"tourist" | "vendor">("tourist");
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState(false);

  const schema = accountType === "tourist" ? touristSchema : vendorSchema;

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { vendor_type: "hotel", travel_style: "mid_range" } as any,
  });

  const mutation = useMutation({
    mutationFn: (data: any) =>
      accountType === "tourist" ? authApi.registerTourist(data) : authApi.registerVendor(data),
    onSuccess: () => {
      setSuccess(true);
    },
    onError: (err: any) => {
      const data = err?.response?.data;
      if (data?.errors && typeof data.errors === "object") {
        const messages: string[] = [];
        Object.entries(data.errors).forEach(([field, errs]) => {
          const list = Array.isArray(errs) ? errs : [errs];
          list.forEach((e: any) => messages.push(`${field}: ${e}`));
        });
        setServerError(messages.join(" | ") || data.message);
      } else {
        setServerError(data?.message || "Registration failed. Please try again.");
      }
    },
  });

  const onSubmit = (data: any) => {
    setServerError("");
    mutation.mutate(data);
  };

  if (success) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <CheckCircle size={56} className="text-[#0A7E8C] mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Account Created!</h2>
          <p className="text-gray-600 mb-1">
            {accountType === "tourist"
              ? "Please check your email to verify your account."
              : "Your vendor account is under review. We'll notify you once approved."}
          </p>
          <Link href="/auth/login" className="mt-6 inline-block">
            <Button>Sign In</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 bg-gray-50">
      <div className="w-full max-w-lg">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <div className="text-center mb-6">
            <div className="w-12 h-12 bg-[#0A7E8C] rounded-xl flex items-center justify-center mx-auto mb-3">
              <span className="text-white font-bold text-xl">T</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Create Account</h1>
          </div>

          {/* Account type toggle */}
          <div className="flex gap-2 bg-gray-50 p-1 rounded-xl mb-6">
            {(["tourist", "vendor"] as const).map((type) => (
              <button
                key={type}
                onClick={() => { setAccountType(type); reset(); setServerError(""); }}
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all capitalize ${accountType === type ? "bg-white text-[#0A7E8C] shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
              >
                {type === "tourist" ? "Tourist" : "Business / Vendor"}
              </button>
            ))}
          </div>

          {serverError && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm mb-4">{serverError}</div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Input {...register("first_name")} label="First Name" leftIcon={<User size={16} />} error={errors.first_name?.message as string} />
              <Input {...register("last_name")} label="Last Name" error={errors.last_name?.message as string} />
            </div>

            <Input {...register("email")} label="Email" type="email" leftIcon={<Mail size={16} />} error={errors.email?.message as string} autoComplete="email" />

            {accountType === "vendor" && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Business Type</label>
                  <select {...register("vendor_type")} className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A7E8C]">
                    <option value="hotel">Hotel</option>
                    <option value="tour_operator">Tour Operator</option>
                    <option value="restaurant">Restaurant</option>
                  </select>
                </div>
                <Input {...register("business_name")} label="Business Name" leftIcon={<Building2 size={16} />} error={errors.business_name?.message as string} />
                <div className="grid grid-cols-2 gap-3">
                  <Input {...register("tax_id")} label="Tax ID (optional)" error={errors.tax_id?.message as string} />
                  <Input {...register("phone")} label="Phone" placeholder="+255..." error={errors.phone?.message as string} />
                </div>
              </>
            )}

            {accountType === "tourist" && (
              <Input {...register("nationality")} label="Nationality (optional)" placeholder="e.g., Tanzanian, American..." />
            )}

            <Input
              {...register("password")}
              label="Password"
              type={showPassword ? "text" : "password"}
              leftIcon={<Lock size={16} />}
              rightIcon={
                <button type="button" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              }
              error={errors.password?.message as string}
              hint="Minimum 8 characters"
            />
            <Input {...register("confirm_password")} label="Confirm Password" type={showPassword ? "text" : "password"} leftIcon={<Lock size={16} />} error={errors.confirm_password?.message as string} />

            <Button type="submit" fullWidth size="lg" isLoading={mutation.isPending}>
              Create Account
            </Button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-5">
            Already have an account?{" "}
            <Link href="/auth/login" className="text-[#0A7E8C] font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
