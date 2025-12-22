"use client";

import { useState } from "react";
import { Check, Link } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface CopyLinkButtonProps {
  publicId: string;
}

export function CopyLinkButton({ publicId }: CopyLinkButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const url = `${window.location.origin}/e/${publicId}`;

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.info("Link copied!", {
        description: "The event link is now in your clipboard.",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy", {
        description: "Please copy the link manually.",
      });
    }
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleCopy}
      className="gap-2"
    >
      {copied ? (
        <>
          <Check className="h-4 w-4" />
          Copied!
        </>
      ) : (
        <>
          <Link className="h-4 w-4" />
          Copy Share Link
        </>
      )}
    </Button>
  );
}
