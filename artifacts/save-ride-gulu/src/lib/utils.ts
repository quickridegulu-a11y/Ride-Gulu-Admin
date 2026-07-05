import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { formatDistanceToNow, format } from "date-fns"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatUGX(amount: number | null | undefined): string {
  if (amount == null) return "UGX 0"
  return new Intl.NumberFormat("en-UG", {
    style: "currency",
    currency: "UGX",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount).replace("USh", "UGX")
}

export function formatDateTime(dateStr: string | null | undefined): string {
  if (!dateStr) return "N/A"
  return format(new Date(dateStr), "MMM d, yyyy HH:mm")
}

export function formatRelativeTime(dateStr: string | null | undefined): string {
  if (!dateStr) return "N/A"
  return formatDistanceToNow(new Date(dateStr), { addSuffix: true })
}
