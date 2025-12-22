import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";

interface RouteContext {
  params: Promise<{ id: string; rsvpId: string }>;
}

// DELETE /api/events/[id]/rsvps/[rsvpId] - Delete RSVP (guest) from event
export async function DELETE(request: Request, context: RouteContext) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: eventId, rsvpId } = await context.params;

    // Check event exists and user owns it
    const event = await db.event.findUnique({
      where: { id: eventId },
      select: { hostId: true },
    });

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    if (event.hostId !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Check RSVP exists and belongs to event
    const rsvp = await db.rsvp.findUnique({
      where: { id: rsvpId },
      select: { id: true, eventId: true, guestName: true, status: true },
    });

    if (!rsvp || rsvp.eventId !== eventId) {
      return NextResponse.json({ error: "Guest not found" }, { status: 404 });
    }

    // Find and delete associated claims (only for YES/MAYBE guests who might have claims)
    let deletedClaims: { itemName: string; quantity: number }[] = [];

    if (rsvp.status === "YES" || rsvp.status === "MAYBE") {
      // Find all claims by this guest for items in this event
      const claims = await db.itemClaim.findMany({
        where: {
          guestName: rsvp.guestName,
          item: {
            eventId: eventId,
          },
        },
        include: {
          item: {
            select: { name: true },
          },
        },
      });

      // Build summary of deleted claims
      deletedClaims = claims.map((claim) => ({
        itemName: claim.item.name,
        quantity: claim.quantity,
      }));

      // Delete all claims by this guest for this event
      if (claims.length > 0) {
        await db.itemClaim.deleteMany({
          where: {
            id: {
              in: claims.map((c) => c.id),
            },
          },
        });
      }
    }

    // Delete the RSVP
    await db.rsvp.delete({
      where: { id: rsvpId },
    });

    return NextResponse.json({
      success: true,
      deletedRsvp: { guestName: rsvp.guestName },
      deletedClaims,
    });
  } catch (error) {
    console.error("Error deleting guest:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
