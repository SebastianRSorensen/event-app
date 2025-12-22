"use client";

import { Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn, getAvatarColor, getInitials, rsvpBadgeVariants } from "@/lib/utils";
import { DeleteGuestDialog } from "./delete-guest-dialog";
import type { Rsvp, ItemClaim } from "@/types";
import { useTranslations } from "next-intl";

interface GuestClaimInfo extends ItemClaim {
  itemName: string;
}

interface GuestListProps {
  rsvps: Rsvp[];
  eventId?: string;
  isHost?: boolean;
  claimsByGuest?: Record<string, GuestClaimInfo[]>;
}

export function GuestList({ rsvps, eventId, isHost = false, claimsByGuest = {} }: GuestListProps) {
  const t = useTranslations("Guest.guestList");
  const tRsvp = useTranslations("Rsvp.status");
  const tGuest = useTranslations("Guest");

  if (rsvps.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
        <p>{t("empty")}</p>
        <p className="text-sm mt-1">{tGuest("sharePrompt")}</p>
      </div>
    );
  }

  // Group by status
  const confirmed = rsvps.filter((r) => r.status === "YES");
  const maybe = rsvps.filter((r) => r.status === "MAYBE");
  const declined = rsvps.filter((r) => r.status === "NO");

  // Calculate totals
  const totalConfirmedGuests = confirmed.reduce((sum, r) => sum + r.guestCount, 0);

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="flex flex-wrap gap-3">
        <Badge
          variant="secondary"
          className="bg-[hsl(var(--status-confirmed-muted))] text-[hsl(var(--status-confirmed-muted-foreground))]"
        >
          {t("guestsConfirmed", { count: totalConfirmedGuests })}
        </Badge>
        {maybe.length > 0 && (
          <Badge
            variant="secondary"
            className="bg-[hsl(var(--status-tentative-muted))] text-[hsl(var(--status-tentative-muted-foreground))]"
          >
            {t("maybe", { count: maybe.length })}
          </Badge>
        )}
        {declined.length > 0 && (
          <Badge
            variant="secondary"
            className="bg-[hsl(var(--status-declined-muted))] text-[hsl(var(--status-declined-muted-foreground))]"
          >
            {t("declined", { count: declined.length })}
          </Badge>
        )}
      </div>

      {/* Guest List */}
      <div className="space-y-4">
        {/* Confirmed */}
        {confirmed.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">
              {t("sections.confirmed", { count: confirmed.length })}
            </h4>
            <div className="space-y-2">
              {confirmed.map((rsvp) => (
                <GuestRow
                  key={rsvp.id}
                  rsvp={rsvp}
                  eventId={eventId}
                  isHost={isHost}
                  guestClaims={claimsByGuest[rsvp.guestName] || []}
                  tRsvp={tRsvp}
                  tGuest={tGuest}
                />
              ))}
            </div>
          </div>
        )}

        {/* Maybe */}
        {maybe.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">
              {t("sections.maybe", { count: maybe.length })}
            </h4>
            <div className="space-y-2">
              {maybe.map((rsvp) => (
                <GuestRow
                  key={rsvp.id}
                  rsvp={rsvp}
                  eventId={eventId}
                  isHost={isHost}
                  guestClaims={claimsByGuest[rsvp.guestName] || []}
                  tRsvp={tRsvp}
                  tGuest={tGuest}
                />
              ))}
            </div>
          </div>
        )}

        {/* Declined */}
        {declined.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">
              {t("sections.declined", { count: declined.length })}
            </h4>
            <div className="space-y-2">
              {declined.map((rsvp) => (
                <GuestRow
                  key={rsvp.id}
                  rsvp={rsvp}
                  eventId={eventId}
                  isHost={isHost}
                  guestClaims={claimsByGuest[rsvp.guestName] || []}
                  tRsvp={tRsvp}
                  tGuest={tGuest}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface GuestRowProps {
  rsvp: Rsvp;
  eventId?: string;
  isHost?: boolean;
  guestClaims: GuestClaimInfo[];
  tRsvp: ReturnType<typeof useTranslations>;
  tGuest: ReturnType<typeof useTranslations>;
}

function GuestRow({ rsvp, eventId, isHost, guestClaims, tRsvp, tGuest }: GuestRowProps) {
  const statusKey = rsvp.status.toLowerCase() as "yes" | "no" | "maybe";

  return (
    <div className="group flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors">
      <div
        className={cn(
          "h-8 w-8 rounded-full flex items-center justify-center text-xs font-medium shrink-0",
          getAvatarColor(rsvp.guestName)
        )}
      >
        {getInitials(rsvp.guestName)}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium truncate">{rsvp.guestName}</p>
        {rsvp.guestCount > 1 && (
          <p className="text-xs text-muted-foreground">{tGuest("plusGuests", { count: rsvp.guestCount - 1 })}</p>
        )}
      </div>
      <Badge
        variant="outline"
        className={cn("shrink-0 border", rsvpBadgeVariants[rsvp.status])}
      >
        {tRsvp(statusKey)}
      </Badge>
      {isHost && eventId && (
        <DeleteGuestDialog
          eventId={eventId}
          rsvp={rsvp}
          guestClaims={guestClaims}
        />
      )}
    </div>
  );
}
