"use client";

import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DateTimePicker } from "@/components/ui/date-time-picker";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { toast } from "sonner";
import {
  createEventSchema,
  type CreateEventInput,
} from "@/lib/validations/event";
import { useTranslations } from "next-intl";
import type { Event } from "@prisma/client";

interface EventFormProps {
  defaultValues?: Partial<Event>;
  eventId?: string;
}

export function EventForm({ defaultValues, eventId }: EventFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const isEditing = !!eventId;

  const t = useTranslations("Event");
  const tCommon = useTranslations("Common");

  // Convert DateTime to local datetime-local format for input
  const formatDateTimeForInput = (date?: Date | string | null) => {
    if (!date) return "";
    const d = new Date(date);
    const offset = d.getTimezoneOffset();
    const localDate = new Date(d.getTime() - offset * 60 * 1000);
    return localDate.toISOString().slice(0, 16);
  };

  const form = useForm<CreateEventInput>({
    resolver: zodResolver(createEventSchema),
    defaultValues: {
      title: defaultValues?.title || "",
      description: defaultValues?.description || "",
      dateTime: formatDateTimeForInput(defaultValues?.dateTime),
      location: defaultValues?.location || "",
    },
  });

  async function onSubmit(data: CreateEventInput) {
    setIsLoading(true);

    try {
      const url = isEditing ? `/api/events/${eventId}` : "/api/events";
      const method = isEditing ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          dateTime: new Date(data.dateTime).toISOString(),
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to save event");
      }

      const event = await response.json();

      toast.success(
        isEditing ? t("edit.success") : t("create.success"),
        {
          description: isEditing
            ? t("edit.successDescription")
            : t("create.successDescription"),
        }
      );

      router.push(`/events/${event.id}`);
      router.refresh();
    } catch (error) {
      toast.error(tCommon("error"), {
        description:
          error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("form.title")}</FormLabel>
              <FormControl>
                <Input placeholder={t("form.titlePlaceholder")} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("form.description")}</FormLabel>
              <FormControl>
                <Textarea
                  placeholder={t("form.descriptionPlaceholder")}
                  rows={4}
                  {...field}
                />
              </FormControl>
              <FormDescription>{t("form.descriptionHint")}</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="dateTime"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("form.dateTime")}</FormLabel>
              <FormControl>
                <DateTimePicker
                  value={field.value}
                  onChange={field.onChange}
                  placeholder={t("form.dateTimePlaceholder")}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="location"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("form.location")}</FormLabel>
              <FormControl>
                <Input placeholder={t("form.locationPlaceholder")} {...field} />
              </FormControl>
              <FormDescription>{t("form.locationHint")}</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            disabled={isLoading}
          >
            {tCommon("cancel")}
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isEditing ? t("form.saveChanges") : t("form.createEvent")}
          </Button>
        </div>
      </form>
    </Form>
  );
}
