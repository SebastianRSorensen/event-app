// Server component page template – do NOT add "use client" here.

import type { Metadata } from "next";
import RaffleShell from "@/components/raffle/RaffleShell";

export const metadata: Metadata = {
  title: "Cascade Raffle",
  description: "Play the Cascade Raffle with SSR-first, modern Next.js.",
};

export default async function Page() {
  // Example: server-side data fetching
  // const res = await fetch(`${process.env.API_URL}/raffle`, {
  //   cache: "no-store", // or use revalidate for ISR
  // });
  // const data = await res.json();

  return (
    <RaffleShell
      // raffle={data}
    />
  );
}
