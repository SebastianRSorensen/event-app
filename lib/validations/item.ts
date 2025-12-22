import { z } from "zod";

export const createItemSchema = z.object({
  name: z.string().min(1, "Item name is required").max(100, "Item name is too long"),
  category: z.string().max(50, "Category is too long").optional(),
  quantityNeeded: z.number().int().min(1, "Quantity must be at least 1").default(1),
});

export type CreateItemInput = z.infer<typeof createItemSchema>;
