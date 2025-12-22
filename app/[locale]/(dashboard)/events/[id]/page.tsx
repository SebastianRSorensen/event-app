import { auth } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";
import { redirect } from "@/i18n/navigation";
import { Link } from "@/i18n/navigation";
import { Calendar, MapPin, Pencil, ExternalLink } from "lucide-react";
import { db } from "@/lib/db";
import { formatEventDate, formatEventTime, getDaysUntil } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CopyLinkButton } from "@/components/event/copy-link-button";
import { AddItemForm } from "@/components/event/add-item-form";
import { ItemList } from "@/components/event/item-list";
import { GuestList } from "@/components/event/guest-list";
import { Toaster } from "@/components/ui/sonner";
import { setRequestLocale } from "next-intl/server";
import { useTranslations } from "next-intl";
import { use } from "react";

interface EventDetailPageProps {
  params: Promise<{ id: string; locale: string }>;
}

export default function EventDetailPage({ params }: EventDetailPageProps) {
  const { id, locale } = use(params);
  setRequestLocale(locale);

  const t = useTranslations("Event");
  const tCommon = useTranslations("Common");

  const { userId } = use(auth());

  if (!userId) {
    redirect({ href: "/sign-in", locale });
  }

  const event = use(
    db.event.findUnique({
      where: { id },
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

  // Verify ownership
  if (event.hostId !== userId) {
    redirect({ href: "/dashboard", locale });
  }

  const daysUntil = getDaysUntil(event.dateTime);
  const isPast = daysUntil < 0;

  // Build claims grouped by guest name (for delete guest warning)
  const claimsByGuest: Record<
    string,
    {
      id: string;
      itemId: string;
      guestName: string;
      quantity: number;
      createdAt: Date;
      itemName: string;
    }[]
  > = {};
  for (const item of event.items) {
    for (const claim of item.claims) {
      if (!claimsByGuest[claim.guestName]) {
        claimsByGuest[claim.guestName] = [];
      }
      claimsByGuest[claim.guestName].push({
        ...claim,
        itemName: item.name,
      });
    }
  }

  const getStatusBadge = () => {
    if (isPast) {
      return (
        <Badge variant="secondary" className="text-muted-foreground">
          {t("status.past")}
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
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold">{event.title}</h1>
            {getStatusBadge()}
          </div>
          <div className="flex flex-wrap items-center gap-4 text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              {formatEventDate(event.dateTime)} at{" "}
              {formatEventTime(event.dateTime)}
            </span>
            {event.location && (
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4" />
                {event.location}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <CopyLinkButton publicId={event.publicId} />
          <Button variant="outline" size="sm" asChild>
            <Link href={`/e/${event.publicId}`} target="_blank">
              <ExternalLink className="h-4 w-4 mr-2" />
              Preview
            </Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href={`/events/${event.id}/edit`}>
              <Pencil className="h-4 w-4 mr-2" />
              {tCommon("edit")}
            </Link>
          </Button>
        </div>
      </div>

      {/* Description */}
      {event.description && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">{t("detail.description")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground whitespace-pre-wrap">
              {event.description}
            </p>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Items Section */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t("detail.items.title")}</CardTitle>
            <CardDescription>{t("detail.items.description")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <AddItemForm eventId={event.id} />
            <div className="border-t pt-6">
              <ItemList items={event.items} eventId={event.id} isHost />
            </div>
          </CardContent>
        </Card>

        {/* RSVPs Section */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              {t("detail.guests.title")}
            </CardTitle>
            <CardDescription>{t("detail.guests.description")}</CardDescription>
          </CardHeader>
          <CardContent>
            <GuestList
              rsvps={event.rsvps}
              eventId={event.id}
              isHost
              claimsByGuest={claimsByGuest}
            />
          </CardContent>
        </Card>
      </div>

      <Toaster position="bottom-right" />
    </div>
  );
}
