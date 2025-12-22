import { auth } from "@clerk/nextjs/server";
import { redirect } from "@/i18n/navigation";
import { db } from "@/lib/db";
import { EventList } from "@/components/dashboard/event-list";
import { setRequestLocale } from "next-intl/server";
import { useTranslations } from "next-intl";
import { use } from "react";

type Props = {
  params: Promise<{ locale: string }>;
};

export default function DashboardPage({ params }: Props) {
  const { locale } = use(params);
  setRequestLocale(locale);

  const t = useTranslations("Dashboard");

  // Fetch events synchronously using the db singleton
  const authResult = use(auth());
  const userId = authResult.userId;

  if (!userId) {
    redirect({ href: "/sign-in", locale });
    return null; // TypeScript needs this to understand the branch ends here
  }

  const events = use(
    db.event.findMany({
      where: { hostId: userId },
      include: {
        rsvps: true,
      },
      orderBy: { dateTime: "asc" },
    })
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t("title")}</h1>
        <p className="text-muted-foreground mt-1">{t("subtitle")}</p>
      </div>

      <EventList events={events} />
    </div>
  );
}
