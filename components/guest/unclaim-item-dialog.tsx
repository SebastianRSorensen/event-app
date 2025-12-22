"use client";

import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { Loader2, Minus } from "lucide-react";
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
import type { ItemClaim } from "@prisma/client";

interface ClaimWithGuestInfo {
  guestName: string;
  totalQuantity: number;
  claims: ItemClaim[];
}

interface UnclaimItemDialogProps {
  publicId: string;
  itemName: string;
  consolidatedClaims: ClaimWithGuestInfo[];
  children: React.ReactNode;
}

export function UnclaimItemDialog({
  publicId,
  itemName,
  consolidatedClaims,
  children,
}: UnclaimItemDialogProps) {
  const router = useRouter();
  const t = useTranslations("Guest.unclaim");
  const tCommon = useTranslations("Common");
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedGuest, setSelectedGuest] = useState<string>("");
  const [removeOption, setRemoveOption] = useState<"all" | "partial">("all");
  const [quantityToRemove, setQuantityToRemove] = useState(1);

  const selectedClaim = consolidatedClaims.find(
    (c) => c.guestName === selectedGuest
  );

  const handleGuestChange = (guestName: string) => {
    setSelectedGuest(guestName);
    setRemoveOption("all");
    setQuantityToRemove(1);
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!selectedGuest || !selectedClaim) {
      toast.error(t("selectGuestError"));
      return;
    }

    const totalToRemove =
      removeOption === "all" ? selectedClaim.totalQuantity : quantityToRemove;

    if (totalToRemove > selectedClaim.totalQuantity) {
      toast.error(
        t("quantityError", { count: selectedClaim.totalQuantity })
      );
      return;
    }

    setIsLoading(true);

    try {
      // We need to remove from individual claims
      // Start removing from the oldest claims first
      let remaining = totalToRemove;
      const sortedClaims = [...selectedClaim.claims].sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );

      for (const claim of sortedClaims) {
        if (remaining <= 0) break;

        const removeFromThis = Math.min(claim.quantity, remaining);

        const response = await fetch(`/api/public/${publicId}/claim`, {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            claimId: claim.id,
            guestName: selectedGuest,
            quantity: removeFromThis,
          }),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || t("error"));
        }

        remaining -= removeFromThis;
      }

      toast.success(t("success"), {
        description: t("successDescription", {
          quantity: totalToRemove,
          itemName,
        }),
      });

      setOpen(false);
      setSelectedGuest("");
      setRemoveOption("all");
      setQuantityToRemove(1);
      router.refresh();
    } catch (error) {
      toast.error(t("error"), {
        description: error instanceof Error ? error.message : undefined,
      });
    } finally {
      setIsLoading(false);
    }
  }

  if (consolidatedClaims.length === 0) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{t("dialogTitle", { itemName })}</DialogTitle>
            <DialogDescription>{t("dialogDescription")}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="unclaim-guest">{t("selectGuest")}</Label>
              <Select
                value={selectedGuest}
                onValueChange={handleGuestChange}
                disabled={isLoading}
              >
                <SelectTrigger id="unclaim-guest">
                  <SelectValue placeholder={t("selectGuestPlaceholder")} />
                </SelectTrigger>
                <SelectContent>
                  {consolidatedClaims.map((claim) => (
                    <SelectItem key={claim.guestName} value={claim.guestName}>
                      <div className="flex items-center gap-2">
                        <div
                          className={cn(
                            "h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-medium shrink-0",
                            getAvatarColor(claim.guestName)
                          )}
                        >
                          {getInitials(claim.guestName)}
                        </div>
                        <span>{claim.guestName}</span>
                        <span className="text-muted-foreground">
                          ({claim.totalQuantity}×)
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedClaim && (
              <>
                <div className="rounded-lg border border-rose-200 bg-rose-50/50 dark:border-rose-800 dark:bg-rose-950/30 p-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={cn(
                        "h-7 w-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0",
                        getAvatarColor(selectedGuest)
                      )}
                    >
                      {getInitials(selectedGuest)}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-rose-900 dark:text-rose-100">
                        {t("currentClaim", { name: selectedGuest })}
                      </p>
                      <p className="text-sm text-rose-700 dark:text-rose-300">
                        {selectedClaim.totalQuantity}× {itemName}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>{t("howMuch")}</Label>
                  <Select
                    value={removeOption}
                    onValueChange={(val) =>
                      setRemoveOption(val as "all" | "partial")
                    }
                    disabled={isLoading}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">
                        {t("removeAll", { count: selectedClaim.totalQuantity })}
                      </SelectItem>
                      {selectedClaim.totalQuantity > 1 && (
                        <SelectItem value="partial">
                          {t("removePartial")}
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>

                {removeOption === "partial" && (
                  <div className="space-y-2">
                    <Label htmlFor="unclaim-quantity">
                      {t("quantityToRemove")}
                    </Label>
                    <Input
                      id="unclaim-quantity"
                      type="number"
                      min={1}
                      max={selectedClaim.totalQuantity}
                      value={quantityToRemove}
                      onChange={(e) =>
                        setQuantityToRemove(
                          Math.min(
                            parseInt(e.target.value) || 1,
                            selectedClaim.totalQuantity
                          )
                        )
                      }
                      className="w-24"
                      disabled={isLoading}
                    />
                    <p className="text-xs text-muted-foreground">
                      {t("maxRemove", { count: selectedClaim.totalQuantity })}
                    </p>
                  </div>
                )}
              </>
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
            <Button
              type="submit"
              variant="destructive"
              disabled={isLoading || !selectedGuest}
            >
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              <Minus className="mr-2 h-4 w-4" />
              {t("submit")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
