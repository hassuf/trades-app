import { demoFileUrl } from "@/lib/demo/client";

export type RateItem = {
  id: string;
  title: string;
  description: string | null;
  unit: "flat" | "hourly";
  size_tier: "small" | "medium" | "large" | null;
  price_min_cents: number;
  price_max_cents: number | null;
};

export function money(cents: number) {
  return `$${Math.round(cents / 100).toLocaleString("en-US")}`;
}

// "$120–180", "$2,000+", "$150", or "$95/hr"
export function formatPrice(item: RateItem) {
  const min = money(item.price_min_cents);
  if (item.unit === "hourly") return `${min}/hr`;
  if (!item.price_max_cents) return `${min}+`;
  if (item.price_max_cents !== item.price_min_cents) {
    return `${min}–${money(item.price_max_cents).slice(1)}`;
  }
  return min;
}

export const tierLabel: Record<string, string> = {
  small: "Small job",
  medium: "Medium job",
  large: "Large job",
};

// Web address for an uploaded photo or video.
// Demo mode: sample photos live in /public/demo; uploads are kept in the browser.
export function mediaUrl(path: string) {
  if (/^(https?:|blob:|data:|\/)/.test(path)) return path;
  return demoFileUrl(path) ?? "/demo/drywall.svg";
}

// "2026-03-01" -> "Mar 2026"
export function monthLabel(date: string | null) {
  if (!date) return null;
  const [y, m] = date.split("-").map(Number);
  return new Date(y, m - 1).toLocaleString("en-US", { month: "short", year: "numeric" });
}

// Web address for a photo or video attached to a job post.
export function jobMediaUrl(path: string) {
  return mediaUrl(path);
}

export const timingLabel: Record<string, string> = {
  this_week: "This week",
  next_2_weeks: "Next 2 weeks",
  flexible: "Flexible",
};

export const sizeHint: Record<string, string> = {
  small: "Under a few hours",
  medium: "A day or two",
  large: "Multi-day project",
};