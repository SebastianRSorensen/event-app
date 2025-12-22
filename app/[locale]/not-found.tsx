import { Link } from "@/i18n/navigation";
import { CalendarHeart, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";

export default function NotFound() {
  const t = useTranslations("Errors");
  const tNav = useTranslations("Navigation");

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
      <div className="text-center space-y-6 max-w-md">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-muted">
          <CalendarHeart className="h-8 w-8 text-muted-foreground" />
        </div>

        <div className="space-y-2">
          <h1 className="text-4xl font-bold">{t("notFound")}</h1>
          <p className="text-muted-foreground">{t("eventNotFound")}</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button asChild>
            <Link href="/">
              <Home className="mr-2 h-4 w-4" />
              {tNav("dashboard")}
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/dashboard">{tNav("myEvents")}</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
