"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useAppSelector, useAppDispatch } from "@/store";
import { setUser } from "@/store/authSlice";
import { authApi } from "@/lib/api";
import { Spinner } from "@/components/ui/Spinner";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { User, Mail, Phone, Globe, Shield, CalendarDays, Edit2, Save, X } from "lucide-react";
import { format, parseISO } from "date-fns";

export default function ProfilePage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { isAuthenticated, user } = useAppSelector((s) => s.auth);
  const qc = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ first_name: "", last_name: "", phone: "", nationality: "" });
  const [saveError, setSaveError] = useState("");

  const { data: profile, isLoading } = useQuery({
    queryKey: ["me"],
    queryFn: () => authApi.getMe().then((r) => r.data),
    enabled: isAuthenticated,
    onSuccess: (data: any) => {
      dispatch(setUser(data));
    },
  } as any);

  if (!isAuthenticated) {
    router.push("/auth/login?redirect=/profile");
    return null;
  }

  const me = (profile ?? user) as any;

  const startEdit = () => {
    setForm({
      first_name: me?.first_name ?? "",
      last_name: me?.last_name ?? "",
      phone: me?.phone ?? "",
      nationality: me?.tourist_profile?.nationality ?? "",
    });
    setSaveError("");
    setEditing(true);
  };

  const updateMutation = useMutation({
    mutationFn: (data: object) => authApi.updateMe(data),
    onSuccess: (res) => {
      dispatch(setUser(res.data));
      qc.invalidateQueries({ queryKey: ["me"] });
      setEditing(false);
    },
    onError: () => setSaveError("Failed to update profile. Please try again."),
  });

  if (isLoading && !me) {
    return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  }

  const roleLabel = me?.role?.replace("_", " ");
  const joinedDate = me?.created_at ? format(parseISO(me.created_at), "MMMM d, yyyy") : "";

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">My Profile</h1>
      <p className="text-gray-500 mb-8">Manage your account information</p>

      {/* Profile Card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#0A7E8C] to-[#2A9D8F] px-8 py-8">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-white text-2xl font-bold">
              {me?.first_name?.[0]?.toUpperCase() ?? me?.email?.[0]?.toUpperCase() ?? "U"}
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{me?.first_name} {me?.last_name}</h2>
              <p className="text-white/80 text-sm capitalize">{roleLabel}</p>
              {joinedDate && <p className="text-white/60 text-xs mt-0.5">Member since {joinedDate}</p>}
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="p-8">
          {!editing ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
                <InfoRow icon={User} label="First Name" value={me?.first_name} />
                <InfoRow icon={User} label="Last Name" value={me?.last_name} />
                <InfoRow icon={Mail} label="Email" value={me?.email} />
                <InfoRow icon={Phone} label="Phone" value={me?.phone || "—"} />
                {me?.role === "tourist" && (
                  <InfoRow icon={Globe} label="Nationality" value={me?.tourist_profile?.nationality || "—"} />
                )}
                {me?.role !== "tourist" && me?.vendor_profile && (
                  <InfoRow icon={Shield} label="Business" value={me.vendor_profile.business_name} />
                )}
                <InfoRow
                  icon={Shield}
                  label="Email Verified"
                  value={me?.is_email_verified ? "Verified ✓" : "Not verified"}
                  valueClass={me?.is_email_verified ? "text-green-600" : "text-amber-600"}
                />
                {me?.role === "tourist" && (
                  <InfoRow icon={CalendarDays} label="Total Trips" value={String(me?.tourist_profile?.total_trips ?? 0)} />
                )}
              </div>
              <Button onClick={startEdit} variant="outline">
                <Edit2 size={15} className="mr-2" /> Edit Profile
              </Button>
            </>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); updateMutation.mutate(form); }} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="First Name"
                  value={form.first_name}
                  onChange={(e) => setForm((f) => ({ ...f, first_name: e.target.value }))}
                  leftIcon={<User size={16} />}
                />
                <Input
                  label="Last Name"
                  value={form.last_name}
                  onChange={(e) => setForm((f) => ({ ...f, last_name: e.target.value }))}
                />
                <Input
                  label="Phone"
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  leftIcon={<Phone size={16} />}
                />
                {me?.role === "tourist" && (
                  <Input
                    label="Nationality"
                    value={form.nationality}
                    onChange={(e) => setForm((f) => ({ ...f, nationality: e.target.value }))}
                    leftIcon={<Globe size={16} />}
                  />
                )}
              </div>
              {saveError && <p className="text-sm text-red-500">{saveError}</p>}
              <div className="flex gap-3">
                <Button type="submit" isLoading={updateMutation.isPending}>
                  <Save size={15} className="mr-2" /> Save Changes
                </Button>
                <Button type="button" variant="ghost" onClick={() => setEditing(false)}>
                  <X size={15} className="mr-1" /> Cancel
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {me?.role === "tourist" && (
          <QuickLink href="/bookings" icon={CalendarDays} label="My Bookings" desc="View and manage your reservations" />
        )}
        <QuickLink href="/auth/login" icon={Shield} label="Change Password" desc="Update your account password" onClick={() => router.push("/profile/change-password")} />
      </div>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value, valueClass = "text-gray-900" }: {
  icon: any; label: string; value?: string | null; valueClass?: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-9 h-9 bg-gray-50 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
        <Icon size={16} className="text-gray-400" />
      </div>
      <div>
        <p className="text-xs text-gray-400 mb-0.5">{label}</p>
        <p className={`text-sm font-medium ${valueClass}`}>{value || "—"}</p>
      </div>
    </div>
  );
}

function QuickLink({ href, icon: Icon, label, desc, onClick }: {
  href: string; icon: any; label: string; desc: string; onClick?: () => void;
}) {
  return (
    <a
      href={onClick ? undefined : href}
      onClick={onClick}
      className="flex items-center gap-4 bg-white rounded-xl border border-gray-100 shadow-sm p-4 hover:shadow-md transition-shadow cursor-pointer"
    >
      <div className="w-10 h-10 bg-[#0A7E8C]/10 rounded-xl flex items-center justify-center">
        <Icon size={18} className="text-[#0A7E8C]" />
      </div>
      <div>
        <p className="font-semibold text-gray-900 text-sm">{label}</p>
        <p className="text-xs text-gray-500">{desc}</p>
      </div>
    </a>
  );
}
