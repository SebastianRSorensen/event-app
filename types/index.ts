import type { Event, Item, ItemClaim, Rsvp, RsvpStatus } from "@prisma/client";

// Re-export Prisma types for convenience
export type { Event, Item, ItemClaim, Rsvp, RsvpStatus };

// Event with related data
export type EventWithItems = Event & {
  items: ItemWithClaims[];
};

export type EventWithRsvps = Event & {
  rsvps: Rsvp[];
};

export type EventWithAll = Event & {
  items: ItemWithClaims[];
  rsvps: Rsvp[];
};

// Item with claims
export type ItemWithClaims = Item & {
  claims: ItemClaim[];
};

// Computed types for UI
export interface ItemWithProgress extends ItemWithClaims {
  totalClaimed: number;
  remaining: number;
  isComplete: boolean;
  isPartial: boolean;
}

// API response types
export interface ApiError {
  error: string;
  details?: unknown;
}

export interface ApiSuccess<T> {
  data: T;
}

// Guest summary for UI
export interface GuestSummary {
  confirmed: number;
  declined: number;
  maybe: number;
  totalGuests: number;
}
