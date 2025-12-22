"use client";

import { useState, useMemo } from "react";
import { useRouter } from "@/i18n/navigation";
import { Loader2, Plus, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { cn, getAvatarColor, getInitials } from "@/lib/utils";
import { useTranslations } from "next-intl";
import type { Rsvp, ItemWithClaims } from "@/types";

interface ClaimItemDialogProps {
  publicId: string;
  itemId: string;
  itemName: string;
  remaining: number;
  rsvps: Rsvp[];
  allItems: (ItemWithClaims & { totalClaimed: number; remaining: number })[];
}

export function ClaimItemDialog({
  publicId,
  itemId,
  itemName,
  remaining,
  rsvps,
  allItems,
}: ClaimItemDialogProps) {
  const router = useRouter();
  const t = useTranslations("Guest.claim");
  const tCommon = useTranslations("Common");
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState(1);

  // Filter to only attending/maybe guests and sort alphabetically
  const eligibleGuests = useMemo(() => {
    return rsvps
      .filter((r) => r.status === "YES" || r.status === "MAYBE")
      .sort((a, b) => a.guestName.localeCompare(b.guestName));
  }, [rsvps]);

  // Get existing claims for the selected guest (consolidated by item)
  const existingClaims = useMemo(() => {
    if (!name) return [];

    const claimsByItem: { itemName: string; quantity: number }[] = [];

    for (const item of allItems) {
      const guestClaims = item.claims.filter((c) => c.guestName === name);
      if (guestClaims.length > 0) {
        const totalQuantity = guestClaims.reduce((sum, c) => sum + c.quantity, 0);
        claimsByItem.push({
          itemName: item.name,
          quantity: totalQuantity,
        });
      }
    }

    return claimsByItem;
  }, [name, allItems]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!name) {
      toast.error(t("selectNameError"));
      return;
    }

    if (quantity > remaining) {
      toast.error(t("quantityError", { count: remaining }));
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`/api/public/${publicId}/claim`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemId,
          guestName: name,
          quantity,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || t("error"));
      }

      toast.success(t("success"), {
        description: t("successDescription", { quantity, itemName }),
      });

      setOpen(false);
      setName("");
      setQuantity(1);
      router.refresh();
    } catch (error) {
      toast.error(t("error"), {
        description: error instanceof Error ? error.message : undefined,
      });
    } finally {
      setIsLoading(false);
    }
  }

  if (remaining <= 0) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1">
          <Plus className="h-3 w-3" />
          {t("title")}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{t("dialogTitle", { itemName })}</DialogTitle>
            <DialogDescription>
              {t("dialogDescription")}{" "}
              {remaining > 1 && t("remaining", { count: remaining })}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="claim-name">{t("yourName")}</Label>
              {eligibleGuests.length === 0 ? (
                <p className="text-sm text-muted-foreground py-2">
                  {t("noGuests")}
                </p>
              ) : (
                <Select value={name} onValueChange={setName} disabled={isLoading}>
                  <SelectTrigger id="claim-name">
                    <SelectValue placeholder={t("selectName")} />
                  </SelectTrigger>
                  <SelectContent>
                    {eligibleGuests.map((rsvp) => (
                      <SelectItem key={rsvp.id} value={rsvp.guestName}>
                        {rsvp.guestName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            {/* Show existing claims for selected guest */}
            {name && existingClaims.length > 0 && (
              <div className="rounded-lg border border-violet-200 bg-violet-50/50 dark:border-violet-800 dark:bg-violet-950/30 p-3">
                <div className="flex items-start gap-2.5">
                  <div
                    className={cn(
                      "h-7 w-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 mt-0.5",
                      getAvatarColor(name)
                    )}
                  >
                    {getInitials(name)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-violet-900 dark:text-violet-100">
                      {t("existingClaims", { name })}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {existingClaims.map((claim) => (
                        <span
                          key={claim.itemName}
                          className="inline-flex items-center gap-1 text-xs bg-white dark:bg-violet-900/50 text-violet-700 dark:text-violet-200 rounded-full px-2 py-0.5 border border-violet-200 dark:border-violet-700"
                        >
                          <Package className="h-3 w-3" />
                          {claim.quantity}× {claim.itemName}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {remaining > 1 && (
              <div className="space-y-2">
                <Label htmlFor="claim-quantity">{t("quantity")}</Label>
                <Input
                  id="claim-quantity"
                  type="number"
                  min={1}
                  max={remaining}
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(Math.min(parseInt(e.target.value) || 1, remaining))
                  }
                  className="w-24"
                  disabled={isLoading}
                />
                <p className="text-xs text-muted-foreground">
                  {t("maxQuantity", { count: remaining })}
                </p>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isLoading}
            >
              {tCommon("cancel")}
            </Button>
            <Button type="submit" disabled={isLoading || !name || eligibleGuests.length === 0}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t("submit")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
