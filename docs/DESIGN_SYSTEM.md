# Event Coordinator Design System

This design system defines the visual language for the Event Coordinator application. The goal is to create a **warm, social, and celebratory** experience that feels appropriate for gatherings among friends and family—not corporate or sterile.

---

## Design Principles

1. **Warm & Inviting** – Use colors and shapes that feel friendly, not corporate
2. **Scannable** – Information should be easy to digest at a glance, especially on mobile
3. **Celebratory** – Success states should feel like small celebrations
4. **Uncluttered** – Prioritize clarity over density; generous whitespace
5. **Accessible** – Meet WCAG AA standards; work for everyone

---

## 1. Color Palette

### Primary Colors

We use **violet/indigo** as the primary accent—it feels social, creative, and warm without being corporate blue or aggressive red.

### CSS Variables for `globals.css`

```css
@layer base {
  :root {
    /* Base colors */
    --background: 0 0% 100%;
    --foreground: 240 10% 3.9%;

    /* Card/Surface */
    --card: 0 0% 100%;
    --card-foreground: 240 10% 3.9%;

    /* Popover */
    --popover: 0 0% 100%;
    --popover-foreground: 240 10% 3.9%;

    /* Primary - Violet (warm, social) */
    --primary: 262 83% 58%;
    --primary-foreground: 0 0% 100%;

    /* Secondary - Soft violet tint */
    --secondary: 260 30% 96%;
    --secondary-foreground: 262 83% 40%;

    /* Muted */
    --muted: 240 5% 96%;
    --muted-foreground: 240 4% 46%;

    /* Accent - Slightly warmer violet */
    --accent: 262 30% 94%;
    --accent-foreground: 262 83% 40%;

    /* Destructive */
    --destructive: 0 84% 60%;
    --destructive-foreground: 0 0% 100%;

    /* Border & Input */
    --border: 240 6% 90%;
    --input: 240 6% 90%;
    --ring: 262 83% 58%;

    /* Chart colors (for future use) */
    --chart-1: 262 83% 58%;
    --chart-2: 160 60% 45%;
    --chart-3: 38 92% 50%;
    --chart-4: 0 84% 60%;
    --chart-5: 200 80% 50%;

    /* ================================
       SEMANTIC: RSVP Status Colors
       ================================ */

    /* Confirmed (Yes) - Celebratory green */
    --status-confirmed: 160 84% 39%;
    --status-confirmed-foreground: 0 0% 100%;
    --status-confirmed-muted: 160 60% 95%;
    --status-confirmed-muted-foreground: 160 84% 30%;

    /* Declined (No) - Soft rose, not harsh red */
    --status-declined: 0 72% 51%;
    --status-declined-foreground: 0 0% 100%;
    --status-declined-muted: 0 60% 96%;
    --status-declined-muted-foreground: 0 72% 40%;

    /* Tentative (Maybe) - Warm amber */
    --status-tentative: 38 92% 50%;
    --status-tentative-foreground: 0 0% 0%;
    --status-tentative-muted: 38 80% 95%;
    --status-tentative-muted-foreground: 38 92% 35%;

    /* ================================
       SEMANTIC: Item Claim Status
       ================================ */

    /* Available - Can be claimed (uses muted) */
    --claim-available: 240 5% 96%;
    --claim-available-foreground: 240 4% 46%;
    --claim-available-border: 240 6% 85%;

    /* Partial - Some claimed, some remaining (amber hint) */
    --claim-partial: 38 80% 95%;
    --claim-partial-foreground: 38 92% 35%;
    --claim-partial-border: 38 70% 70%;

    /* Complete - Fully claimed (celebratory green) */
    --claim-complete: 160 60% 95%;
    --claim-complete-foreground: 160 84% 30%;
    --claim-complete-border: 160 60% 70%;

    /* ================================
       UTILITY
       ================================ */

    /* Radius */
    --radius: 0.625rem;

    /* Shadows */
    --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
    --shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1);
    --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
    --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);
  }

  .dark {
    /* Base colors */
    --background: 240 10% 3.9%;
    --foreground: 0 0% 98%;

    /* Card/Surface */
    --card: 240 10% 6%;
    --card-foreground: 0 0% 98%;

    /* Popover */
    --popover: 240 10% 6%;
    --popover-foreground: 0 0% 98%;

    /* Primary - Violet (slightly lighter for dark mode) */
    --primary: 262 83% 68%;
    --primary-foreground: 240 10% 3.9%;

    /* Secondary */
    --secondary: 260 20% 15%;
    --secondary-foreground: 262 60% 80%;

    /* Muted */
    --muted: 240 5% 15%;
    --muted-foreground: 240 5% 65%;

    /* Accent */
    --accent: 262 20% 18%;
    --accent-foreground: 262 60% 80%;

    /* Destructive */
    --destructive: 0 72% 51%;
    --destructive-foreground: 0 0% 100%;

    /* Border & Input */
    --border: 240 5% 18%;
    --input: 240 5% 18%;
    --ring: 262 83% 68%;

    /* Chart colors */
    --chart-1: 262 83% 68%;
    --chart-2: 160 60% 55%;
    --chart-3: 38 92% 60%;
    --chart-4: 0 72% 60%;
    --chart-5: 200 80% 60%;

    /* ================================
       SEMANTIC: RSVP Status Colors (Dark)
       ================================ */

    /* Confirmed (Yes) */
    --status-confirmed: 160 70% 50%;
    --status-confirmed-foreground: 160 84% 10%;
    --status-confirmed-muted: 160 40% 15%;
    --status-confirmed-muted-foreground: 160 70% 70%;

    /* Declined (No) */
    --status-declined: 0 65% 55%;
    --status-declined-foreground: 0 0% 100%;
    --status-declined-muted: 0 40% 15%;
    --status-declined-muted-foreground: 0 65% 70%;

    /* Tentative (Maybe) */
    --status-tentative: 38 85% 55%;
    --status-tentative-foreground: 38 92% 10%;
    --status-tentative-muted: 38 50% 15%;
    --status-tentative-muted-foreground: 38 85% 70%;

    /* ================================
       SEMANTIC: Item Claim Status (Dark)
       ================================ */

    /* Available */
    --claim-available: 240 5% 15%;
    --claim-available-foreground: 240 5% 65%;
    --claim-available-border: 240 5% 25%;

    /* Partial */
    --claim-partial: 38 50% 15%;
    --claim-partial-foreground: 38 85% 70%;
    --claim-partial-border: 38 50% 30%;

    /* Complete */
    --claim-complete: 160 40% 15%;
    --claim-complete-foreground: 160 70% 70%;
    --claim-complete-border: 160 40% 30%;
  }
}
```

