"use client";

import { useState } from "react";

type RaffleWidgetProps = {
  // Add typed props coming from the server component
  // initialRaffle?: Raffle;
};

export default function RaffleWidget(props: RaffleWidgetProps) {
  const [selectedLevel, setSelectedLevel] = useState<0 | 1 | 2 | 3 | null>(
    null
  );

  return (
    <section className="space-y-4">
      <header className="space-y-1">
        <h2 className="text-xl font-semibold tracking-tight">
          Play Cascade Raffle
        </h2>
        <p className="text-sm text-muted-foreground">
          Select a level to buy or resell according to the FIFO path rules.
        </p>
      </header>

      <div className="flex gap-2">
        {[0, 1, 2, 3].map((level) => (
          <button
            key={level}
            type="button"
            onClick={() => setSelectedLevel(level as 0 | 1 | 2 | 3)}
            className="rounded-md border px-3 py-2 text-sm"
          >
            Level {level}
          </button>
        ))}
      </div>

      {selectedLevel !== null && (
        <p className="text-sm">
          Selected level: <strong>L{selectedLevel}</strong>
        </p>
      )}
    </section>
  );
}
