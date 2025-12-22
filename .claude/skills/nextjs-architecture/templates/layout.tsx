// Server component layout – no "use client" here.

import type { ReactNode } from "react";
import "@/styles/globals.css";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground">
        <div className="mx-auto flex min-h-screen max-w-5xl flex-col px-4">
          <header className="flex items-center justify-between py-4">
            <div className="text-lg font-semibold">Cascade Raffle</div>
          </header>

          <main className="flex-1 py-6">{children}</main>
        </div>
      </body>
    </html>
  );
}
