"use client";

import { useState } from "react";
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
import { toast } from "sonner";

interface ClaimItemDialogProps {
  publicId: string;
  itemId: string;
  itemName: string;
  remaining: number;
}

export function ClaimItemDialog({
  publicId,
  itemId,
  itemName,
  remaining,
}: ClaimItemDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState(1);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!name.trim()) {
      toast.error("Please enter your name");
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
          guestName: name.trim(),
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
              <Input
                id="claim-name"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isLoading}
              />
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
            <Button type="submit" disabled={isLoading || !name.trim()}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Claim Item
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
