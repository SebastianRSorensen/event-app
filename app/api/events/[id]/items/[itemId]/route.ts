import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";

interface RouteContext {
  params: Promise<{ id: string; itemId: string }>;
}

// DELETE /api/events/[id]/items/[itemId] - Delete item from event
export async function DELETE(request: Request, context: RouteContext) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: eventId, itemId } = await context.params;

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

    // Check item exists and belongs to event
    const item = await db.item.findUnique({
      where: { id: itemId },
      select: { eventId: true },
    });

    if (!item || item.eventId !== eventId) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    // Delete item (cascades to claims)
    await db.item.delete({
      where: { id: itemId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting item:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