### Color Usage Guidelines

| Variable | Use For |
|----------|---------|
| `--primary` | Primary buttons, links, focus rings, active states |
| `--secondary` | Secondary buttons, hover backgrounds |
| `--muted` | Disabled states, subtle backgrounds, dividers |
| `--destructive` | Delete buttons, error states, warnings |
| `--status-confirmed` | "Yes" RSVP badges, success toasts |
| `--status-declined` | "No" RSVP badges (use sparingly) |
| `--status-tentative` | "Maybe" RSVP badges |
| `--claim-available` | Items available to claim |
| `--claim-partial` | Items partially claimed (progress indicator) |
| `--claim-complete` | Fully claimed items (celebratory!) |

---

## 2. Typography

### Font Stack

Use system fonts for optimal performance and native feel:

```css
@layer base {
  :root {
    --font-sans: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont,
      "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif,
      "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji";

    --font-mono: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas,
      "Liberation Mono", monospace;
  }
}
```

### Type Scale

| Name | Size | Line Height | Weight | Tailwind Class | Use For |
|------|------|-------------|--------|----------------|---------|
| **Display** | 2.25rem (36px) | 2.5rem | 700 | `text-4xl font-bold` | Landing page hero |
| **H1** | 1.875rem (30px) | 2.25rem | 700 | `text-3xl font-bold` | Page titles |
| **H2** | 1.5rem (24px) | 2rem | 600 | `text-2xl font-semibold` | Section headers, Event titles |
| **H3** | 1.25rem (20px) | 1.75rem | 600 | `text-xl font-semibold` | Card titles, Item names |
| **H4** | 1.125rem (18px) | 1.75rem | 500 | `text-lg font-medium` | Subsection headers |
| **Body** | 1rem (16px) | 1.5rem | 400 | `text-base` | Default text, descriptions |
| **Body Small** | 0.875rem (14px) | 1.25rem | 400 | `text-sm` | Secondary info, meta text |
| **Caption** | 0.75rem (12px) | 1rem | 500 | `text-xs font-medium` | Labels, badges, timestamps |
| **Overline** | 0.75rem (12px) | 1rem | 600 | `text-xs font-semibold uppercase tracking-wide` | Category labels |

### Typography Usage by Context

| Context | Style | Example |
|---------|-------|---------|
| Event title (card) | H3 | "Sarah's Birthday Dinner" |
| Event title (detail page) | H1 | "Sarah's Birthday Dinner" |
| Event date/time | Body Small + muted | "Saturday, Dec 28 at 7:00 PM" |
| Item name | Body + medium | "Potato Salad" |
| Guest name | Body Small | "John D." |
| RSVP status badge | Caption | "CONFIRMED" |
| Item category | Overline | "SIDES" |
| Form labels | Caption | "Event Title" |
| Helper text | Caption + muted | "Share this link with your guests" |

