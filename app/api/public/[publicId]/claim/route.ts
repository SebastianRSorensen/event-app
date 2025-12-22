import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { claimSchema, unclaimSchema } from "@/lib/validations/rsvp";
import { z } from "zod";

interface RouteContext {
  params: Promise<{ publicId: string }>;
}

// POST /api/public/[publicId]/claim - Claim an item (public)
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
    const validated = claimSchema.parse(body);

    // Check item exists and belongs to this event
    const item = await db.item.findUnique({
      where: { id: validated.itemId },
      include: { claims: true },
    });

    if (!item || item.eventId !== event.id) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    // Calculate remaining quantity
    const totalClaimed = item.claims.reduce((sum, c) => sum + c.quantity, 0);
    const remaining = item.quantityNeeded - totalClaimed;

    if (validated.quantity > remaining) {
      return NextResponse.json(
        { error: `Only ${remaining} remaining. Cannot claim ${validated.quantity}.` },
        { status: 400 }
      );
    }

    // Create claim
    const claim = await db.itemClaim.create({
      data: {
        itemId: validated.itemId,
        guestName: validated.guestName,
        quantity: validated.quantity,
      },
    });

    return NextResponse.json(claim, { status: 201 });
  } catch (error) {
    console.error("Error creating claim:", error);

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

// DELETE /api/public/[publicId]/claim - Remove a claim (public)
export async function DELETE(request: Request, context: RouteContext) {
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
    const validated = unclaimSchema.parse(body);

    // Find claim and verify it belongs to this event
    const claim = await db.itemClaim.findUnique({
      where: { id: validated.claimId },
      include: { item: { select: { eventId: true } } },
    });

    if (!claim || claim.item.eventId !== event.id) {
      return NextResponse.json({ error: "Claim not found" }, { status: 404 });
    }

    // Verify the guest name matches (simple identity check)
    if (claim.guestName !== validated.guestName) {
      return NextResponse.json(
        { error: "You can only remove your own claims" },
        { status: 403 }
      );
    }

    // If quantity is specified and less than the claim's quantity, reduce it
    const quantityToRemove = validated.quantity ?? claim.quantity;

    if (quantityToRemove > claim.quantity) {
      return NextResponse.json(
        { error: `Cannot remove ${quantityToRemove}. Claim only has ${claim.quantity}.` },
        { status: 400 }
      );
    }

    if (quantityToRemove >= claim.quantity) {
      // Remove the entire claim
      await db.itemClaim.delete({
        where: { id: validated.claimId },
      });
    } else {
      // Reduce the claim quantity
      await db.itemClaim.update({
        where: { id: validated.claimId },
        data: { quantity: claim.quantity - quantityToRemove },
      });
    }

    return NextResponse.json({ success: true, removed: quantityToRemove });
  } catch (error) {
    console.error("Error removing claim:", error);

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
