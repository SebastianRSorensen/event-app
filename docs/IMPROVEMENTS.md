# Improvements Plan

This document outlines two improvements to the Event Coordinator app.

---

## Improvement 1: Delete Guest Feature

**Goal:** Allow event hosts to delete guests (RSVPs) with proper confirmation and automatic handling of associated item claims.

### User Flow

1. Host views event detail page with guest list
2. Host clicks trash icon on a guest row
3. Confirmation modal appears:
   - Title: "Delete Guest"
   - Message: "Are you sure you want to remove **[Guest Name]** from this event?"
   - If guest has claims: Shows warning about affected items
   - Buttons: "Cancel" (outline) | "Delete [Guest Name]" (destructive)
4. On confirm:
   - Guest RSVP is deleted
   - All associated `ItemClaim` records are deleted
   - Success toast shows summary of removed claims (if any)
5. Page refreshes to reflect changes

### Technical Implementation

#### 1. API Route: `/api/events/[id]/rsvps/[rsvpId]/route.ts`

```
DELETE /api/events/{eventId}/rsvps/{rsvpId}
```

- Authenticate with Clerk
- Verify host owns the event
- Find RSVP by ID, confirm it belongs to event
- Find all `ItemClaim` records where `guestName` matches `rsvp.guestName` (only for YES/MAYBE guests)
- Delete claims first, then delete RSVP
- Note: Only guests with status YES or MAYBE should have claims cleaned up (declined guests unlikely to have claims)
- Return deleted claims summary for UI feedback

**Response:**
```json
{
  "success": true,
  "deletedRsvp": { "guestName": "John" },
  "deletedClaims": [
    { "itemName": "Apple Pie", "quantity": 2 },
    { "itemName": "Carrot Cake", "quantity": 1 }
  ]
}
```

#### 2. New Component: `delete-guest-dialog.tsx`

Location: `/components/event/delete-guest-dialog.tsx`

Props:
- `eventId: string`
- `rsvp: Rsvp` (includes id, guestName, status)
- `guestClaims: ItemClaim[]` (claims by this guest for preview)

Features:
- Uses existing Dialog component pattern
- Shows warning if guest has claims
- Destructive button for confirm action
- Loading state during deletion
- Success toast with claim removal summary

#### 3. Modify: `guest-list.tsx`

- Add trash icon button to each guest row (similar to item-list pattern)
- Render `DeleteGuestDialog` for each guest
- Pass guest's claims for the warning preview

#### 4. Modify: Event Detail Page

- Fetch claims grouped by guest name for preview
- Pass claim data to `GuestList` component

### Files to Create/Modify

| Action | File Path |
|--------|-----------|
| Create | `app/api/events/[id]/rsvps/[rsvpId]/route.ts` |
| Create | `components/event/delete-guest-dialog.tsx` |
| Modify | `components/event/guest-list.tsx` |
| Modify | `app/(dashboard)/events/[id]/page.tsx` |

---

## Improvement 2: Guest Selection Dropdown for Claims

**Goal:** When an unauthenticated guest claims an item, show a dropdown of existing RSVP'd guests instead of a text input. This reduces errors and ensures claims are associated with actual attendees.

### User Flow

1. Guest visits public event page (`/e/[publicId]`)
2. Guest clicks "I'll bring this" on an item
3. Claim dialog shows:
   - **Dropdown** labeled "Your Name" with alphabetically sorted guest names
   - Quantity selector (if item needs more than 1)
4. Guest selects their name from dropdown
5. Claim is created with selected guest name

### Edge Cases

- **No RSVPs yet:** Show message "No guests have RSVP'd yet. Please RSVP first before claiming items."
- **Guest not in list:** They should RSVP first (option to add "RSVP first" link in dialog)

### Technical Implementation

#### 1. Modify: Public Event Page Data Fetching

Location: `app/e/[publicId]/page.tsx`

- Already fetches `rsvps` - no change needed
- Pass RSVP list to `ItemListGuest` component

#### 2. Modify: `ItemListGuest` Component

Location: `components/guest/item-list-guest.tsx`

- Accept new prop: `rsvps: Rsvp[]`
- Pass `rsvps` to each `ClaimItemDialog`

#### 3. Modify: `ClaimItemDialog` Component

Location: `components/guest/claim-item-dialog.tsx`

Changes:
- Accept new prop: `rsvps: Rsvp[]`
- Replace `<Input>` for name with `<Select>` dropdown
- Filter to only show guests with status `YES` or `MAYBE` (declined guests excluded)
- Sort alphabetically by `guestName`
- If no eligible guests (attending/maybe), show message: "No attending guests yet. Please RSVP first."
- Remove manual name input entirely

**UI Changes:**
```tsx
// Before (text input)
<Input
  placeholder="Enter your name"
  value={name}
  onChange={(e) => setName(e.target.value)}
/>

// After (dropdown)
<Select value={name} onValueChange={setName}>
  <SelectTrigger>
    <SelectValue placeholder="Select your name" />
  </SelectTrigger>
  <SelectContent>
    {sortedGuests.map((rsvp) => (
      <SelectItem key={rsvp.id} value={rsvp.guestName}>
        {rsvp.guestName}
      </SelectItem>
    ))}
  </SelectContent>
</Select>
```

### Files to Modify

| Action | File Path |
|--------|-----------|
| Modify | `app/e/[publicId]/page.tsx` (pass rsvps to ItemListGuest) |
| Modify | `components/guest/item-list-guest.tsx` (accept and pass rsvps) |
| Modify | `components/guest/claim-item-dialog.tsx` (replace input with select) |

---

## Implementation Order

1. **Improvement 2** (Guest Dropdown) - Simpler, fewer files, no new API route
2. **Improvement 1** (Delete Guest) - More complex, new API route, cascade logic

---

## Design Considerations

- Both improvements use existing shadcn/ui components (Dialog, Select, Button)
- Follow existing patterns from `delete-item-button.tsx` and `claim-item-dialog.tsx`
- Use toast notifications for success/error feedback
- Maintain mobile-friendly touch targets (44px)
- Follow WCAG AA accessibility standards