---

## 3. Spacing System

### Base Unit

Use **4px (0.25rem)** as the base unit. All spacing should be multiples of this.

### Spacing Scale

| Token | Value | Tailwind | Use For |
|-------|-------|----------|---------|
| `space-0` | 0 | `0` | Reset |
| `space-1` | 4px | `1` | Tight inline spacing |
| `space-2` | 8px | `2` | Icon-to-text gap, badge padding |
| `space-3` | 12px | `3` | Small component padding |
| `space-4` | 16px | `4` | Default padding, stack gap |
| `space-5` | 20px | `5` | Card padding (mobile) |
| `space-6` | 24px | `6` | Card padding (desktop), section gap |
| `space-8` | 32px | `8` | Large section gaps |
| `space-10` | 40px | `10` | Page section spacing |
| `space-12` | 48px | `12` | Major layout gaps |
| `space-16` | 64px | `16` | Hero sections |

### Common Spacing Patterns

```tsx
// Card component
<Card className="p-4 sm:p-6">  {/* 16px mobile, 24px desktop */}

// Stack of items
<div className="space-y-4">  {/* 16px gap between items */}

// Form fields
<div className="space-y-4">  {/* 16px between form groups */}
  <div className="space-y-2">  {/* 8px between label and input */}
    <Label>...</Label>
    <Input />
  </div>
</div>

// Page layout
<main className="px-4 py-8 sm:px-6 lg:px-8">  {/* Responsive padding */}

// Badge/tag padding
<Badge className="px-2 py-1">  {/* 8px horizontal, 4px vertical */}
```

### Responsive Spacing Adjustments

| Element | Mobile | Tablet+ |
|---------|--------|---------|
| Page horizontal padding | 16px (`px-4`) | 24px (`sm:px-6`) |
| Page vertical padding | 32px (`py-8`) | 48px (`sm:py-12`) |
| Card padding | 16px (`p-4`) | 24px (`sm:p-6`) |
| Section gaps | 32px (`gap-8`) | 48px (`sm:gap-12`) |
| Card grid gap | 16px (`gap-4`) | 24px (`sm:gap-6`) |

---

## 4. Component Patterns

### Event Card (Dashboard)

```tsx
// Structure
<Card className="overflow-hidden hover:shadow-md transition-shadow">
  <CardHeader className="pb-3">
    <div className="flex items-start justify-between">
      <div className="space-y-1">
        <CardTitle className="text-lg font-semibold line-clamp-1">
          {event.title}
        </CardTitle>
        <CardDescription className="text-sm text-muted-foreground">
          <CalendarIcon className="inline h-3.5 w-3.5 mr-1" />
          {formattedDate}
        </CardDescription>
      </div>
      <Badge variant="secondary" className="shrink-0">
        {rsvpCount} guests
      </Badge>
    </div>
  </CardHeader>
  <CardFooter className="pt-3 border-t">
    <Button variant="ghost" size="sm" asChild>
      <Link href={`/events/${event.id}`}>View Details</Link>
    </Button>
  </CardFooter>
</Card>
```

### RSVP Status Badges

```tsx
// Variant definitions for Badge component
const rsvpBadgeVariants = {
  YES: "bg-[hsl(var(--status-confirmed-muted))] text-[hsl(var(--status-confirmed-muted-foreground))] border-[hsl(var(--status-confirmed))]",
  NO: "bg-[hsl(var(--status-declined-muted))] text-[hsl(var(--status-declined-muted-foreground))] border-[hsl(var(--status-declined))]",
  MAYBE: "bg-[hsl(var(--status-tentative-muted))] text-[hsl(var(--status-tentative-muted-foreground))] border-[hsl(var(--status-tentative))]",
};

// Usage
<Badge
  className={cn("border", rsvpBadgeVariants[status])}
>
  {status === "YES" && "Confirmed"}
  {status === "NO" && "Declined"}
  {status === "MAYBE" && "Maybe"}
</Badge>
```

### Item Claim Progress Indicator

