import { NextResponse } from "next/server";
import { db } from "@/lib/db";

interface RouteContext {
  params: Promise<{ publicId: string }>;
}

// GET /api/public/[publicId] - Get event details for guests (public)
export async function GET(request: Request, context: RouteContext) {
  try {
    const { publicId } = await context.params;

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
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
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

    return NextResponse.json({
      ...event,
      items: itemsWithRemaining,
      guestSummary,
    });
  } catch (error) {
    console.error("Error fetching public event:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
