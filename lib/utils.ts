import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Generate consistent colors from a name for avatars
 */
export function getAvatarColor(name: string): string {
  const colors = [
    "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300",
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
    "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
    "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300",
    "bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300",
    "bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-900/30 dark:text-fuchsia-300",
  ];
  const index = name.charCodeAt(0) % colors.length;
  return colors[index];
}

/**
 * Get initials from a name (max 2 characters)
 */
export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Format a date for display
 */
export function formatEventDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Format time for display
 */
export function formatEventTime(date: Date | string): string {
  return new Date(date).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

/**
 * Calculate days until an event
 */
export function getDaysUntil(date: Date | string): number {
  const now = new Date();
  const eventDate = new Date(date);
  return Math.ceil((eventDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

/**
 * RSVP status badge variants using semantic CSS variables
 */
export const rsvpBadgeVariants = {
  YES: "bg-[hsl(var(--status-confirmed-muted))] text-[hsl(var(--status-confirmed-muted-foreground))] border-[hsl(var(--status-confirmed))]",
  NO: "bg-[hsl(var(--status-declined-muted))] text-[hsl(var(--status-declined-muted-foreground))] border-[hsl(var(--status-declined))]",
  MAYBE: "bg-[hsl(var(--status-tentative-muted))] text-[hsl(var(--status-tentative-muted-foreground))] border-[hsl(var(--status-tentative))]",
} as const;

/**
 * Get readable RSVP status label
 */
export function getRsvpLabel(status: "YES" | "NO" | "MAYBE"): string {
  const labels = {
    YES: "Confirmed",
    NO: "Declined",
    MAYBE: "Maybe",
  };
  return labels[status];
}
