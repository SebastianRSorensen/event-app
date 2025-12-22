import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { rsvpSchema } from "@/lib/validations/rsvp";
import { z } from "zod";

interface RouteContext {
  params: Promise<{ publicId: string }>;
}

// POST /api/public/[publicId]/rsvp - Create or update RSVP (public)
export async function POST(request: Request, context: RouteContext) {
  try {
    const { publicId } = await context.params;

    // Find event by publicId
    const event = await db.event.findUnique({
      where: { publicId },
      select: { id: true },
    });

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    const body = await request.json();
    const validated = rsvpSchema.parse(body);

    // Upsert primary guest RSVP (registeredBy = null means self-registered)
    const primaryRsvp = await db.rsvp.upsert({
      where: {
        eventId_guestName: {
          eventId: event.id,
          guestName: validated.guestName,
        },
      },
      update: {
        status: validated.status,
        guestCount: 1 + (validated.additionalGuests?.length || 0),
        registeredBy: null, // Primary guest is self-registered
      },
      create: {
        eventId: event.id,
        guestName: validated.guestName,
        status: validated.status,
        guestCount: 1 + (validated.additionalGuests?.length || 0),
        registeredBy: null, // Primary guest is self-registered
      },
    });

    // Create individual RSVPs for additional guests (if any)
    // Link them to the primary guest via registeredBy
    const additionalRsvps = [];
    if (validated.additionalGuests && validated.additionalGuests.length > 0) {
      for (const additionalName of validated.additionalGuests) {
        const trimmedName = additionalName.trim();
        if (trimmedName) {
          const rsvp = await db.rsvp.upsert({
            where: {
              eventId_guestName: {
                eventId: event.id,
                guestName: trimmedName,
              },
            },
            update: {
              status: validated.status,
              guestCount: 1,
              registeredBy: primaryRsvp.id, // Link to who registered them
            },
            create: {
              eventId: event.id,
              guestName: trimmedName,
              status: validated.status,
              guestCount: 1,
              registeredBy: primaryRsvp.id, // Link to who registered them
            },
          });
          additionalRsvps.push(rsvp);
        }
      }
    }

    return NextResponse.json(
      { primary: primaryRsvp, additional: additionalRsvps },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating/updating RSVP:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
