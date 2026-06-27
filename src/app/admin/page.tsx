"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import {
  Shield, Users, Hotel, CheckCircle, XCircle, Clock, AlertTriangle,
  Trash2, Pencil, MapPin, UtensilsCrossed, Eye, EyeOff, Search, X, Plus,
  CalendarDays, ChevronDown, BedDouble,
} from "lucide-react";
import { adminManagementApi, bookingsApi } from "@/lib/api";
import { useAppSelector } from "@/store";
import { Spinner } from "@/components/ui/Spinner";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";

type Section = "overview" | "hotels" | "tours" | "restaurants" | "vendors" | "bookings";

const LISTING_SECTIONS = [
  { key: "hotels" as Section, label: "Hotels", type: "hotel" as const },
  { key: "tours" as Section, label: "Tours", type: "tour_operator" as const },
  { key: "restaurants" as Section, label: "Restaurants", type: "restaurant" as const },
];

const STATUS_VARIANT: Record<string, "success" | "warning" | "danger" | "default"> = {
  active: "success",
  pending: "warning",
  suspended: "danger",
};

export default function AdminDashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAppSelector((s) => s.auth);
  const qc = useQueryClient();
  const searchParams = useSearchParams();
  const section = (searchParams.get("section") ?? "overview") as Section;
  const [editListing, setEditListing] = useState<{ type: string; data: any } | null>(null);
  const [addListing, setAddListing] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ type: string; id: string; name: string } | null>(null);
  const [search, setSearch] = useState("");

  // Per-section page state (reset when section changes)
  const [hotelsPage, setHotelsPage] = useState(1);
  const [toursPage, setToursPage] = useState(1);
  const [restaurantsPage, setRestaurantsPage] = useState(1);
  const [vendorsPage, setVendorsPage] = useState(1);
  const [bookingsPage, setBookingsPage] = useState(1);

  // Reset page when section changes
  useEffect(() => {
    setHotelsPage(1); setToursPage(1); setRestaurantsPage(1);
    setVendorsPage(1); setBookingsPage(1); setSearch("");
  }, [section]);

  useEffect(() => {
    if (!isAuthenticated) router.replace("/auth/login");
    else if (user?.role !== "admin") router.replace("/");
  }, [isAuthenticated, user]);

  // ---- Queries ----
  const pendingQ = useQuery({
    queryKey: ["pending-vendors"],
    queryFn: () =>
      adminManagementApi.getAllVendors().then((r) =>
        (r.data?.data ?? r.data?.results ?? []).filter((v: any) => !v.vendor_profile?.is_verified)
      ),
    enabled: isAuthenticated && user?.role === "admin",
  });

  const allVendorsQ = useQuery({
    queryKey: ["admin-all-vendors", vendorsPage],
    queryFn: () => adminManagementApi.getAllVendors({ page: vendorsPage }).then((r) => r.data?.data ?? r.data),
    enabled: isAuthenticated && user?.role === "admin" && section === "vendors",
  });

  const hotelsQ = useQuery({
    queryKey: ["admin-hotels", hotelsPage],
    queryFn: () => adminManagementApi.getAllListings("hotel", { page: hotelsPage }).then((r) => r.data?.data ?? r.data),
    enabled: isAuthenticated && user?.role === "admin" && section === "hotels",
  });

  const toursQ = useQuery({
    queryKey: ["admin-tours", toursPage],
    queryFn: () => adminManagementApi.getAllListings("tour_operator", { page: toursPage }).then((r) => r.data?.data ?? r.data),
    enabled: isAuthenticated && user?.role === "admin" && section === "tours",
  });

  const restaurantsQ = useQuery({
    queryKey: ["admin-restaurants", restaurantsPage],
    queryFn: () => adminManagementApi.getAllListings("restaurant", { page: restaurantsPage }).then((r) => r.data?.data ?? r.data),
    enabled: isAuthenticated && user?.role === "admin" && section === "restaurants",
  });

  const bookingsQ = useQuery({
    queryKey: ["admin-bookings", bookingsPage],
    queryFn: () => bookingsApi.getAdminBookings({ page: bookingsPage }).then((r) => r.data),
    enabled: isAuthenticated && user?.role === "admin" && section === "bookings",
  });

  // ---- Mutations ----
  const approveListingM = useMutation({
    mutationFn: ({ type, id, action }: { type: string; id: string; action: "approve" | "reject" }) =>
      adminManagementApi.approveListing(type, id, action),
    onSuccess: (_, vars) => {
      const qKey =
        vars.type === "hotel" ? "admin-hotels" :
        vars.type === "tour_operator" ? "admin-tours" : "admin-restaurants";
      qc.invalidateQueries({ queryKey: [qKey] });
    },
  });

  const deleteListingM = useMutation({
    mutationFn: ({ type, id }: { type: string; id: string }) =>
      adminManagementApi.deleteListing(type, id),
    onSuccess: (_, vars) => {
      setDeleteConfirm(null);
      const qKey =
        vars.type === "hotel" ? "admin-hotels" :
        vars.type === "tour_operator" ? "admin-tours" : "admin-restaurants";
      qc.invalidateQueries({ queryKey: [qKey] });
    },
  });

  const updateListingM = useMutation({
    mutationFn: ({ type, id, data }: { type: string; id: string; data: object }) =>
      adminManagementApi.updateListing(type, id, data),
    onSuccess: (_, vars) => {
      setEditListing(null);
      const qKey =
        vars.type === "hotel" ? "admin-hotels" :
        vars.type === "tour_operator" ? "admin-tours" : "admin-restaurants";
      qc.invalidateQueries({ queryKey: [qKey] });
    },
  });

  const createListingM = useMutation({
    mutationFn: ({ type, data }: { type: string; data: object }) =>
      adminManagementApi.createListing(type, data),
    onSuccess: (_, vars) => {
      setAddListing(null);
      const qKey =
        vars.type === "hotel" ? "admin-hotels" :
        vars.type === "tour_operator" ? "admin-tours" : "admin-restaurants";
      qc.invalidateQueries({ queryKey: [qKey] });
    },
  });

  const approveVendorM = useMutation({
    mutationFn: ({ id, approved }: { id: string; approved: boolean }) =>
      adminManagementApi.approveVendor(id, { is_approved: approved }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pending-vendors"] });
      qc.invalidateQueries({ queryKey: ["admin-all-vendors"] });
    },
  });

  const toggleVendorM = useMutation({
    mutationFn: (id: string) => adminManagementApi.toggleVendorActive(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-all-vendors"] }),
  });

  const pendingCount = pendingQ.data?.length ?? 0;

  // ---- Listing table ----
  const ListingTable = ({ items, type }: { items: any[]; type: string }) => {
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const filtered = items.filter(
      (it) =>
        !search ||
        it.name?.toLowerCase().includes(search.toLowerCase()) ||
        it.city?.toLowerCase().includes(search.toLowerCase())
    );
    if (!filtered.length)
      return <p className="text-center py-10 text-sm text-gray-400">No listings found.</p>;

    const isTour = type === "tour_operator";
    const isHotel = type === "hotel";
    const hasExpandable = isTour || isHotel;
    const colSpanTotal = hasExpandable ? 7 : 6;

    return (
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 text-xs text-gray-400 uppercase tracking-wide">
              {hasExpandable && <th className="w-8 p-4 pl-6" />}
              <th className={`text-left p-4 ${!hasExpandable ? "pl-6" : ""}`}>Name / Vendor</th>
              <th className="text-left p-4">City</th>
              {isTour && <th className="text-left p-4">Packages</th>}
              {isHotel && <th className="text-left p-4">Rooms</th>}
              <th className="text-left p-4">Status</th>
              <th className="text-left p-4">Rating</th>
              <th className="text-right p-4 pr-6">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((item: any) => {
              const isExpanded = expandedId === item.id;
              const packages: any[] = item.packages ?? [];
              const rooms: any[] = item.rooms ?? [];
              const subItems = isTour ? packages : rooms;
              return (
                <React.Fragment key={item.id}>
                  <tr className={`border-b border-gray-50 hover:bg-gray-50/50 ${isExpanded ? "bg-gray-50/70" : ""}`}>
                    {hasExpandable && (
                      <td className="p-4 pl-6">
                        <button
                          onClick={() => setExpandedId(isExpanded ? null : item.id)}
                          className="w-6 h-6 rounded-md bg-gray-100 hover:bg-[#0A7E8C]/10 flex items-center justify-center transition-colors"
                          title={isExpanded ? "Collapse" : isTour ? "View packages" : "View rooms"}
                        >
                          <ChevronDown size={13} className={`text-gray-500 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                        </button>
                      </td>
                    )}
                    <td className="p-4">
                      <p className="font-semibold text-gray-900 truncate max-w-[200px]">{item.name}</p>
                      <p className="text-xs text-gray-400 truncate max-w-[200px]">{item.vendor_name || "—"}</p>
                    </td>
                    <td className="p-4 text-gray-600 text-sm">{item.city || "—"}</td>
                    {isTour && (
                      <td className="p-4">
                        <button onClick={() => setExpandedId(isExpanded ? null : item.id)} className="text-[#0A7E8C] font-semibold text-sm hover:underline">
                          {packages.length} package{packages.length !== 1 ? "s" : ""}
                        </button>
                      </td>
                    )}
                    {isHotel && (
                      <td className="p-4">
                        <button onClick={() => setExpandedId(isExpanded ? null : item.id)} className="text-[#0A7E8C] font-semibold text-sm hover:underline">
                          {rooms.length} room type{rooms.length !== 1 ? "s" : ""}
                        </button>
                      </td>
                    )}
                    <td className="p-4">
                      <Badge variant={STATUS_VARIANT[item.status] ?? "default"}>{item.status}</Badge>
                    </td>
                    <td className="p-4 text-gray-600 text-sm">
                      {item.average_rating ? `★ ${Number(item.average_rating).toFixed(1)}` : "—"}
                    </td>
                    <td className="p-4 pr-6">
                      <div className="flex items-center justify-end gap-1.5 flex-wrap">
                        {item.status === "pending" && (
                          <>
                            <Button size="sm" onClick={() => approveListingM.mutate({ type, id: item.id, action: "approve" })} isLoading={approveListingM.isPending}>
                              <CheckCircle size={12} className="mr-1" /> Approve
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => approveListingM.mutate({ type, id: item.id, action: "reject" })} isLoading={approveListingM.isPending}>
                              <XCircle size={12} className="mr-1 text-red-500" /> Reject
                            </Button>
                          </>
                        )}
                        {item.status === "active" && (
                          <Button size="sm" variant="outline" onClick={() => approveListingM.mutate({ type, id: item.id, action: "reject" })}>
                            <EyeOff size={12} className="mr-1" /> Suspend
                          </Button>
                        )}
                        {item.status === "suspended" && (
                          <Button size="sm" variant="outline" onClick={() => approveListingM.mutate({ type, id: item.id, action: "approve" })}>
                            <Eye size={12} className="mr-1" /> Reinstate
                          </Button>
                        )}
                        <Button size="sm" variant="outline" onClick={() => setEditListing({ type, data: item })}>
                          <Pencil size={12} />
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => setDeleteConfirm({ type, id: item.id, name: item.name })}>
                          <Trash2 size={12} className="text-red-500" />
                        </Button>
                      </div>
                    </td>
                  </tr>

                  {/* ---- Expanded rooms panel (Hotels) ---- */}
                  {isHotel && isExpanded && (
                    <tr>
                      <td colSpan={colSpanTotal} className="bg-gray-50 border-b border-gray-100 px-6 py-4">
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                          Rooms — {item.name}
                          <span className="ml-2 normal-case font-normal text-gray-400">
                            ({rooms.reduce((acc: number, r: any) => acc + (r.total_units ?? 0), 0)} total units across {rooms.length} type{rooms.length !== 1 ? "s" : ""})
                          </span>
                        </p>
                        {rooms.length === 0 ? (
                          <p className="text-sm text-gray-400">No rooms added yet.</p>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {rooms.map((room: any) => (
                              <div key={room.id} className="bg-white rounded-xl border border-gray-100 p-4 space-y-1.5">
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <p className="font-semibold text-gray-900 text-sm leading-tight">{room.name}</p>
                                    <p className="text-xs text-gray-400 capitalize">{room.room_type}</p>
                                  </div>
                                  <Badge variant={room.is_active ? "success" : "default"}>
                                    {room.is_active ? "Active" : "Inactive"}
                                  </Badge>
                                </div>
                                {room.description && (
                                  <p className="text-xs text-gray-500 line-clamp-2">{room.description}</p>
                                )}
                                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500 pt-1">
                                  <span className="flex items-center gap-1">
                                    <BedDouble size={11} /> {room.total_units} unit{room.total_units !== 1 ? "s" : ""}
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Users size={11} /> Sleeps {room.capacity}
                                  </span>
                                </div>
                                <p className="text-sm font-bold text-[#0A7E8C]">
                                  ${Number(room.price_per_night).toLocaleString()} <span className="text-xs font-normal text-gray-400">/ night</span>
                                </p>
                                {(room.amenities ?? []).length > 0 && (
                                  <p className="text-xs text-gray-400 truncate">
                                    {(room.amenities as string[]).slice(0, 4).join(" · ")}
                                    {room.amenities.length > 4 && ` +${room.amenities.length - 4} more`}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                    </tr>
                  )}

                  {/* ---- Expanded packages panel (Tours) ---- */}
                  {isTour && isExpanded && (
                    <tr>
                      <td colSpan={colSpanTotal} className="bg-gray-50 border-b border-gray-100 px-6 py-4">
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                          Tour Packages — {item.name}
                        </p>
                        {packages.length === 0 ? (
                          <p className="text-sm text-gray-400">No packages added yet.</p>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {packages.map((pkg: any) => (
                              <div key={pkg.id} className="bg-white rounded-xl border border-gray-100 p-4 space-y-1.5">
                                <div className="flex items-start justify-between gap-2">
                                  <p className="font-semibold text-gray-900 text-sm leading-tight">{pkg.name}</p>
                                  <Badge variant={pkg.is_active ? "success" : "default"}>
                                    {pkg.is_active ? "Active" : "Inactive"}
                                  </Badge>
                                </div>
                                <p className="text-xs text-gray-500 line-clamp-2">{pkg.description}</p>
                                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500 pt-1">
                                  <span className="flex items-center gap-1"><Clock size={11} /> {pkg.duration_days}d</span>
                                  <span className="flex items-center gap-1"><Users size={11} /> {pkg.min_group_size}–{pkg.max_group_size} pax</span>
                                  <span className="flex items-center gap-1"><MapPin size={11} /> {pkg.difficulty}</span>
                                </div>
                                <p className="text-sm font-bold text-[#0A7E8C]">
                                  ${Number(pkg.price_per_person).toLocaleString()} <span className="text-xs font-normal text-gray-400">/ person</span>
                                </p>
                                {(pkg.destinations ?? []).length > 0 && (
                                  <p className="text-xs text-gray-500 flex items-center gap-1"><MapPin size={10} /> {(pkg.destinations as string[]).join(", ")}</p>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  const currentListingSection = LISTING_SECTIONS.find((s) => s.key === section);
  const currentQuery =
    section === "hotels" ? hotelsQ :
    section === "tours" ? toursQ :
    section === "restaurants" ? restaurantsQ : null;
  const currentPage =
    section === "hotels" ? hotelsPage :
    section === "tours" ? toursPage :
    section === "restaurants" ? restaurantsPage : 1;
  const setCurrentPage =
    section === "hotels" ? setHotelsPage :
    section === "tours" ? setToursPage :
    section === "restaurants" ? setRestaurantsPage : (() => {});

  // Section title for page header
  const SECTION_TITLE: Record<string, string> = {
    overview: "Overview",
    hotels: "Hotels",
    tours: "Tours",
    restaurants: "Restaurants",
    vendors: "Vendors",
    bookings: "Bookings",
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header — simple, no tab bar */}
      <div className="bg-white border-b border-gray-100 shadow-sm -mx-4 -mt-4 lg:-mx-6 lg:-mt-6 mb-6 px-4 lg:px-6 py-5">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
            <Shield className="text-purple-600" size={20} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">{SECTION_TITLE[section] ?? "Admin Panel"}</h1>
            <p className="text-xs text-gray-400 mt-0.5">Tanzania Tourism · {user?.full_name || user?.email}</p>
          </div>
        </div>
      </div>

      {/* ===== OVERVIEW ===== */}
      {section === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <StatCard label="Pending Vendors" value={pendingCount} icon={AlertTriangle} color="text-amber-600" bg="bg-amber-50" />
            <StatCard label="Platform Status" value="Live" icon={CheckCircle} color="text-emerald-600" bg="bg-emerald-50" />
            <StatCard label="Manage" value="6 tools" icon={Shield} color="text-purple-600" bg="bg-purple-50" />
          </div>

          <div className="bg-white rounded-2xl shadow-sm">
            <div className="p-5 border-b border-gray-50 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                <AlertTriangle size={16} className="text-amber-500" /> Pending Vendor Approvals
              </h2>
              <button onClick={() => router.push("/admin?section=vendors")} className="text-xs text-[#0A7E8C] font-medium hover:underline">
                View all vendors →
              </button>
            </div>
            {pendingQ.isLoading ? <div className="flex justify-center py-8"><Spinner /></div> :
              pendingCount === 0 ? <p className="text-center py-8 text-sm text-gray-400">All vendors reviewed.</p> : (
                <div className="divide-y divide-gray-50">
                  {pendingQ.data?.map((v: any) => (
                    <div key={v.id} className="flex items-center justify-between p-5 hover:bg-gray-50/50">
                      <div>
                        <p className="font-semibold text-sm text-gray-900">{v.vendor_profile?.business_name || v.email}</p>
                        <p className="text-xs text-gray-400 capitalize mt-0.5">
                          {v.role?.replace("_", " ")} · Joined {(v.date_joined ?? v.created_at)?.split("T")[0]}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => approveVendorM.mutate({ id: v.id, approved: false })} isLoading={approveVendorM.isPending}>
                          <XCircle size={13} className="mr-1 text-red-500" /> Reject
                        </Button>
                        <Button size="sm" onClick={() => approveVendorM.mutate({ id: v.id, approved: true })} isLoading={approveVendorM.isPending}>
                          <CheckCircle size={13} className="mr-1" /> Approve
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
          </div>
        </div>
      )}

      {/* ===== LISTING SECTIONS ===== */}
      {currentListingSection && (
        <div className="bg-white rounded-2xl shadow-sm">
          <div className="p-5 border-b border-gray-50 flex items-center justify-between gap-3 flex-wrap">
            <h2 className="text-sm font-semibold text-gray-900">
              All {currentListingSection.label} ({currentQuery?.data?.count ?? 0})
            </h2>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name / city…"
                  className="pl-8 pr-4 py-2 text-sm border border-gray-200 rounded-xl w-48 focus:outline-none focus:ring-2 focus:ring-[#0A7E8C]/30"
                />
              </div>
              <Button size="sm" onClick={() => setAddListing(currentListingSection.type)}>
                <Plus size={14} className="mr-1" /> Add
              </Button>
            </div>
          </div>
          {currentQuery?.isLoading ? (
            <div className="flex justify-center py-12"><Spinner /></div>
          ) : currentQuery?.isError ? (
            <p className="text-center py-12 text-sm text-red-400">Failed to load data.</p>
          ) : (
            <>
              <ListingTable items={currentQuery?.data?.results ?? []} type={currentListingSection.type} />
              <div className="p-4 border-t border-gray-50">
                <Pagination
                  page={currentPage}
                  totalPages={currentQuery?.data?.total_pages ?? 1}
                  onPageChange={setCurrentPage}
                />
              </div>
            </>
          )}
        </div>
      )}

      {/* ===== VENDORS ===== */}
      {section === "vendors" && (
        <div className="bg-white rounded-2xl shadow-sm">
          <div className="p-5 border-b border-gray-50 flex items-center justify-between gap-3 flex-wrap">
            <h2 className="text-sm font-semibold text-gray-900">
              All Vendors ({allVendorsQ.data?.count ?? 0})
            </h2>
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name / email…"
                className="pl-8 pr-4 py-2 text-sm border border-gray-200 rounded-xl w-56 focus:outline-none focus:ring-2 focus:ring-[#0A7E8C]/30"
              />
            </div>
          </div>
          {allVendorsQ.isLoading ? (
            <div className="flex justify-center py-12"><Spinner /></div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 text-xs text-gray-400 uppercase tracking-wide">
                      <th className="text-left p-4 pl-6">Business / Email</th>
                      <th className="text-left p-4">Role</th>
                      <th className="text-left p-4">Verified</th>
                      <th className="text-left p-4">Account</th>
                      <th className="text-right p-4 pr-6">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {(allVendorsQ.data?.results ?? allVendorsQ.data ?? [])
                      .filter((v: any) =>
                        !search ||
                        v.vendor_profile?.business_name?.toLowerCase().includes(search.toLowerCase()) ||
                        v.email?.toLowerCase().includes(search.toLowerCase())
                      )
                      .map((v: any) => (
                        <tr key={v.id} className="hover:bg-gray-50/50">
                          <td className="p-4 pl-6">
                            <p className="font-semibold text-gray-900">{v.vendor_profile?.business_name || "—"}</p>
                            <p className="text-xs text-gray-400">{v.email}</p>
                          </td>
                          <td className="p-4 capitalize text-gray-600 text-sm">{v.role?.replace("_", " ")}</td>
                          <td className="p-4">
                            <Badge variant={v.vendor_profile?.is_verified ? "success" : "warning"}>
                              {v.vendor_profile?.is_verified ? "Verified" : "Pending"}
                            </Badge>
                          </td>
                          <td className="p-4">
                            <Badge variant={v.is_active ? "success" : "danger"}>
                              {v.is_active ? "Active" : "Suspended"}
                            </Badge>
                          </td>
                          <td className="p-4 pr-6">
                            <div className="flex items-center justify-end gap-1.5 flex-wrap">
                              {!v.vendor_profile?.is_verified && (
                                <>
                                  <Button size="sm" onClick={() => approveVendorM.mutate({ id: v.id, approved: true })} isLoading={approveVendorM.isPending}>
                                    <CheckCircle size={12} className="mr-1" /> Verify
                                  </Button>
                                  <Button size="sm" variant="outline" onClick={() => approveVendorM.mutate({ id: v.id, approved: false })} isLoading={approveVendorM.isPending}>
                                    <XCircle size={12} className="mr-1 text-red-500" /> Reject
                                  </Button>
                                </>
                              )}
                              <Button size="sm" variant="outline" onClick={() => toggleVendorM.mutate(v.id)} isLoading={toggleVendorM.isPending}>
                                {v.is_active
                                  ? <><EyeOff size={12} className="mr-1" /> Suspend</>
                                  : <><Eye size={12} className="mr-1" /> Activate</>}
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
                {!(allVendorsQ.data?.results ?? allVendorsQ.data ?? []).length && (
                  <p className="text-center py-10 text-sm text-gray-400">No vendors found.</p>
                )}
              </div>
              <div className="p-4 border-t border-gray-50">
                <Pagination
                  page={vendorsPage}
                  totalPages={allVendorsQ.data?.total_pages ?? 1}
                  onPageChange={setVendorsPage}
                />
              </div>
            </>
          )}
        </div>
      )}

      {/* ===== BOOKINGS ===== */}
      {section === "bookings" && (
        <div className="bg-white rounded-2xl shadow-sm">
          <div className="p-5 border-b border-gray-50 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <Clock size={16} className="text-[#0A7E8C]" /> All Bookings ({bookingsQ.data?.count ?? 0})
            </h2>
          </div>
          {bookingsQ.isLoading ? <div className="flex justify-center py-12"><Spinner /></div> : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 text-xs text-gray-400 uppercase tracking-wide">
                      <th className="text-left p-4 pl-6">Ref</th>
                      <th className="text-left p-4">Type</th>
                      <th className="text-left p-4">User</th>
                      <th className="text-left p-4">Status</th>
                      <th className="text-left p-4">Payment</th>
                      <th className="text-right p-4 pr-6">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {(bookingsQ.data?.results ?? []).map((b: any) => (
                      <tr key={b.id} className="hover:bg-gray-50/50">
                        <td className="p-4 pl-6 font-mono text-xs text-gray-700">{b.booking_ref}</td>
                        <td className="p-4 capitalize text-gray-600 text-sm">{b.booking_type}</td>
                        <td className="p-4 text-gray-600 text-sm">{b.user?.email || "—"}</td>
                        <td className="p-4"><Badge variant={b.status === "confirmed" ? "success" : b.status === "cancelled" ? "danger" : "warning"}>{b.status}</Badge></td>
                        <td className="p-4"><Badge variant={b.payment_status === "paid" ? "success" : "warning"}>{b.payment_status}</Badge></td>
                        <td className="p-4 pr-6 text-right font-bold text-[#0A7E8C]">${b.total_price}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!(bookingsQ.data?.results ?? []).length && (
                  <p className="text-center py-10 text-sm text-gray-400">No bookings found.</p>
                )}
              </div>
              <div className="p-4 border-t border-gray-50">
                <Pagination
                  page={bookingsPage}
                  totalPages={bookingsQ.data?.total_pages ?? 1}
                  onPageChange={setBookingsPage}
                />
              </div>
            </>
          )}
        </div>
      )}

      {addListing && (
        <AddModal
          type={addListing}
          onClose={() => setAddListing(null)}
          onSave={(d) => createListingM.mutate({ type: addListing, data: d })}
          isSaving={createListingM.isPending}
        />
      )}

      {/* ===== EDIT MODAL ===== */}
      {editListing && (
        <EditModal
          data={editListing.data}
          type={editListing.type}
          onClose={() => setEditListing(null)}
          onSave={(d) => updateListingM.mutate({ type: editListing.type, id: editListing.data.id, data: d })}
          isSaving={updateListingM.isPending}
        />
      )}

      {/* ===== DELETE CONFIRM ===== */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
                <Trash2 size={18} className="text-red-600" />
              </div>
              <div>
                <p className="font-semibold text-gray-900">Delete Listing</p>
                <p className="text-xs text-gray-500">This cannot be undone.</p>
              </div>
            </div>
            <p className="text-sm text-gray-700 mb-6">
              Permanently delete <strong>{deleteConfirm.name}</strong>?
            </p>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
              <Button
                className="flex-1 !bg-red-600 hover:!bg-red-700"
                isLoading={deleteListingM.isPending}
                onClick={() => deleteListingM.mutate({ type: deleteConfirm.type, id: deleteConfirm.id })}
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ---- Shared form field with forwardRef so react-hook-form can track it ----
const Field = React.forwardRef<
  HTMLInputElement,
  { label: string } & React.InputHTMLAttributes<HTMLInputElement>
>(({ label, ...props }, ref) => (
  <div>
    <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
    <input
      ref={ref}
      {...props}
      className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A7E8C]/30"
    />
  </div>
));
Field.displayName = "Field";

// ---- Edit Modal ----
function EditModal({ type, data, onClose, onSave, isSaving }: {
  type: string; data: any; onClose: () => void;
  onSave: (d: object) => void; isSaving: boolean;
}) {
  const { register, handleSubmit } = useForm({ defaultValues: data });
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 overflow-y-auto py-8">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900 capitalize">Edit {type.replace("_", " ")}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit(onSave)} className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
          <Field label="Name" {...register("name")} />
          <div className="grid grid-cols-2 gap-3">
            <Field label="City" {...register("city")} />
            <Field label="Location / Address" {...register("location")} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Phone" {...register("phone")} />
            <Field label="Email" type="email" {...register("email")} />
          </div>
          <Field label="Website" {...register("website")} />
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
            <textarea
              {...register("description")}
              rows={3}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A7E8C]/30 resize-none"
            />
          </div>
          {type === "hotel" && (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Star Rating (1–5)" type="number" min={1} max={5} {...register("star_rating")} />
              <Field label="Check-in Time" type="time" {...register("check_in_time")} />
            </div>
          )}
          {type === "tour_operator" && (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Years in Operation" type="number" min={0} {...register("years_in_operation")} />
              <Field label="License Number" {...register("license_number")} />
            </div>
          )}
          {type === "restaurant" && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Price Range</label>
                <select {...register("price_range")} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A7E8C]/30">
                  <option value="$">$ Budget</option>
                  <option value="$$">$$ Mid-range</option>
                  <option value="$$$">$$$ Upscale</option>
                  <option value="$$$$">$$$$ Fine Dining</option>
                </select>
              </div>
              <Field label="Seating Capacity" type="number" min={0} {...register("seating_capacity")} />
            </div>
          )}
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="flex-1" isLoading={isSaving}>Save Changes</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ---- Add Modal ----
function AddModal({ type, onClose, onSave, isSaving }: {
  type: string; onClose: () => void;
  onSave: (d: object) => void; isSaving: boolean;
}) {
  const { register, handleSubmit } = useForm();
  const typeLabel = type === "hotel" ? "Hotel" : type === "tour_operator" ? "Tour Operator" : "Restaurant";
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 overflow-y-auto py-8">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">Add New {typeLabel}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit(onSave)} className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
          <Field label="Name *" {...register("name", { required: true })} />
          <div className="grid grid-cols-2 gap-3">
            <Field label="City *" {...register("city", { required: true })} />
            <Field label="Location / Address *" {...register("location", { required: true })} />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Description *</label>
            <textarea
              {...register("description", { required: true })}
              rows={3}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A7E8C]/30 resize-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Phone" {...register("phone")} />
            <Field label="Email" type="email" {...register("email")} />
          </div>
          <Field label="Website" {...register("website")} />
          {type === "hotel" && (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Star Rating (1–5)" type="number" min={1} max={5} defaultValue={3} {...register("star_rating")} />
              <Field label="Check-in Time" type="time" defaultValue="14:00" {...register("check_in_time")} />
            </div>
          )}
          {type === "tour_operator" && (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Years in Operation" type="number" min={0} defaultValue={1} {...register("years_in_operation")} />
              <Field label="License Number" {...register("license_number")} />
            </div>
          )}
          {type === "restaurant" && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Price Range</label>
                <select {...register("price_range")} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A7E8C]/30">
                  <option value="$">$ Budget</option>
                  <option value="$$">$$ Mid-range</option>
                  <option value="$$$">$$$ Upscale</option>
                  <option value="$$$$">$$$$ Fine Dining</option>
                </select>
              </div>
              <Field label="Seating Capacity" type="number" min={0} defaultValue={0} {...register("seating_capacity")} />
            </div>
          )}
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="flex-1" isLoading={isSaving}>Create Listing</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color, bg }: {
  label: string; value: string | number; icon: any; color: string; bg: string;
}) {
  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm flex items-center gap-3">
      <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center shrink-0`}>
        <Icon size={18} className={color} />
      </div>
      <div>
        <p className="text-[11px] text-gray-400 font-medium uppercase tracking-wide">{label}</p>
        <p className="text-xl font-bold text-gray-900">{value}</p>
      </div>
    </div>
  );
}
