import { z } from "zod";

export const rsvpSchema = z.object({
  guestName: z.string().min(1, "Name is required").max(100, "Name is too long"),
  status: z.enum(["YES", "NO", "MAYBE"]),
  additionalGuests: z.array(
    z.string().min(1, "Name is required").max(100, "Name is too long")
  ).max(10).optional().default([]),
});

export const claimSchema = z.object({
  itemId: z.string().cuid({ message: "Invalid item ID" }),
  guestName: z.string().min(1, "Name is required").max(100, "Name is too long"),
  quantity: z.number().int().min(1, "Quantity must be at least 1"),
});

export const unclaimSchema = z.object({
  claimId: z.string().cuid({ message: "Invalid claim ID" }),
  guestName: z.string().min(1, "Name is required"),
  quantity: z.number().int().min(1, "Quantity must be at least 1").optional(),
});

export type RsvpInput = z.infer<typeof rsvpSchema>;
export type ClaimInput = z.infer<typeof claimSchema>;
export type UnclaimInput = z.infer<typeof unclaimSchema>;
