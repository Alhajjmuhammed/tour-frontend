"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  LayoutDashboard, Hotel, MapPin, UtensilsCrossed, Tag, Bell,
  LogOut, User, ChevronLeft, ChevronRight, Shield, Users,
  BarChart3, Menu, X, CalendarDays, AlertTriangle,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store";
import { logout } from "@/store/authSlice";
import { authApi, notificationsApi } from "@/lib/api";

const VENDOR_NAV = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/dashboard/listings", icon: Hotel, label: "My Listings" },
  { href: "/dashboard/offers", icon: Tag, label: "Offers & Promos" },
  { href: "/profile", icon: User, label: "My Profile" },
];

const ADMIN_NAV = [
  { href: "/admin", icon: BarChart3, label: "Overview", section: "" },
  { href: "/admin?section=hotels", icon: Hotel, label: "Hotels", section: "hotels" },
  { href: "/admin?section=tours", icon: MapPin, label: "Tours", section: "tours" },
  { href: "/admin?section=restaurants", icon: UtensilsCrossed, label: "Restaurants", section: "restaurants" },
  { href: "/admin?section=vendors", icon: Users, label: "Vendors", section: "vendors" },
  { href: "/admin?section=bookings", icon: CalendarDays, label: "Bookings", section: "bookings" },
  { href: "/profile", icon: User, label: "My Profile", section: null },
];

const ROLE_ICON: Record<string, any> = {
  hotel: Hotel,
  tour_operator: MapPin,
  restaurant: UtensilsCrossed,
  admin: Shield,
};

