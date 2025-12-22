"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import type { Rsvp, ItemClaim } from "@/types";

interface DeletedClaimSummary {
  itemName: string;
  quantity: number;
}

interface DeleteGuestDialogProps {
  eventId: string;
  rsvp: Rsvp;
  guestClaims: (ItemClaim & { itemName: string })[];
}

export function DeleteGuestDialog({
  eventId,
  rsvp,
  guestClaims,
}: DeleteGuestDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const hasClaims = guestClaims.length > 0;

  async function handleDelete() {
    setIsLoading(true);

    try {
      const response = await fetch(`/api/events/${eventId}/rsvps/${rsvp.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to delete guest");
      }

      const data = await response.json();
      const deletedClaims = data.deletedClaims as DeletedClaimSummary[];

      if (deletedClaims && deletedClaims.length > 0) {
        const claimsSummary = deletedClaims
          .map((c) => `${c.quantity}× ${c.itemName}`)
          .join(", ");
        toast.success(`${rsvp.guestName} removed`, {
          description: `Removed claims: ${claimsSummary}`,
        });
      } else {
        toast.success(`${rsvp.guestName} removed`);
      }

      setOpen(false);
      router.refresh();
    } catch (error) {
      toast.error("Failed to delete guest", {
        description: error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
          aria-label={`Delete ${rsvp.guestName}`}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Delete Guest</DialogTitle>
          <DialogDescription>
            Are you sure you want to remove <strong>{rsvp.guestName}</strong> from this event?
          </DialogDescription>
        </DialogHeader>

        {hasClaims && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/50 p-4">
            <div className="flex gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-500 shrink-0 mt-0.5" />
              <div className="space-y-2">
                <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
                  This guest has claimed items
                </p>
                <p className="text-sm text-amber-700 dark:text-amber-300">
                  The following claims will be removed:
                </p>
                <ul className="text-sm text-amber-700 dark:text-amber-300 space-y-1">
                  {guestClaims.map((claim) => (
                    <li key={claim.id}>
                      • {claim.quantity}× {claim.itemName}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            type="button"
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={isLoading}
          >
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Delete {rsvp.guestName}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
