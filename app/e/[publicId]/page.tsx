import { notFound } from "next/navigation";
import Link from "next/link";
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

// ISR: Revalidate every 60 seconds
export const revalidate = 60;

interface GuestEventPageProps {
  params: Promise<{ publicId: string }>;
}

export default async function GuestEventPage({ params }: GuestEventPageProps) {
  const { publicId } = await params;

  const event = await db.event.findUnique({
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
  });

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
  const confirmed = event.rsvps.filter((r) => r.status === "YES");
  const guestSummary = {
    confirmed: confirmed.length,
    declined: event.rsvps.filter((r) => r.status === "NO").length,
    maybe: event.rsvps.filter((r) => r.status === "MAYBE").length,
    totalGuests: confirmed.reduce((sum, r) => sum + r.guestCount, 0),
  };

  const daysUntil = getDaysUntil(event.dateTime);
  const isPast = daysUntil < 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50/50 to-background dark:from-violet-950/20">
      {/* Header */}
      <header className="border-b bg-background/80 backdrop-blur-sm">
        <div className="mx-auto max-w-3xl px-4 py-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <CalendarHeart className="h-5 w-5 text-primary" />
            <span>Event Coordinator</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 space-y-8">
        {/* Event Header */}
        <div className="text-center space-y-4">
          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
              {event.title}
            </h1>
            {isPast && (
              <Badge variant="secondary" className="text-muted-foreground">
                This event has passed
              </Badge>
            )}
            {!isPast && daysUntil <= 7 && (
              <Badge
                variant="outline"
                className="bg-[hsl(var(--status-tentative-muted))] text-[hsl(var(--status-tentative-muted-foreground))] border-[hsl(var(--status-tentative))]"
              >
                {daysUntil === 0 ? "Today!" : daysUntil === 1 ? "Tomorrow" : `In ${daysUntil} days`}
              </Badge>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              {formatEventDate(event.dateTime)} at {formatEventTime(event.dateTime)}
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
              <CardTitle className="text-lg">RSVP</CardTitle>
              <CardDescription>
                Let the host know if you can make it
              </CardDescription>
            </CardHeader>
            <CardContent>
              <RsvpForm publicId={publicId} />
            </CardContent>
          </Card>
        )}

        {/* Who's Coming */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Who&apos;s Coming</CardTitle>
          </CardHeader>
          <CardContent>
            <GuestListPublic rsvps={event.rsvps} guestSummary={guestSummary} />
          </CardContent>
        </Card>

        {/* Items to Bring */}
        {event.items.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">What to Bring</CardTitle>
              <CardDescription>
                Volunteer to bring something! Click to claim an item.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ItemListGuest items={itemsWithRemaining} publicId={publicId} rsvps={event.rsvps} />
            </CardContent>
          </Card>
        )}
      </main>

      <Toaster position="bottom-center" />
    </div>
  );
}
