import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { EventList } from "@/components/dashboard/event-list";

export default async function DashboardPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  const events = await db.event.findMany({
    where: { hostId: userId },
    include: {
      rsvps: true,
    },
    orderBy: { dateTime: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My Events</h1>
        <p className="text-muted-foreground mt-1">
          Create and manage your events
        </p>
      </div>

      <EventList events={events} />
    </div>
  );
}
