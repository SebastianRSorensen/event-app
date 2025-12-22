import { SignIn } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "@/i18n/navigation";
import { setRequestLocale } from "next-intl/server";

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function SignInPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  // Check if already authenticated - must await in server component
  const { userId } = await auth();
  if (userId) {
    redirect({ href: "/dashboard", locale });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-violet-50 to-white dark:from-violet-950/20 dark:to-background">
      <SignIn
        fallbackRedirectUrl={`/${locale}/dashboard`}
        signUpFallbackRedirectUrl={`/${locale}/dashboard`}
        appearance={{
          elements: {
            formButtonPrimary:
              "bg-primary hover:bg-primary/90 text-primary-foreground",
            card: "shadow-lg",
            headerTitle: "text-foreground",
            headerSubtitle: "text-muted-foreground",
          },
        }}
      />
    </div>
  );
}