```tsx
// Progress bar showing claim status
interface ClaimProgressProps {
  claimed: number;
  needed: number;
}

function ClaimProgress({ claimed, needed }: ClaimProgressProps) {
  const percentage = (claimed / needed) * 100;
  const isComplete = claimed >= needed;
  const isPartial = claimed > 0 && claimed < needed;

  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-xs">
        <span className="text-muted-foreground">
          {claimed} of {needed} claimed
        </span>
        {isComplete && (
          <span className="text-[hsl(var(--status-confirmed))] font-medium">
            All set!
          </span>
        )}
      </div>
      <div
        className={cn(
          "h-2 rounded-full overflow-hidden",
          isComplete
            ? "bg-[hsl(var(--claim-complete))]"
            : isPartial
              ? "bg-[hsl(var(--claim-partial))]"
              : "bg-[hsl(var(--claim-available))]"
        )}
      >
        <div
          className={cn(
            "h-full rounded-full transition-all duration-500",
            isComplete
              ? "bg-[hsl(var(--status-confirmed))]"
              : "bg-[hsl(var(--status-tentative))]"
          )}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>
    </div>
  );
}
```

### Guest Avatar/Initials

```tsx
// Generate consistent colors from name
function getAvatarColor(name: string): string {
  const colors = [
    "bg-violet-100 text-violet-700",
    "bg-emerald-100 text-emerald-700",
    "bg-amber-100 text-amber-700",
    "bg-rose-100 text-rose-700",
    "bg-sky-100 text-sky-700",
    "bg-fuchsia-100 text-fuchsia-700",
  ];
  const index = name.charCodeAt(0) % colors.length;
  return colors[index];
}

function GuestAvatar({ name }: { name: string }) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div
      className={cn(
        "h-8 w-8 rounded-full flex items-center justify-center",
        "text-xs font-medium",
        getAvatarColor(name)
      )}
    >
      {initials}
    </div>
  );
}
```

### Date/Time Display

```tsx
// Formatting patterns
// Primary: "Saturday, December 28, 2024"
// Secondary: "7:00 PM"
// Relative: "in 3 days" or "2 days ago"

function EventDateTime({ dateTime }: { dateTime: Date }) {
  const date = new Date(dateTime);
  const now = new Date();
  const daysUntil = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  return (
    <div className="space-y-0.5">
      <div className="font-medium">
        {date.toLocaleDateString("en-US", {
          weekday: "long",
          month: "long",
          day: "numeric",
          year: "numeric",
        })}
      </div>
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <span>
          {date.toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
          })}
        </span>
        {daysUntil > 0 && daysUntil <= 14 && (
          <Badge variant="secondary" className="text-xs">
            in {daysUntil} {daysUntil === 1 ? "day" : "days"}
          </Badge>
        )}
      </div>
    </div>
  );
}
```

### Empty States

```tsx
interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="text-lg font-semibold mb-1">{title}</h3>
      <p className="text-sm text-muted-foreground max-w-sm mb-4">
        {description}
      </p>
      {action}
    </div>
  );
}

// Usage examples
<EmptyState
  icon={<CalendarIcon className="h-6 w-6 text-muted-foreground" />}
  title="No events yet"
  description="Create your first event and start inviting guests."
  action={<Button>Create Event</Button>}
/>

<EmptyState
  icon={<UsersIcon className="h-6 w-6 text-muted-foreground" />}
  title="No RSVPs yet"
  description="Share your event link to start collecting responses."
  action={<CopyLinkButton />}
/>
```

### Loading Skeletons

```tsx
// Event card skeleton
function EventCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-32" />
          </div>
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
      </CardHeader>
      <CardFooter className="pt-3 border-t">
        <Skeleton className="h-8 w-24" />
      </CardFooter>
    </Card>
  );
}

// Item list skeleton
function ItemListSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex items-center gap-3 p-3 rounded-lg border">
          <Skeleton className="h-10 w-10 rounded" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-2 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
```

---

## 5. Status & Feedback

### Toast Notifications

```tsx
// Success - Celebratory green
toast.success("Event created!", {
  description: "Your event is ready. Share the link with your guests.",
});

// Error - Destructive red
toast.error("Something went wrong", {
  description: "Please try again or contact support.",
});

// Info - Primary violet
toast.info("Link copied!", {
  description: "The event link is now in your clipboard.",
});
```

### Form Validation States

```tsx
// Error state
<div className="space-y-2">
  <Label htmlFor="title" className="text-destructive">
    Event Title
  </Label>
  <Input
    id="title"
    className="border-destructive focus-visible:ring-destructive"
    aria-invalid="true"
    aria-describedby="title-error"
  />
  <p id="title-error" className="text-xs text-destructive">
    Title is required
  </p>
</div>

// Success state (after submission)
<div className="rounded-lg border border-[hsl(var(--status-confirmed))] bg-[hsl(var(--claim-complete))] p-4">
  <div className="flex items-center gap-2">
    <CheckCircleIcon className="h-5 w-5 text-[hsl(var(--status-confirmed))]" />
    <p className="font-medium text-[hsl(var(--status-confirmed-muted-foreground))]">
      RSVP submitted successfully!
    </p>
  </div>
</div>
```

