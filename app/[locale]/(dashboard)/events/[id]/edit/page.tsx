import { auth } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";
import { redirect } from "@/i18n/navigation";
import { db } from "@/lib/db";
import { EventForm } from "@/components/event/event-form";
import { setRequestLocale } from "next-intl/server";
import { useTranslations } from "next-intl";
import { use } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface EditEventPageProps {
  params: Promise<{ id: string; locale: string }>;
}

export default function EditEventPage({ params }: EditEventPageProps) {
  const { id, locale } = use(params);
  setRequestLocale(locale);

  const t = useTranslations("Event.edit");

  const { userId } = use(auth());

  if (!userId) {
    redirect({ href: "/sign-in", locale });
  }

  const event = use(
    db.event.findUnique({
      where: { id },
    })
  );

  if (!event) {
    notFound();
  }

  // Verify ownership
  if (event.hostId !== userId) {
    redirect({ href: "/dashboard", locale });
  }

  return (
    <div className="mx-auto max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">{t("title")}</CardTitle>
          <CardDescription>{t("description")}</CardDescription>
        </CardHeader>
        <CardContent>
          <EventForm defaultValues={event} eventId={event.id} />
        </CardContent>
      </Card>
    </div>
  );
}
