"use client";

import { useState, useMemo } from "react";
import { Search, CalendarPlus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EventCard } from "./event-card";
import { EmptyState } from "@/components/shared/empty-state";
import Link from "next/link";
import type { EventWithRsvps } from "@/types";

interface EventListProps {
  events: EventWithRsvps[];
}

type SortOption = "date-asc" | "date-desc" | "name";

export function EventList({ events }: EventListProps) {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("date-asc");

  const filteredAndSortedEvents = useMemo(() => {
    let filtered = events;

    // Filter by search
    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(
        (event) =>
          event.title.toLowerCase().includes(searchLower) ||
          event.location?.toLowerCase().includes(searchLower)
      );
    }

    // Sort
    return [...filtered].sort((a, b) => {
      switch (sort) {
        case "date-asc":
          return new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime();
        case "date-desc":
          return new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime();
        case "name":
          return a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });
  }, [events, search, sort]);

  // Separate upcoming and past events
  const now = new Date();
  const upcomingEvents = filteredAndSortedEvents.filter(
    (e) => new Date(e.dateTime) >= now
  );
  const pastEvents = filteredAndSortedEvents.filter(
    (e) => new Date(e.dateTime) < now
  );

  if (events.length === 0) {
    return (
      <EmptyState
        icon={<CalendarPlus className="h-6 w-6 text-muted-foreground" />}
        title="No events yet"
        description="Create your first event and start inviting guests."
        action={
          <Button asChild>
            <Link href="/events/new">
              <CalendarPlus className="h-4 w-4 mr-2" />
              Create Event
            </Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with search and filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search events..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-3">
          <Select value={sort} onValueChange={(v) => setSort(v as SortOption)}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="date-asc">Date (Upcoming)</SelectItem>
              <SelectItem value="date-desc">Date (Recent)</SelectItem>
              <SelectItem value="name">Name</SelectItem>
            </SelectContent>
          </Select>
          <Button asChild>
            <Link href="/events/new">
              <CalendarPlus className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Create Event</span>
              <span className="sm:hidden">New</span>
            </Link>
          </Button>
        </div>
      </div>

      {filteredAndSortedEvents.length === 0 ? (
        <EmptyState
          icon={<Search className="h-6 w-6 text-muted-foreground" />}
          title="No events found"
          description="Try adjusting your search terms."
          className="py-8"
        />
      ) : (
        <div className="space-y-8">
          {/* Upcoming Events */}
          {upcomingEvents.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold mb-4">Upcoming Events</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {upcomingEvents.map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            </section>
          )}

          {/* Past Events */}
          {pastEvents.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold mb-4 text-muted-foreground">
                Past Events
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {pastEvents.map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
