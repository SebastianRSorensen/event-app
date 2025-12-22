"use client";

import { Package, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ItemWithClaims } from "@/types";
import { DeleteItemButton } from "./delete-item-button";
import { useTranslations } from "next-intl";

interface ItemListProps {
  items: ItemWithClaims[];
  eventId: string;
  isHost?: boolean;
}

export function ItemList({ items, eventId, isHost = false }: ItemListProps) {
  const t = useTranslations("Event.items");

  if (items.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <Package className="h-8 w-8 mx-auto mb-2 opacity-50" />
        <p>{t("empty.title")}</p>
        {isHost && (
          <p className="text-sm mt-1">{t("empty.description")}</p>
        )}
      </div>
    );
  }

  // Group items by category
  const categorized = items.reduce(
    (acc, item) => {
      const cat = item.category || t("uncategorized");
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(item);
      return acc;
    },
    {} as Record<string, ItemWithClaims[]>
  );

  return (
    <div className="space-y-6">
      {Object.entries(categorized).map(([category, categoryItems]) => (
        <div key={category}>
          <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">
            {category}
          </h4>
          <div className="space-y-2">
            {categoryItems.map((item) => {
              const totalClaimed = item.claims.reduce((sum, c) => sum + c.quantity, 0);
              const remaining = item.quantityNeeded - totalClaimed;
              const isComplete = remaining <= 0;
              const isPartial = totalClaimed > 0 && remaining > 0;

              return (
                <div
                  key={item.id}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-lg border transition-colors",
                    isComplete && "bg-[hsl(var(--claim-complete))] border-[hsl(var(--claim-complete-border))]",
                    isPartial && "bg-[hsl(var(--claim-partial))] border-[hsl(var(--claim-partial-border))]",
                    !isComplete && !isPartial && "bg-background"
                  )}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium truncate">{item.name}</span>
                      {isComplete && (
                        <Badge
                          variant="secondary"
                          className="bg-[hsl(var(--status-confirmed-muted))] text-[hsl(var(--status-confirmed-muted-foreground))] text-xs"
                        >
                          {t("allSet")}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                      <span>
                        {t("claimed", { claimed: totalClaimed, total: item.quantityNeeded })}
                      </span>
                      {item.claims.length > 0 && (
                        <span className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          {(() => {
                            // Consolidate claims by guest name
                            const consolidated = item.claims.reduce(
                              (acc, claim) => {
                                const existing = acc.find((c) => c.guestName === claim.guestName);
                                if (existing) {
                                  existing.quantity += claim.quantity;
                                } else {
                                  acc.push({ guestName: claim.guestName, quantity: claim.quantity });
                                }
                                return acc;
                              },
                              [] as { guestName: string; quantity: number }[]
                            );
                            return consolidated
                              .map((c) => c.quantity > 1 ? `${c.guestName} ×${c.quantity}` : c.guestName)
                              .join(", ");
                          })()}
                        </span>
                      )}
                    </div>

                    {/* Progress bar */}
                    <div className="mt-2 h-1.5 rounded-full bg-muted overflow-hidden">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all duration-500",
                          isComplete
                            ? "bg-[hsl(var(--status-confirmed))]"
                            : "bg-[hsl(var(--status-tentative))]"
                        )}
                        style={{
                          width: `${Math.min((totalClaimed / item.quantityNeeded) * 100, 100)}%`,
                        }}
                      />
                    </div>
                  </div>

                  {isHost && (
                    <DeleteItemButton eventId={eventId} itemId={item.id} />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