const ROLE_LABEL: Record<string, string> = {
  hotel: "Hotel Vendor",
  tour_operator: "Tour Operator",
  restaurant: "Restaurant Vendor",
  admin: "Administrator",
};

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user, isAuthenticated, refreshToken } = useAppSelector((s) => s.auth);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { data: unreadData } = useQuery({
    queryKey: ["unread-count"],
    queryFn: () => notificationsApi.getUnreadCount().then((r) => r.data?.data?.unread_count ?? 0),
    enabled: isAuthenticated,
    refetchInterval: 30000,
  });
  const unreadCount: number = unreadData ?? 0;

  const handleLogout = async () => {
    if (refreshToken) {
      try { await authApi.logout(refreshToken); } catch {}
    }
    dispatch(logout());
    router.push("/");
  };

  const searchParams = useSearchParams();
  const currentSection = searchParams.get("section") ?? "";

  const isAdmin = user?.role === "admin";
  const navItems: Array<{ href: string; icon: any; label: string; section?: string | null }> = isAdmin ? ADMIN_NAV : VENDOR_NAV;
  const RoleIcon = ROLE_ICON[user?.role ?? "hotel"] ?? Hotel;
  const roleLabel = ROLE_LABEL[user?.role ?? "hotel"] ?? "Vendor";

  // For admin nav items that use ?section= params, match by section value
  // For vendor nav items, match by pathname
  const isActive = (href: string, section?: string | null) => {
    if (section !== undefined && section !== null) {
      // Admin section link: active when on /admin with matching section param
      return pathname === "/admin" && currentSection === section;
    }
    // Vendor links / profile: match by pathname
    return href === "/dashboard" ? pathname === href : pathname.startsWith(href);
  };

  // For the pending vendors badge
  const { data: pendingVendorData } = useQuery({
    queryKey: ["sidebar-pending-vendors-count"],
    queryFn: () =>
      import("@/lib/api").then(({ adminManagementApi }) =>
        adminManagementApi.getAllVendors().then((r: any) =>
          (r.data?.data ?? r.data?.results ?? []).filter((v: any) => !v.vendor_profile?.is_verified).length
        )
      ),
    enabled: isAdmin && isAuthenticated,
    refetchInterval: 60000,
  });
  const pendingVendorCount: number = pendingVendorData ?? 0;

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo + collapse */}
      <div className={`flex items-center ${collapsed ? "justify-center" : "justify-between"} px-4 py-5 border-b border-gray-100`}>
        {!collapsed && (
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#0A7E8C] rounded-lg flex items-center justify-center shrink-0">
              <span className="text-white font-bold text-sm">T</span>
            </div>
            <span className="font-bold text-gray-900 text-sm leading-tight">Tanzania<br />Tourism</span>
          </Link>
        )}
        {collapsed && (
          <div className="w-8 h-8 bg-[#0A7E8C] rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">T</span>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hidden lg:flex"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* User info */}
      <div className={`px-4 py-4 border-b border-gray-100 ${collapsed ? "flex justify-center" : ""}`}>
        {collapsed ? (
          <div className="w-9 h-9 rounded-full bg-[#0A7E8C] flex items-center justify-center text-white font-semibold text-sm">
            {user?.first_name?.[0]?.toUpperCase() ?? "V"}
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#0A7E8C] flex items-center justify-center text-white font-semibold text-sm shrink-0">
              {user?.first_name?.[0]?.toUpperCase() ?? "V"}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">
                {user?.first_name} {user?.last_name}
              </p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <RoleIcon size={11} className="text-[#0A7E8C] shrink-0" />
                <p className="text-xs text-gray-500 truncate">{roleLabel}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ href, icon: Icon, label, section }) => {
          const active = isActive(href, section);
          const showPendingBadge = label === "Vendors" && pendingVendorCount > 0;
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all
                ${active
                  ? "bg-[#0A7E8C] text-white shadow-sm"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                } ${collapsed ? "justify-center" : ""}`}
              title={collapsed ? label : undefined}
            >
              <Icon size={18} className="shrink-0" />
              {!collapsed && <span className="flex-1">{label}</span>}
              {!collapsed && label === "Offers & Promos" && (
                <span className="text-xs bg-[#0A7E8C]/10 text-[#0A7E8C] px-1.5 py-0.5 rounded-full font-semibold">
                  New
                </span>
              )}
              {!collapsed && showPendingBadge && (
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none ${
                  active ? "bg-white text-[#0A7E8C]" : "bg-red-500 text-white"
                }`}>
                  {pendingVendorCount > 99 ? "99+" : pendingVendorCount}
                </span>
              )}
              {collapsed && showPendingBadge && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom: notifications + logout */}
      <div className="px-3 py-4 border-t border-gray-100 space-y-1">
        <button
          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 w-full relative ${collapsed ? "justify-center" : ""}`}
          title={collapsed ? "Notifications" : undefined}
        >
          <Bell size={18} className="shrink-0" />
          {unreadCount > 0 && (
            <span className="absolute top-2 left-7 min-w-[16px] h-4 bg-red-500 rounded-full text-white text-[9px] font-bold flex items-center justify-center px-1">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
          {!collapsed && <span>Notifications</span>}
          {!collapsed && unreadCount > 0 && (
            <span className="ml-auto bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>
        <button
          onClick={handleLogout}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 w-full ${collapsed ? "justify-center" : ""}`}
          title={collapsed ? "Sign Out" : undefined}
        >
          <LogOut size={18} className="shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile topbar */}
      <header className="lg:hidden sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm flex items-center justify-between px-4 h-14">
        <button onClick={() => setMobileOpen(true)} className="p-2 rounded-lg hover:bg-gray-100">
          <Menu size={20} className="text-gray-600" />
        </button>
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#0A7E8C] rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">T</span>
          </div>
          <span className="font-bold text-gray-900 text-sm">TanzaniaTourism</span>
        </Link>
        <div className="relative">
          <Bell size={20} className="text-gray-600" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-white text-[9px] font-bold flex items-center justify-center">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </div>
      </header>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <div className="relative w-64 bg-white h-full shadow-xl z-10">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-gray-100"
            >
              <X size={18} className="text-gray-500" />
            </button>
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside
        className={`hidden lg:flex flex-col fixed top-0 left-0 h-full bg-white border-r border-gray-100 shadow-sm z-30 transition-all duration-200
          ${collapsed ? "w-16" : "w-60"}`}
      >
        <SidebarContent />
      </aside>
    </>
  );
}
