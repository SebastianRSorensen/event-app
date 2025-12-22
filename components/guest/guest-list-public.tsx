"use client";

import { Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn, getAvatarColor, getInitials, rsvpBadgeVariants } from "@/lib/utils";
import { useTranslations } from "next-intl";
import type { Rsvp } from "@prisma/client";

interface RsvpWithRelations extends Rsvp {
  registeredBy: string | null;
}

interface GuestListPublicProps {
  rsvps: RsvpWithRelations[];
  guestSummary: {
    confirmed: number;
    declined: number;
    maybe: number;
    totalGuests: number;
  };
}

interface GuestGroup {
  primary: RsvpWithRelations;
  guests: RsvpWithRelations[];
}

export function GuestListPublic({ rsvps, guestSummary }: GuestListPublicProps) {
  const t = useTranslations("Guest.guestList");
  const tRsvp = useTranslations("Rsvp.status");

  // Only show confirmed and maybe for privacy
  const visibleRsvps = rsvps.filter((r) => r.status === "YES" || r.status === "MAYBE");

  // Group guests by their registrant
  const groupedGuests = visibleRsvps.reduce<{
    groups: GuestGroup[];
    standalone: RsvpWithRelations[];
  }>(
    (acc, rsvp) => {
      // If this guest was registered by someone else, skip for now (will be added to their group)
      if (rsvp.registeredBy) {
        return acc;
      }

      // Find any guests registered by this person
      const registeredGuests = visibleRsvps.filter(
        (r) => r.registeredBy === rsvp.id
      );

      if (registeredGuests.length > 0) {
        acc.groups.push({
          primary: rsvp,
          guests: registeredGuests,
        });
      } else {
        acc.standalone.push(rsvp);
      }

      return acc;
    },
    { groups: [], standalone: [] }
  );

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
          {/* Grouped guests */}
          {groupedGuests.groups.map((group) => (
            <GuestGroupDisplay
              key={group.primary.id}
              group={group}
              tRsvp={tRsvp}
            />
          ))}

          {/* Standalone guests */}
          {groupedGuests.standalone.map((rsvp) => (
            <GuestBadge key={rsvp.id} rsvp={rsvp} tRsvp={tRsvp} />
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">{t("beFirst")}</p>
      )}
    </div>
  );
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

function GuestGroupDisplay({
  group,
  tRsvp,
}: {
  group: GuestGroup;
  tRsvp: ReturnType<typeof useTranslations>;
}) {
  const groupColor = getAvatarColor(group.primary.guestName);
  const colorName = getGroupColorName(group.primary.guestName);
  const styles = groupContainerStyles[colorName];

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-1.5 rounded-2xl px-1.5 py-1 transition-all",
        styles.bg,
        "ring-1 ring-inset",
        styles.ring
      )}
    >
      {/* Primary guest */}
      <GuestBadge
        rsvp={group.primary}
        tRsvp={tRsvp}
        groupColor={groupColor}
        isGroupPrimary
      />

      {/* Connector dot */}
      <div className={cn("h-1 w-1 rounded-full", styles.dot)} />

      {/* Additional guests */}
      {group.guests.map((guest) => (
        <GuestBadge
          key={guest.id}
          rsvp={guest}
          tRsvp={tRsvp}
          groupColor={groupColor}
        />
      ))}
    </div>
  );
}

function GuestBadge({
  rsvp,
  tRsvp,
  groupColor,
  isGroupPrimary,
}: {
  rsvp: RsvpWithRelations;
  tRsvp: ReturnType<typeof useTranslations>;
  groupColor?: string;
  isGroupPrimary?: boolean;
}) {
  const avatarColor = groupColor || getAvatarColor(rsvp.guestName);

  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-full px-3 py-1.5 transition-colors",
        isGroupPrimary ? "bg-white/80 dark:bg-white/10" : "bg-muted/50"
      )}
    >
      <div
        className={cn(
          "h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-medium shrink-0",
          avatarColor
        )}
      >
        {getInitials(rsvp.guestName)}
      </div>
      <span className="text-sm font-medium">{rsvp.guestName}</span>
      {rsvp.status === "MAYBE" && (
        <Badge
          variant="outline"
          className={cn("text-[10px] px-1.5 py-0 border", rsvpBadgeVariants.MAYBE)}
        >
          {tRsvp("maybe")}
        </Badge>
      )}
    </div>
  );
}
