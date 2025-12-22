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

interface GuestGroup {
  primary: Rsvp;
  guests: Rsvp[];
}

// Group container styles mapped to avatar color names
const groupContainerStyles: Record<
  string,
  { bg: string; ring: string; dot: string }
> = {
  violet: {
    bg: "bg-violet-50 dark:bg-violet-950/20",
    ring: "ring-violet-200 dark:ring-violet-800/30",
    dot: "bg-violet-300 dark:bg-violet-600",
  },
  emerald: {
    bg: "bg-emerald-50 dark:bg-emerald-950/20",
    ring: "ring-emerald-200 dark:ring-emerald-800/30",
    dot: "bg-emerald-300 dark:bg-emerald-600",
  },
  amber: {
    bg: "bg-amber-50 dark:bg-amber-950/20",
    ring: "ring-amber-200 dark:ring-amber-800/30",
    dot: "bg-amber-300 dark:bg-amber-600",
  },
  rose: {
    bg: "bg-rose-50 dark:bg-rose-950/20",
    ring: "ring-rose-200 dark:ring-rose-800/30",
    dot: "bg-rose-300 dark:bg-rose-600",
  },
  sky: {
    bg: "bg-sky-50 dark:bg-sky-950/20",
    ring: "ring-sky-200 dark:ring-sky-800/30",
    dot: "bg-sky-300 dark:bg-sky-600",
  },
  fuchsia: {
    bg: "bg-fuchsia-50 dark:bg-fuchsia-950/20",
    ring: "ring-fuchsia-200 dark:ring-fuchsia-800/30",
    dot: "bg-fuchsia-300 dark:bg-fuchsia-600",
  },
};

function getGroupColorName(name: string): string {
  const colors = ["violet", "emerald", "amber", "rose", "sky", "fuchsia"];
  const index = name.charCodeAt(0) % colors.length;
  return colors[index];
}

// Group RSVPs by their registrant
function groupRsvps(
  rsvps: Rsvp[],
  allRsvps: Rsvp[]
): { groups: GuestGroup[]; standalone: Rsvp[] } {
  return rsvps.reduce<{ groups: GuestGroup[]; standalone: Rsvp[] }>(
    (acc, rsvp) => {
      // If this guest was registered by someone else, skip (will be added to their group)
      if (rsvp.registeredBy) {
        return acc;
      }

      // Find any guests registered by this person (may be in different status groups)
      const registeredGuests = allRsvps.filter(
        (r) => r.registeredBy === rsvp.id
      );

      if (registeredGuests.length > 0) {
        // Only include guests that are in this status section
        const guestsInSection = registeredGuests.filter((r) =>
          rsvps.some((s) => s.id === r.id)
        );
        if (guestsInSection.length > 0) {
          acc.groups.push({
            primary: rsvp,
            guests: guestsInSection,
          });
        } else {
          // Primary has registered guests but none in this section
          acc.standalone.push(rsvp);
        }
      } else {
        acc.standalone.push(rsvp);
      }

      return acc;
    },
    { groups: [], standalone: [] }
  );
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

  // Calculate totals - only count guestCount for self-registered guests to avoid double-counting
  const selfRegisteredConfirmed = confirmed.filter((r) => !r.registeredBy);
  const totalConfirmedGuests = selfRegisteredConfirmed.reduce((sum, r) => sum + r.guestCount, 0);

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
          <GuestSection
            rsvps={confirmed}
            allRsvps={rsvps}
            title={t("sections.confirmed", { count: confirmed.length })}
            eventId={eventId}
            isHost={isHost}
            claimsByGuest={claimsByGuest}
            tRsvp={tRsvp}
            tGuest={tGuest}
          />
        )}

        {/* Maybe */}
        {maybe.length > 0 && (
          <GuestSection
            rsvps={maybe}
            allRsvps={rsvps}
            title={t("sections.maybe", { count: maybe.length })}
            eventId={eventId}
            isHost={isHost}
            claimsByGuest={claimsByGuest}
            tRsvp={tRsvp}
            tGuest={tGuest}
          />
        )}

        {/* Declined */}
        {declined.length > 0 && (
          <GuestSection
            rsvps={declined}
            allRsvps={rsvps}
            title={t("sections.declined", { count: declined.length })}
            eventId={eventId}
            isHost={isHost}
            claimsByGuest={claimsByGuest}
            tRsvp={tRsvp}
            tGuest={tGuest}
          />
        )}
      </div>
    </div>
  );
}

