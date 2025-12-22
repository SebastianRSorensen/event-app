"use client";

import { Package, Check, Minus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn, getAvatarColor, getInitials } from "@/lib/utils";
import { ClaimItemDialog } from "./claim-item-dialog";
import { UnclaimItemDialog } from "./unclaim-item-dialog";
import { useTranslations } from "next-intl";
import type { ItemWithClaims, Rsvp } from "@/types";

interface ItemListGuestProps {
  items: (ItemWithClaims & { totalClaimed: number; remaining: number })[];
  publicId: string;
  rsvps: Rsvp[];
}

export function ItemListGuest({ items, publicId, rsvps }: ItemListGuestProps) {
  const t = useTranslations("Guest.items");
  const tItems = useTranslations("Event.items");

  if (items.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <Package className="h-8 w-8 mx-auto mb-2 opacity-50" />
        <p>{t("empty.title")}</p>
        <p className="text-sm mt-1">{t("empty.description")}</p>
      </div>
    );
  }

  // Group items by category
  const categorized = items.reduce(
    (acc, item) => {
      const cat = item.category || tItems("uncategorized");
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(item);
      return acc;
    },
    {} as Record<string, typeof items>
  );

  return (
    <div className="space-y-6">
      {Object.entries(categorized).map(([category, categoryItems]) => (
        <div key={category}>
          <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">
            {category}
          </h4>
          <div className="space-y-3">
            {categoryItems.map((item) => {
              const isComplete = item.remaining <= 0;
              const isPartial = item.totalClaimed > 0 && item.remaining > 0;

              return (
                <div
                  key={item.id}
                  className={cn(
                    "p-4 rounded-lg border transition-colors",
                    isComplete && "bg-[hsl(var(--claim-complete))] border-[hsl(var(--claim-complete-border))]",
                    isPartial && "bg-[hsl(var(--claim-partial))] border-[hsl(var(--claim-partial-border))]",
                    !isComplete && !isPartial && "bg-background"
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium">{item.name}</span>
                        {isComplete && (
                          <Badge
                            variant="secondary"
                            className="bg-[hsl(var(--status-confirmed-muted))] text-[hsl(var(--status-confirmed-muted-foreground))] gap-1"
                          >
                            <Check className="h-3 w-3" />
                            {tItems("allSet")}
                          </Badge>
                        )}
                      </div>

                      {/* Progress bar */}
                      <div className="mt-2 space-y-1">
                        <div className="h-2 rounded-full bg-muted overflow-hidden">
                          <div
                            className={cn(
                              "h-full rounded-full transition-all duration-500",
                              isComplete
                                ? "bg-[hsl(var(--status-confirmed))]"
                                : "bg-[hsl(var(--status-tentative))]"
                            )}
                            style={{
                              width: `${Math.min((item.totalClaimed / item.quantityNeeded) * 100, 100)}%`,
                            }}
                          />
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {tItems("claimed", { claimed: item.totalClaimed, total: item.quantityNeeded })}
                          {item.remaining > 0 && ` • ${tItems("stillNeeded", { count: item.remaining })}`}
                        </p>
                      </div>

                      {/* Claims list - consolidated by guest name */}
                      {item.claims.length > 0 && (
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          {(() => {
                            // Consolidate claims by guest name, keeping claim IDs
                            const consolidatedClaims = item.claims.reduce(
                              (acc, claim) => {
                                const existing = acc.find((c) => c.guestName === claim.guestName);
                                if (existing) {
                                  existing.totalQuantity += claim.quantity;
                                  existing.claims.push(claim);
                                } else {
                                  acc.push({
                                    guestName: claim.guestName,
                                    totalQuantity: claim.quantity,
                                    claims: [claim],
                                  });
                                }
                                return acc;
                              },
                              [] as { guestName: string; totalQuantity: number; claims: typeof item.claims }[]
                            );

                            return (
                              <>
                                {consolidatedClaims.map((consolidated) => (
                                  <div
                                    key={consolidated.guestName}
                                    className="flex items-center gap-1.5 text-sm bg-background/80 rounded-full px-2 py-1 border"
                                  >
                                    <div
                                      className={cn(
                                        "h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-medium shrink-0",
                                        getAvatarColor(consolidated.guestName)
                                      )}
                                    >
                                      {getInitials(consolidated.guestName)}
                                    </div>
                                    <span className="truncate max-w-24">
                                      {consolidated.guestName}
                                    </span>
                                    {consolidated.totalQuantity > 1 && (
                                      <span className="text-muted-foreground">
                                        ×{consolidated.totalQuantity}
                                      </span>
                                    )}
                                  </div>
                                ))}
                                <UnclaimItemDialog
                                  publicId={publicId}
                                  itemName={item.name}
                                  consolidatedClaims={consolidatedClaims}
                                >
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-7 px-2 text-muted-foreground hover:text-destructive"
                                  >
                                    <Minus className="h-3 w-3 mr-1" />
                                    {t("removeClaim")}
                                  </Button>
                                </UnclaimItemDialog>
                              </>
                            );
                          })()}
                        </div>
                      )}
                    </div>

                    {/* Claim button */}
                    {!isComplete && (
                      <ClaimItemDialog
                        publicId={publicId}
                        itemId={item.id}
                        itemName={item.name}
                        remaining={item.remaining}
                        rsvps={rsvps}
                        allItems={items}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
