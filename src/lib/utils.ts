import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, parseISO } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
}

export function formatDate(dateStr: string, fmt = "MMM dd, yyyy"): string {
  try {
    return format(parseISO(dateStr), fmt);
  } catch {
    return dateStr;
  }
}

export function formatDateRange(checkIn: string, checkOut: string): string {
  return `${formatDate(checkIn)} — ${formatDate(checkOut)}`;
}

export function getStarArray(rating: number): number[] {
  return Array.from({ length: 5 }, (_, i) => i + 1);
}

export function truncate(str: string, length = 120): string {
  return str.length > length ? str.slice(0, length) + "..." : str;
}

export function getStatusColor(status: string): string {
  const map: Record<string, string> = {
    active: "text-green-600 bg-green-50",
    pending: "text-yellow-600 bg-yellow-50",
    confirmed: "text-green-600 bg-green-50",
    cancelled: "text-red-600 bg-red-50",
    completed: "text-blue-600 bg-blue-50",
    draft: "text-gray-600 bg-gray-50",
    suspended: "text-red-600 bg-red-50",
  };
  return map[status] ?? "text-gray-600 bg-gray-50";
}

export function getPaymentStatusColor(status: string): string {
  const map: Record<string, string> = {
    paid: "text-green-600 bg-green-50",
    unpaid: "text-yellow-600 bg-yellow-50",
    failed: "text-red-600 bg-red-50",
    refunded: "text-blue-600 bg-blue-50",
  };
  return map[status] ?? "text-gray-600 bg-gray-50";
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  try {
    const diff = new Date(checkOut).getTime() - new Date(checkIn).getTime();
    return Math.max(0, Math.round(diff / (1000 * 60 * 60 * 24)));
  } catch {
    return 0;
  }
}

export function getRoleLabel(role: string): string {
  const map: Record<string, string> = {
    tourist: "Tourist",
    hotel: "Hotel",
    tour_operator: "Tour Operator",
    restaurant: "Restaurant",
    admin: "Admin",
    government: "Government",
  };
  return map[role] ?? role;
}
