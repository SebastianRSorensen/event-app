import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import {
  CalendarHeart,
  Users,
  ListChecks,
  Share2,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

// SSG: Static landing page
export const dynamic = "force-static";

type Props = {
  params: Promise<{ locale: string }>;
};

export default function LandingPage({ params }: Props) {
  const { locale } = use(params);
  setRequestLocale(locale);

  const t = useTranslations("Landing");
  const tNav = useTranslations("Navigation");
  const tCommon = useTranslations("Common");

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b bg-background/80 backdrop-blur-md">
        <div className="mx-auto max-w-6xl flex h-16 items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <CalendarHeart className="h-6 w-6 text-primary" />
            <span className="hidden sm:inline">{tCommon("appName")}</span>
          </Link>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/sign-in">{tNav("signIn")}</Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/sign-up">{tNav("getStarted")}</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 sm:pt-40 sm:pb-32 overflow-hidden">
        {/* Decorative background */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-violet-300/20 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-br from-violet-100/30 to-transparent rounded-full blur-3xl" />
        </div>

        <div className="mx-auto max-w-4xl px-4 sm:px-6 text-center">
          <Badge
            variant="secondary"
            className="mb-6 gap-1.5 text-sm font-medium"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {t("hero.title")}
          </Badge>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6 bg-gradient-to-br from-foreground via-foreground to-primary bg-clip-text">
            {t("hero.subtitle")}
          </h1>

          <p className="text-lg sm:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
            {t("hero.description")}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="text-base gap-2" asChild>
              <Link href="/sign-up">
                {t("hero.cta")}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="text-base" asChild>
              <Link href="/sign-in">{t("hero.signIn")}</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 sm:py-32 border-t bg-muted/30">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              {t("features.title")}
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {t("features.subtitle")}
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {/* Feature 1 */}
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-primary/10 rounded-2xl transform group-hover:scale-105 transition-transform duration-300" />
              <div className="relative p-8 text-center">
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 text-primary mb-6">
                  <Share2 className="h-7 w-7" />
                </div>
                <h3 className="text-xl font-semibold mb-3">
                  {t("features.share.title")}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {t("features.share.description")}
                </p>
              </div>
            </div>

            {/* Feature 2 */}
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-emerald-500/10 rounded-2xl transform group-hover:scale-105 transition-transform duration-300" />
              <div className="relative p-8 text-center">
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mb-6">
                  <Users className="h-7 w-7" />
                </div>
                <h3 className="text-xl font-semibold mb-3">
                  {t("features.rsvp.title")}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {t("features.rsvp.description")}
                </p>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-amber-500/10 rounded-2xl transform group-hover:scale-105 transition-transform duration-300" />
              <div className="relative p-8 text-center">
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 mb-6">
                  <ListChecks className="h-7 w-7" />
                </div>
                <h3 className="text-xl font-semibold mb-3">
                  {t("features.potluck.title")}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {t("features.potluck.description")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof / Trust */}
      <section className="py-20 sm:py-24 border-t">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 text-center">
          <div className="inline-flex items-center justify-center gap-3 mb-8">
            <div className="flex -space-x-3">
              {["violet", "emerald", "amber", "rose", "sky"].map((color, i) => (
                <div
                  key={i}
                  className={`h-10 w-10 rounded-full border-2 border-background flex items-center justify-center text-xs font-medium
                    ${color === "violet" ? "bg-violet-100 text-violet-700" : ""}
                    ${color === "emerald" ? "bg-emerald-100 text-emerald-700" : ""}
                    ${color === "amber" ? "bg-amber-100 text-amber-700" : ""}
                    ${color === "rose" ? "bg-rose-100 text-rose-700" : ""}
                    ${color === "sky" ? "bg-sky-100 text-sky-700" : ""}
                  `}
                >
                  {["JD", "SK", "AM", "LW", "TC"][i]}
                </div>
              ))}
            </div>
          </div>

          <blockquote className="text-2xl sm:text-3xl font-medium mb-6 text-foreground/90">
            &ldquo;{t("testimonial.quote")}&rdquo;
          </blockquote>

          <p className="text-muted-foreground">
            {t("testimonial.attribution")}
          </p>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 sm:py-24 border-t bg-gradient-to-br from-primary/5 via-background to-violet-100/30 dark:to-violet-900/10">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-6">
            {t("cta.title")}
          </h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto">
            {t("cta.description")}
          </p>
          <Button size="lg" className="text-base gap-2" asChild>
            <Link href="/sign-up">
              <CalendarHeart className="h-5 w-5" />
              {t("cta.button")}
            </Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-muted-foreground">
              <CalendarHeart className="h-5 w-5 text-primary" />
              <span className="font-medium">{tCommon("appName")}</span>
            </div>
            <p className="text-sm text-muted-foreground">
              {t("footer.tagline")}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
