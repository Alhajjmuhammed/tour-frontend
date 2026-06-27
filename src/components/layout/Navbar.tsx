"use client";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Bell, Search, Menu, X, ChevronDown, LogOut, User, LayoutDashboard, BarChart3, Bot } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store";
import { logout } from "@/store/authSlice";
import { authApi, notificationsApi } from "@/lib/api";
import { Button } from "@/components/ui/Button";

export function Navbar() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { user, isAuthenticated, refreshToken } = useAppSelector((s) => s.auth);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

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

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="w-9 h-9 bg-[#0A7E8C] rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">T</span>
            </div>
            <span className="font-bold text-lg text-gray-900 hidden sm:block">TanzaniaTourism</span>
          </Link>

          {/* Nav links (desktop) */}
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/" className="text-sm font-medium text-gray-600 hover:text-[#0A7E8C] transition-colors">Home</Link>
            <Link href="/search?type=hotel" className="text-sm font-medium text-gray-600 hover:text-[#0A7E8C] transition-colors">Hotels</Link>
            <Link href="/search?type=tour" className="text-sm font-medium text-gray-600 hover:text-[#0A7E8C] transition-colors">Tours</Link>
            <Link href="/search?type=restaurant" className="text-sm font-medium text-gray-600 hover:text-[#0A7E8C] transition-colors">Restaurants</Link>
            <Link href="/ai-planner" className="text-sm font-medium text-[#0A7E8C] hover:text-[#086d7a] transition-colors font-semibold flex items-center gap-1"><Bot size={14} /> AI Planner</Link>
            <Link href="/offers" className="text-sm font-medium text-gray-600 hover:text-[#0A7E8C] transition-colors">Offers</Link>
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <button className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 relative">
                  <Bell size={20} />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-red-500 rounded-full text-white text-[10px] font-bold flex items-center justify-center px-1">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </button>
                <div className="relative">
                  <button
                    onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-gray-100 transition-colors"
                  >
                    <div className="w-8 h-8 bg-[#0A7E8C] rounded-full flex items-center justify-center text-white text-sm font-semibold">
                      {user?.first_name?.[0]?.toUpperCase() ?? user?.email?.[0]?.toUpperCase() ?? "U"}
                    </div>
                    <span className="text-sm font-medium text-gray-700 hidden sm:block">{user?.first_name || user?.email || "Account"}</span>
                    <ChevronDown size={14} className="text-gray-500" />
                  </button>
                  {profileOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50">
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="font-semibold text-sm text-gray-900">{user?.full_name || user?.email}</p>
                        <p className="text-xs text-gray-500 capitalize">{user?.role?.replace("_", " ")}</p>
                      </div>
                      <Link href="/profile" className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50" onClick={() => setProfileOpen(false)}>
                        <User size={16} /> My Profile
                      </Link>
                      {["hotel", "tour_operator", "restaurant"].includes(user?.role ?? "") && (
                        <Link href="/dashboard" className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50" onClick={() => setProfileOpen(false)}>
                          <LayoutDashboard size={16} /> Dashboard
                        </Link>
                      )}
                      {user?.role === "tourist" && (
                        <Link href="/bookings" className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50" onClick={() => setProfileOpen(false)}>
                          <LayoutDashboard size={16} /> My Bookings
                        </Link>
                      )}
                      {user?.role === "admin" && (
                        <Link href="/admin" className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50" onClick={() => setProfileOpen(false)}>
                          <LayoutDashboard size={16} /> Admin Panel
                        </Link>
                      )}
                      {user?.role === "government" && (
                        <Link href="/government" className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50" onClick={() => setProfileOpen(false)}>
                          <BarChart3 size={16} /> Analytics Portal
                        </Link>
                      )}
                      <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 w-full text-left">
                        <LogOut size={16} /> Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/auth/login">
                  <Button variant="ghost" size="sm">Sign In</Button>
                </Link>
                <Link href="/auth/register">
                  <Button size="sm">Sign Up</Button>
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button className="md:hidden p-2 rounded-lg hover:bg-gray-100" onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {menuOpen && (
          <div className="md:hidden py-4 border-t border-gray-100 flex flex-col gap-3">
            <Link href="/" className="text-sm font-medium text-gray-700 py-2">Home</Link>
            <Link href="/search?type=hotel" className="text-sm font-medium text-gray-700 py-2">Hotels</Link>
            <Link href="/search?type=tour" className="text-sm font-medium text-gray-700 py-2">Tours</Link>
            <Link href="/search?type=restaurant" className="text-sm font-medium text-gray-700 py-2">Restaurants</Link>
            <Link href="/ai-planner" className="text-sm font-medium text-[#0A7E8C] py-2 flex items-center gap-1"><Bot size={14} /> AI Planner</Link>
            <Link href="/offers" className="text-sm font-medium text-gray-700 py-2">Offers</Link>
          </div>
        )}
      </div>
    </header>
  );
}
