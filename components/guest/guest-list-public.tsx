"use client";

import { Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn, getAvatarColor, getInitials, rsvpBadgeVariants } from "@/lib/utils";
import { useTranslations } from "next-intl";
import type { Rsvp } from "@prisma/client";

interface GuestListPublicProps {
  rsvps: Rsvp[];
  guestSummary: {
    confirmed: number;
    declined: number;
    maybe: number;
    totalGuests: number;
  };
}

export function GuestListPublic({ rsvps, guestSummary }: GuestListPublicProps) {
  const t = useTranslations("Guest.guestList");
  const tRsvp = useTranslations("Rsvp.status");

  // Only show confirmed and maybe for privacy
  const visibleRsvps = rsvps.filter((r) => r.status === "YES" || r.status === "MAYBE");

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="flex flex-wrap gap-2">
        <Badge
          variant="secondary"
          className="bg-[hsl(var(--status-confirmed-muted))] text-[hsl(var(--status-confirmed-muted-foreground))]"
        >
          <Users className="h-3 w-3 mr-1" />
          {t("attending", { count: guestSummary.totalGuests })}
        </Badge>
        {guestSummary.maybe > 0 && (
          <Badge
            variant="secondary"
            className="bg-[hsl(var(--status-tentative-muted))] text-[hsl(var(--status-tentative-muted-foreground))]"
          >
            {t("maybe", { count: guestSummary.maybe })}
          </Badge>
        )}
      </div>

      {/* Guest List */}
      {visibleRsvps.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {visibleRsvps.map((rsvp) => (
            <div
              key={rsvp.id}
              className="flex items-center gap-2 bg-muted/50 rounded-full px-3 py-1.5"
            >
              <div
                className={cn(
                  "h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-medium",
                  getAvatarColor(rsvp.guestName)
                )}
              >
                {getInitials(rsvp.guestName)}
              </div>
              <span className="text-sm font-medium">{rsvp.guestName}</span>
              {rsvp.guestCount > 1 && (
                <span className="text-xs text-muted-foreground">
                  {t("plusGuests", { count: rsvp.guestCount - 1 })}
                </span>
              )}
              {rsvp.status === "MAYBE" && (
                <Badge
                  variant="outline"
                  className={cn("text-[10px] px-1.5 py-0 border", rsvpBadgeVariants.MAYBE)}
                >
                  {tRsvp("maybe")}
                </Badge>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          {t("beFirst")}
        </p>
      )}
    </div>
  );
}
