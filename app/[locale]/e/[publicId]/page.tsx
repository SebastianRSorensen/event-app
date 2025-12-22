import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { Calendar, MapPin, CalendarHeart } from "lucide-react";
import { db } from "@/lib/db";
import { formatEventDate, formatEventTime, getDaysUntil } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RsvpForm } from "@/components/guest/rsvp-form";
import { ItemListGuest } from "@/components/guest/item-list-guest";
import { GuestListPublic } from "@/components/guest/guest-list-public";
import { Toaster } from "@/components/ui/sonner";
import { setRequestLocale } from "next-intl/server";
import { useTranslations } from "next-intl";
import { use } from "react";
import { LanguageSwitcher } from "@/components/shared/language-switcher";

// ISR: Revalidate every 60 seconds
export const revalidate = 60;

interface GuestEventPageProps {
  params: Promise<{ publicId: string; locale: string }>;
}

export default function GuestEventPage({ params }: GuestEventPageProps) {
  const { publicId, locale } = use(params);
  setRequestLocale(locale);

  const t = useTranslations("Event");
  const tGuest = useTranslations("Guest");
  const tCommon = useTranslations("Common");

  const event = use(
    db.event.findUnique({
      where: { publicId },
      include: {
        items: {
          include: { claims: true },
          orderBy: { createdAt: "asc" },
        },
        rsvps: {
          orderBy: { createdAt: "desc" },
        },
      },
    })
  );

  if (!event) {
    notFound();
  }

  // Calculate remaining quantities for each item
  const itemsWithRemaining = event.items.map((item) => {
    const totalClaimed = item.claims.reduce((sum, c) => sum + c.quantity, 0);
    return {
      ...item,
      totalClaimed,
      remaining: item.quantityNeeded - totalClaimed,
    };
  });

  // Calculate guest summary
  // Only count guestCount for self-registered guests to avoid double-counting
  // (guests registered by others are already included in registrant's guestCount)
  const confirmed = event.rsvps.filter((r) => r.status === "YES");
  const selfRegisteredConfirmed = confirmed.filter((r) => !r.registeredBy);
  const guestSummary = {
    confirmed: confirmed.length,
    declined: event.rsvps.filter((r) => r.status === "NO").length,
    maybe: event.rsvps.filter((r) => r.status === "MAYBE").length,
    totalGuests: selfRegisteredConfirmed.reduce((sum, r) => sum + r.guestCount, 0),
  };

  const daysUntil = getDaysUntil(event.dateTime);
  const isPast = daysUntil < 0;

  const getStatusBadge = () => {
    if (isPast) {
      return (
        <Badge variant="secondary" className="text-muted-foreground">
          {tGuest("event.passed")}
        </Badge>
      );
    }
    if (daysUntil <= 7) {
      let label = t("status.inDays", { count: daysUntil });
      if (daysUntil === 0) label = t("status.today");
      if (daysUntil === 1) label = t("status.tomorrow");

      return (
        <Badge
          variant="outline"
          className="bg-[hsl(var(--status-tentative-muted))] text-[hsl(var(--status-tentative-muted-foreground))] border-[hsl(var(--status-tentative))]"
        >
          {label}
        </Badge>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50/50 to-background dark:from-violet-950/20">
      {/* Header */}
      <header className="border-b bg-background/80 backdrop-blur-sm">
        <div className="mx-auto max-w-3xl px-4 py-4 sm:px-6 flex justify-between items-center">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <CalendarHeart className="h-5 w-5 text-primary" />
            <span>{tCommon("appName")}</span>
          </Link>
          <LanguageSwitcher />
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 space-y-8">
        {/* Event Header */}
        <div className="text-center space-y-4">
          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
              {event.title}
            </h1>
            {getStatusBadge()}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              {formatEventDate(event.dateTime)} at{" "}
              {formatEventTime(event.dateTime)}
            </span>
            {event.location && (
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4" />
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(event.location)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-foreground hover:underline transition-colors"
                >
                  {event.location}
                </a>
              </span>
            )}
          </div>
        </div>

        {/* Description */}
        {event.description && (
          <Card>
            <CardContent className="pt-6">
              <p className="text-muted-foreground whitespace-pre-wrap text-center">
                {event.description}
              </p>
            </CardContent>
          </Card>
        )}

        {/* RSVP Section */}
        {!isPast && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{tGuest("rsvp.title")}</CardTitle>
              <CardDescription>{tGuest("rsvp.description")}</CardDescription>
            </CardHeader>
            <CardContent>
              <RsvpForm publicId={publicId} />
            </CardContent>
          </Card>
        )}

        {/* Who's Coming */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              {tGuest("guestList.title")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <GuestListPublic rsvps={event.rsvps} guestSummary={guestSummary} />
          </CardContent>
        </Card>

        {/* Items to Bring */}
        {event.items.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{tGuest("items.title")}</CardTitle>
              <CardDescription>{tGuest("items.description")}</CardDescription>
            </CardHeader>
            <CardContent>
              <ItemListGuest
                items={itemsWithRemaining}
                publicId={publicId}
                rsvps={event.rsvps}
              />
            </CardContent>
          </Card>
        )}
      </main>

      <Toaster position="bottom-center" />
    </div>
  );
}