interface GuestSectionProps {
  rsvps: Rsvp[];
  allRsvps: Rsvp[];
  title: string;
  eventId?: string;
  isHost?: boolean;
  claimsByGuest: Record<string, GuestClaimInfo[]>;
  tRsvp: ReturnType<typeof useTranslations>;
  tGuest: ReturnType<typeof useTranslations>;
}

function GuestSection({
  rsvps,
  allRsvps,
  title,
  eventId,
  isHost,
  claimsByGuest,
  tRsvp,
  tGuest,
}: GuestSectionProps) {
  const { groups, standalone } = groupRsvps(rsvps, allRsvps);

  return (
    <div>
      <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">
        {title}
      </h4>
      <div className="space-y-2">
        {/* Grouped guests */}
        {groups.map((group) => (
          <GuestGroupDisplay
            key={group.primary.id}
            group={group}
            eventId={eventId}
            isHost={isHost}
            claimsByGuest={claimsByGuest}
            tRsvp={tRsvp}
            tGuest={tGuest}
          />
        ))}

        {/* Standalone guests */}
        {standalone.map((rsvp) => (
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
  );
}

interface GuestGroupDisplayProps {
  group: GuestGroup;
  eventId?: string;
  isHost?: boolean;
  claimsByGuest: Record<string, GuestClaimInfo[]>;
  tRsvp: ReturnType<typeof useTranslations>;
  tGuest: ReturnType<typeof useTranslations>;
}

function GuestGroupDisplay({
  group,
  eventId,
  isHost,
  claimsByGuest,
  tRsvp,
  tGuest,
}: GuestGroupDisplayProps) {
  const groupColor = getAvatarColor(group.primary.guestName);
  const colorName = getGroupColorName(group.primary.guestName);
  const styles = groupContainerStyles[colorName];

  return (
    <div
      className={cn(
        "rounded-xl p-1 transition-all",
        styles.bg,
        "ring-1 ring-inset",
        styles.ring
      )}
    >
      {/* Primary guest */}
      <GuestRow
        rsvp={group.primary}
        eventId={eventId}
        isHost={isHost}
        guestClaims={claimsByGuest[group.primary.guestName] || []}
        tRsvp={tRsvp}
        tGuest={tGuest}
        groupColor={groupColor}
        isGroupPrimary
      />

      {/* Additional guests with visual connector */}
      {group.guests.map((guest, index) => (
        <div key={guest.id} className="flex items-stretch">
          {/* Connector line */}
          <div className="w-8 flex flex-col items-center ml-4">
            <div className={cn("w-0.5 flex-1", styles.dot)} />
            {index === group.guests.length - 1 && (
              <div className={cn("h-1 w-1 rounded-full shrink-0", styles.dot)} />
            )}
          </div>
          <div className="flex-1">
            <GuestRow
              rsvp={guest}
              eventId={eventId}
              isHost={isHost}
              guestClaims={claimsByGuest[guest.guestName] || []}
              tRsvp={tRsvp}
              tGuest={tGuest}
              groupColor={groupColor}
            />
          </div>
        </div>
      ))}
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
  groupColor?: string;
  isGroupPrimary?: boolean;
}

function GuestRow({
  rsvp,
  eventId,
  isHost,
  guestClaims,
  tRsvp,
  tGuest,
  groupColor,
  isGroupPrimary,
}: GuestRowProps) {
  const statusKey = rsvp.status.toLowerCase() as "yes" | "no" | "maybe";
  const avatarColor = groupColor || getAvatarColor(rsvp.guestName);

  return (
    <div
      className={cn(
        "group flex items-center gap-3 p-2 rounded-lg transition-colors",
        isGroupPrimary
          ? "bg-white/80 dark:bg-white/10"
          : !groupColor && "hover:bg-muted/50"
      )}
    >
      <div
        className={cn(
          "h-8 w-8 rounded-full flex items-center justify-center text-xs font-medium shrink-0",
          avatarColor
        )}
      >
        {getInitials(rsvp.guestName)}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium truncate">{rsvp.guestName}</p>
        {rsvp.guestCount > 1 && (
          <p className="text-xs text-muted-foreground">
            {tGuest("plusGuests", { count: rsvp.guestCount - 1 })}
          </p>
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