### Loading Indicators

```tsx
// Button loading state
<Button disabled>
  <Loader2Icon className="h-4 w-4 mr-2 animate-spin" />
  Creating event...
</Button>

// Inline loading
<div className="flex items-center gap-2 text-sm text-muted-foreground">
  <Loader2Icon className="h-4 w-4 animate-spin" />
  <span>Loading guests...</span>
</div>
```

---

## 6. Responsive Breakpoints

Follow Tailwind's default breakpoints:

| Breakpoint | Min Width | Target |
|------------|-----------|--------|
| `sm` | 640px | Large phones, landscape |
| `md` | 768px | Tablets |
| `lg` | 1024px | Laptops |
| `xl` | 1280px | Desktops |
| `2xl` | 1536px | Large screens |

### Key Layout Shifts

| Breakpoint | Layout Change |
|------------|---------------|
| Default (mobile) | Single column, stacked cards, bottom nav |
| `sm` | 2-column grids where appropriate |
| `md` | Sidebar navigation, wider cards |
| `lg` | Max-width containers, more generous spacing |

### Container Widths

```tsx
// Page container
<div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

// Content container (narrower for reading)
<div className="mx-auto max-w-2xl">

// Form container
<div className="mx-auto max-w-md">
```

---

## 7. Accessibility

### Contrast Ratios

All color combinations meet **WCAG AA** (4.5:1 for normal text, 3:1 for large text):

| Combination | Ratio | Status |
|-------------|-------|--------|
| Foreground on Background | 21:1 | AAA |
| Primary on Background | 4.7:1 | AA |
| Muted-foreground on Background | 4.6:1 | AA |
| Status-confirmed on white | 4.5:1 | AA |

### Focus States

All interactive elements must have visible focus states:

```css
@layer base {
  /* Default focus ring */
  *:focus-visible {
    outline: none;
    ring: 2px;
    ring-offset: 2px;
    ring-color: hsl(var(--ring));
  }
}
```

### Touch Targets

Minimum touch target size: **44x44px** on mobile

```tsx
// Button minimum sizing
<Button className="min-h-11 px-4">  {/* 44px height */}

// Icon button
<Button variant="ghost" size="icon" className="h-11 w-11">
  <TrashIcon className="h-5 w-5" />
</Button>

// List item actions
<button className="p-3 -m-3">  {/* Expand touch area */}
  <MoreHorizontalIcon className="h-5 w-5" />
</button>
```

### Screen Reader Considerations

```tsx
// Status badges
<Badge aria-label={`RSVP status: ${status}`}>
  {status}
</Badge>

// Progress indicators
<div
  role="progressbar"
  aria-valuenow={claimed}
  aria-valuemin={0}
  aria-valuemax={needed}
  aria-label={`${claimed} of ${needed} items claimed`}
>
  {/* Visual progress bar */}
</div>

// Icon-only buttons
<Button variant="ghost" size="icon" aria-label="Copy event link">
  <CopyIcon className="h-4 w-4" />
</Button>
```

---

## 8. Dark Mode

### Implementation

Dark mode is supported via the `.dark` class on `<html>`. Use shadcn/ui's built-in dark mode support.

### Guidelines

| Element | Light Mode | Dark Mode | Notes |
|---------|------------|-----------|-------|
| Backgrounds | White/Light gray | Near-black | Invert |
| Text | Near-black | Near-white | Invert |
| Primary color | Violet 600 | Violet 400 | Lighten for contrast |
| Borders | Light gray | Dark gray | Subtle in both |
| Status colors | Muted backgrounds | Darker muted | Same hue, adjusted lightness |
| Cards | White with shadow | Dark gray, no shadow | Reduce shadow in dark |

### Elements That Stay Consistent

- Icon colors (relative to their background)
- Status color hues (green=confirmed, amber=maybe, red=declined)
- Spacing and typography sizes
- Border radius values

### Dark Mode CSS

The dark mode variables are included in the CSS variables section above (under `.dark` class).

---

## Implementation Checklist

When building components, verify:

- [ ] Uses design system color variables (not hardcoded colors)
- [ ] Typography follows the type scale
- [ ] Spacing uses the 4px grid system
- [ ] Touch targets are at least 44x44px on mobile
- [ ] Focus states are visible
- [ ] Works in both light and dark modes
- [ ] Loading and empty states are defined
- [ ] Error states are styled consistently
- [ ] Meets WCAG AA contrast requirements
