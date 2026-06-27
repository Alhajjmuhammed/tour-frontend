"use client";
import { useEffect, useState } from "react";
import { useAppSelector } from "@/store";
import { Navbar } from "./Navbar";
import { Sidebar } from "./Sidebar";
import { Footer } from "./Footer";

const SIDEBAR_ROLES = ["hotel", "restaurant", "tour_operator", "admin"];

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  const { user, isAuthenticated } = useAppSelector((s) => s.auth);
  // Before client hydration, always render the public layout to avoid mismatch
  const useSidebar = mounted && isAuthenticated && SIDEBAR_ROLES.includes(user?.role ?? "");

  if (useSidebar) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Sidebar />
        {/* ml-60 on desktop matches the sidebar w-60; on mobile sidebar is an overlay */}
        <div className="lg:ml-60 min-h-screen flex flex-col">
          <main className="flex-1 p-4 lg:p-6">{children}</main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
