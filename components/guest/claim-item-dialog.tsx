"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";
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
import type { Rsvp } from "@/types";

interface ClaimItemDialogProps {
  publicId: string;
  itemId: string;
  itemName: string;
  remaining: number;
  rsvps: Rsvp[];
}

export function ClaimItemDialog({
  publicId,
  itemId,
  itemName,
  remaining,
  rsvps,
}: ClaimItemDialogProps) {
  const router = useRouter();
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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!name) {
      toast.error("Please select your name");
      return;
    }

    if (quantity > remaining) {
      toast.error(`Only ${remaining} remaining`);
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
        throw new Error(error.error || "Failed to claim item");
      }

      toast.success("Item claimed!", {
        description: `You're bringing ${quantity} ${itemName}. Thank you!`,
      });

      setOpen(false);
      setName("");
      setQuantity(1);
      router.refresh();
    } catch (error) {
      toast.error("Failed to claim item", {
        description: error instanceof Error ? error.message : "Please try again.",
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
          I&apos;ll bring this
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Claim &ldquo;{itemName}&rdquo;</DialogTitle>
            <DialogDescription>
              Let everyone know you&apos;ll bring this item.{" "}
              {remaining > 1 && `${remaining} still needed.`}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="claim-name">Your Name</Label>
              {eligibleGuests.length === 0 ? (
                <p className="text-sm text-muted-foreground py-2">
                  No attending guests yet. Please RSVP first before claiming items.
                </p>
              ) : (
                <Select value={name} onValueChange={setName} disabled={isLoading}>
                  <SelectTrigger id="claim-name">
                    <SelectValue placeholder="Select your name" />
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

            {remaining > 1 && (
              <div className="space-y-2">
                <Label htmlFor="claim-quantity">How many?</Label>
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
                  Max: {remaining}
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
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading || !name || eligibleGuests.length === 0}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Claim Item
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
