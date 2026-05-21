"use client";

import { useState } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { Calendar, MapPin, Users, Trash2 } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatEventDate, formatEventTime, getDaysUntil } from "@/lib/utils";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import type { EventWithRsvps } from "@/types";

interface EventCardProps {
  event: EventWithRsvps;
}

export function EventCard({ event }: EventCardProps) {
  const t = useTranslations("Event");
  const tCommon = useTranslations("Common");
  const router = useRouter();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/events/${event.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete event");
      }

      toast.success(t("delete.success"));
      setShowDeleteDialog(false);
      router.refresh();
    } catch {
      toast.error(tCommon("error"));
    } finally {
      setIsDeleting(false);
    }
  };

  const confirmed = event.rsvps.filter((r) => r.status === "YES");
  const confirmedCount = confirmed.length;
  // Only count guestCount for self-registered guests to avoid double-counting
  const selfRegisteredConfirmed = confirmed.filter((r) => !r.registeredBy);
  const totalGuests = selfRegisteredConfirmed.reduce((sum, r) => sum + r.guestCount, 0);
  const daysUntil = getDaysUntil(event.dateTime);
  const isPast = daysUntil < 0;
  const isUpcoming = daysUntil >= 0 && daysUntil <= 7;

  const getStatusLabel = () => {
    if (daysUntil === 0) return t("status.today");
    if (daysUntil === 1) return t("status.tomorrow");
    return t("status.inDays", { count: daysUntil });
  };

  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow group">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3 overflow-hidden">
          <div className="space-y-1 min-w-0 flex-1">
            <CardTitle className="text-lg font-semibold line-clamp-1 group-hover:text-primary transition-colors">
              {event.title}
            </CardTitle>
            <CardDescription className="flex items-center gap-1 text-sm">
              <Calendar className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                {formatEventDate(event.dateTime)} at{" "}
                {formatEventTime(event.dateTime)}
              </span>
            </CardDescription>
            {event.location && (
              <CardDescription className="flex items-center gap-1 text-sm">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{event.location}</span>
              </CardDescription>
            )}
          </div>
          <div className="flex flex-col items-end gap-1.5 shrink-0 max-w-[40%]">
            <Badge variant="secondary" className="flex items-center gap-1 truncate max-w-full">
              <Users className="h-3 w-3 shrink-0" />
              <span className="truncate">{t("card.guests", { count: totalGuests })}</span>
            </Badge>
            {isUpcoming && !isPast && (
              <Badge
                variant="outline"
                className="text-xs truncate max-w-full bg-[hsl(var(--status-tentative-muted))] text-[hsl(var(--status-tentative-muted-foreground))] border-[hsl(var(--status-tentative))]"
              >
                {getStatusLabel()}
              </Badge>
            )}
            {isPast && (
              <Badge variant="outline" className="text-xs text-muted-foreground truncate max-w-full">
                {t("status.past")}
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardFooter className="pt-3 border-t flex justify-between">
        <div className="text-xs text-muted-foreground">
          {t("card.rsvps", { count: confirmedCount })}
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-destructive"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setShowDeleteDialog(true);
            }}
            aria-label={t("delete.title")}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <Link href={`/events/${event.id}`}>{t("card.viewDetails")}</Link>
          </Button>
        </div>
      </CardFooter>

      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("delete.title")}</DialogTitle>
            <DialogDescription>{t("delete.confirm")}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
              disabled={isDeleting}
            >
              {tCommon("cancel")}
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? tCommon("loading") : tCommon("delete")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
