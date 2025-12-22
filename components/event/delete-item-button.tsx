"use client";

import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useTranslations } from "next-intl";

interface DeleteItemButtonProps {
  eventId: string;
  itemId: string;
}

export function DeleteItemButton({ eventId, itemId }: DeleteItemButtonProps) {
  const router = useRouter();
  const t = useTranslations("DeleteItem");
  const [isLoading, setIsLoading] = useState(false);

  async function handleDelete() {
    setIsLoading(true);

    try {
      const response = await fetch(`/api/events/${eventId}/items/${itemId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || t("error"));
      }

      toast.success(t("success"));
      router.refresh();
    } catch (error) {
      toast.error(t("error"), {
        description: error instanceof Error ? error.message : undefined,
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={handleDelete}
      disabled={isLoading}
      className="h-8 w-8 text-muted-foreground hover:text-destructive"
      aria-label={t("ariaLabel")}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Trash2 className="h-4 w-4" />
      )}
    </Button>
  );
}
