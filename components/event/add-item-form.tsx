"use client";

import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { Plus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { useTranslations } from "next-intl";

interface AddItemFormProps {
  eventId: string;
}

export function AddItemForm({ eventId }: AddItemFormProps) {
  const router = useRouter();
  const t = useTranslations("Event.items.form");
  const tCategory = useTranslations("ItemCategory");

  const [isLoading, setIsLoading] = useState(false);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [quantity, setQuantity] = useState(1);

  // Category keys for translation
  const CATEGORY_KEYS = [
    "appetizers",
    "mains",
    "sides",
    "desserts",
    "drinks",
    "supplies",
    "other",
  ] as const;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!name.trim()) {
      toast.error(t("nameRequired"));
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`/api/events/${eventId}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          category: category || undefined,
          quantityNeeded: quantity,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to add item");
      }

      toast.success(t("success"), {
        description: t("successDescription", { name }),
      });

      // Reset form
      setName("");
      setCategory("");
      setQuantity(1);
      router.refresh();
    } catch (error) {
      toast.error(t("error"), {
        description:
          error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-[1fr_auto_auto]">
        <div className="space-y-2">
          <Label htmlFor="item-name">{t("name")}</Label>
          <Input
            id="item-name"
            placeholder={t("namePlaceholder")}
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={isLoading}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="item-category">{t("category")}</Label>
          <Select
            value={category}
            onValueChange={setCategory}
            disabled={isLoading}
          >
            <SelectTrigger id="item-category" className="w-[140px]">
              <SelectValue placeholder={t("categoryOptional")} />
            </SelectTrigger>
            <SelectContent>
              {CATEGORY_KEYS.map((key) => (
                <SelectItem key={key} value={tCategory(key)}>
                  {tCategory(key)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="item-quantity">{t("quantity")}</Label>
          <Input
            id="item-quantity"
            type="number"
            min={1}
            max={100}
            value={quantity}
            onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
            className="w-20"
            disabled={isLoading}
          />
        </div>
      </div>

      <Button type="submit" disabled={isLoading || !name.trim()}>
        {isLoading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Plus className="mr-2 h-4 w-4" />
        )}
        {t("submit")}
      </Button>
    </form>
  );
}
