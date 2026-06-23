"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

// Share = copy the page's URL. The icon flips to a check for a beat as feedback
// (same pattern as the modals' COPY buttons).
export const ShareLinkButton = ({
  path,
  ariaLabel = "Copy link",
  className,
  size = 17,
}: {
  path: string;
  ariaLabel?: string;
  className: string;
  size?: number;
}) => {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard?.writeText(`${window.location.origin}${path}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <button type="button" aria-label={ariaLabel} onClick={copy} className={className}>
      {copied ? (
        <Check size={size} aria-hidden className="text-success" />
      ) : (
        <Share2 size={size} aria-hidden />
      )}
    </button>
  );
};
