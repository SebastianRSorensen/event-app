import Link from "next/link";
import { Calendar, MapPin, Users } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatEventDate, formatEventTime, getDaysUntil } from "@/lib/utils";
import type { EventWithRsvps } from "@/types";

interface EventCardProps {
  event: EventWithRsvps;
}

export function EventCard({ event }: EventCardProps) {
  const confirmedCount = event.rsvps.filter((r) => r.status === "YES").length;
  const totalGuests = event.rsvps
    .filter((r) => r.status === "YES")
    .reduce((sum, r) => sum + r.guestCount, 0);
  const daysUntil = getDaysUntil(event.dateTime);
  const isPast = daysUntil < 0;
  const isUpcoming = daysUntil >= 0 && daysUntil <= 7;

  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow group">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <CardTitle className="text-lg font-semibold line-clamp-1 group-hover:text-primary transition-colors">
              {event.title}
            </CardTitle>
            <CardDescription className="flex items-center gap-1 text-sm">
              <Calendar className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                {formatEventDate(event.dateTime)} at {formatEventTime(event.dateTime)}
              </span>
            </CardDescription>
            {event.location && (
              <CardDescription className="flex items-center gap-1 text-sm">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{event.location}</span>
              </CardDescription>
            )}
          </div>
          <div className="flex flex-col items-end gap-1.5 shrink-0">
            <Badge variant="secondary" className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              {totalGuests} {totalGuests === 1 ? "guest" : "guests"}
            </Badge>
            {isUpcoming && !isPast && (
              <Badge
                variant="outline"
                className="text-xs bg-[hsl(var(--status-tentative-muted))] text-[hsl(var(--status-tentative-muted-foreground))] border-[hsl(var(--status-tentative))]"
              >
                {daysUntil === 0 ? "Today!" : daysUntil === 1 ? "Tomorrow" : `In ${daysUntil} days`}
              </Badge>
            )}
            {isPast && (
              <Badge variant="outline" className="text-xs text-muted-foreground">
                Past event
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardFooter className="pt-3 border-t flex justify-between">
        <div className="text-xs text-muted-foreground">
          {confirmedCount} {confirmedCount === 1 ? "RSVP" : "RSVPs"}
        </div>
        <Button variant="ghost" size="sm" asChild>
          <Link href={`/events/${event.id}`}>View Details</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
