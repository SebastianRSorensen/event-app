"use client";

import { useState } from "react";
import { Check, Link } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useTranslations } from "next-intl";

interface CopyLinkButtonProps {
  publicId: string;
}

export function CopyLinkButton({ publicId }: CopyLinkButtonProps) {
  const t = useTranslations("Event.share");
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const url = `${window.location.origin}/e/${publicId}`;

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.info(t("copySuccess"), {
        description: t("copySuccessDescription"),
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(t("copyError"), {
        description: t("copyErrorDescription"),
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
          {t("copied")}
        </>
      ) : (
        <>
          <Link className="h-4 w-4" />
          {t("copyButton")}
        </>
      )}
    </Button>
  );
}
