import { auth } from "@clerk/nextjs/server";
import { redirect } from "@/i18n/navigation";
import { UserButton } from "@clerk/nextjs";
import { Link } from "@/i18n/navigation";
import { CalendarHeart } from "lucide-react";
import { setRequestLocale } from "next-intl/server";
import { useTranslations } from "next-intl";
import { use } from "react";
import { LanguageSwitcher } from "@/components/shared/language-switcher";

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export default function DashboardLayout({ children, params }: Props) {
  const { locale } = use(params);
  setRequestLocale(locale);

  const t = useTranslations("Navigation");
  const tCommon = useTranslations("Common");

  // Check auth
  auth().then(({ userId }) => {
    if (!userId) {
      redirect({ href: "/sign-in", locale });
    }
  });

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 font-semibold text-foreground hover:text-primary transition-colors"
          >
            <CalendarHeart className="h-6 w-6 text-primary" />
            <span className="hidden sm:inline">{tCommon("appName")}</span>
          </Link>

          <nav className="flex items-center gap-4">
            <Link
              href="/dashboard"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              {t("myEvents")}
            </Link>
            <LanguageSwitcher />
            <UserButton
              afterSignOutUrl={`/${locale}`}
              appearance={{
                elements: {
                  avatarBox: "h-9 w-9",
                },
              }}
            />
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
