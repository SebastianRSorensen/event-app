"use client";

import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { Loader2, Check } from "lucide-react";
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
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

interface RsvpFormProps {
  publicId: string;
  existingRsvp?: {
    guestName: string;
    status: "YES" | "NO" | "MAYBE";
  };
}

export function RsvpForm({ publicId, existingRsvp }: RsvpFormProps) {
  const router = useRouter();
  const t = useTranslations("Guest.rsvp");

  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState(existingRsvp?.guestName || "");
  const [status, setStatus] = useState<"YES" | "NO" | "MAYBE">(
    existingRsvp?.status || "YES"
  );
  const [registeringOthers, setRegisteringOthers] = useState(false);
  const [additionalGuestCount, setAdditionalGuestCount] = useState(1);
  const [additionalNames, setAdditionalNames] = useState<string[]>([""]);

  // Update additional names array when count changes
  function handleGuestCountChange(count: number) {
    setAdditionalGuestCount(count);
    setAdditionalNames((prev) => {
      if (count > prev.length) {
        return [...prev, ...Array(count - prev.length).fill("")];
      }
      return prev.slice(0, count);
    });
  }

  function updateAdditionalName(index: number, value: string) {
    setAdditionalNames((prev) => {
      const updated = [...prev];
      updated[index] = value;
      return updated;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!name.trim()) {
      toast.error(t("nameRequired"));
      return;
    }

    // Validate additional guest names if registering others
    if (registeringOthers) {
      const emptyNames = additionalNames.filter((n) => !n.trim());
      if (emptyNames.length > 0) {
        toast.error(t("additionalNamesRequired"));
        return;
      }
    }

    // Collect additional guest names
    const validAdditionalGuests = registeringOthers
      ? additionalNames.map((n) => n.trim())
      : [];

    setIsLoading(true);

    try {
      const response = await fetch(`/api/public/${publicId}/rsvp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestName: name.trim(),
          status,
          additionalGuests: validAdditionalGuests,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to submit RSVP");
      }

      setSubmitted(true);
      toast.success(t("success"), {
        description:
          status === "YES"
            ? t("successYes")
            : status === "MAYBE"
              ? t("successMaybe")
              : t("successNo"),
      });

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

  if (submitted) {
    return (
      <div className="rounded-lg border border-[hsl(var(--status-confirmed))] bg-[hsl(var(--claim-complete))] p-4">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-[hsl(var(--status-confirmed))] flex items-center justify-center">
            <Check className="h-4 w-4 text-white" />
          </div>
          <div>
            <p className="font-medium text-[hsl(var(--claim-complete-foreground))]">
              {t("success")}
            </p>
            <p className="text-sm text-muted-foreground">{t("successNote")}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="guest-name">{t("yourName")}</Label>
        <Input
          id="guest-name"
          placeholder={t("namePlaceholder")}
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={isLoading}
        />
      </div>

      <div className="space-y-2">
        <Label>{t("status")}</Label>
        <div className="flex gap-2">
          {(["YES", "NO", "MAYBE"] as const).map((option) => (
            <Button
              key={option}
              type="button"
              variant={status === option ? "default" : "outline"}
              size="sm"
              onClick={() => setStatus(option)}
              disabled={isLoading}
              className={cn(
                status === option &&
                  option === "YES" &&
                  "bg-[hsl(var(--status-confirmed))] hover:bg-[hsl(var(--status-confirmed))]/90",
                status === option &&
                  option === "NO" &&
                  "bg-[hsl(var(--status-declined))] hover:bg-[hsl(var(--status-declined))]/90",
                status === option &&
                  option === "MAYBE" &&
                  "bg-[hsl(var(--status-tentative))] hover:bg-[hsl(var(--status-tentative))]/90 text-black"
              )}
            >
              {option === "YES" && t("yes")}
              {option === "NO" && t("no")}
              {option === "MAYBE" && t("maybe")}
            </Button>
          ))}
        </div>
      </div>

      {status === "YES" && (
        <div className="space-y-3">
          <div className="space-y-2">
            <Label>{t("registeringOthers")}</Label>
            <div className="flex gap-2">
              <Button
                type="button"
                variant={!registeringOthers ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  setRegisteringOthers(false);
                  setAdditionalNames([""]);
                  setAdditionalGuestCount(1);
                }}
                disabled={isLoading}
              >
                {t("registeringOthersNo")}
              </Button>
              <Button
                type="button"
                variant={registeringOthers ? "default" : "outline"}
                size="sm"
                onClick={() => setRegisteringOthers(true)}
                disabled={isLoading}
              >
                {t("registeringOthersYes")}
              </Button>
            </div>
          </div>

          {registeringOthers && (
            <div className="space-y-3 rounded-lg border bg-muted/30 p-4">
              <div className="space-y-2">
                <Label htmlFor="additional-count">{t("howManyOthers")}</Label>
                <Select
                  value={additionalGuestCount.toString()}
                  onValueChange={(v) => handleGuestCountChange(parseInt(v))}
                  disabled={isLoading}
                >
                  <SelectTrigger id="additional-count" className="w-24">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                      <SelectItem key={n} value={n.toString()}>
                        {n}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>{t("additionalGuestNames")}</Label>
                {additionalNames.map((additionalName, index) => (
                  <Input
                    key={index}
                    placeholder={t("additionalGuestPlaceholder", { number: index + 1 })}
                    value={additionalName}
                    onChange={(e) => updateAdditionalName(index, e.target.value)}
                    disabled={isLoading}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <Button type="submit" disabled={isLoading || !name.trim()}>
        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {t("submit")}
      </Button>
    </form>
  );
}
