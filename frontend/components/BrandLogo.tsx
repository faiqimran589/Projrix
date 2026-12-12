import React from "react";
import { APP_NAME } from "@/lib/constants";

interface BrandLogoProps {
  dark?: boolean;
  showIcon?: boolean;
  className?: string;
}

export function BrandLogo({ dark = false, showIcon = true, className = "" }: BrandLogoProps) {
  const nameWithoutDot = APP_NAME.endsWith(".") ? APP_NAME.slice(0, -1) : APP_NAME;
  const hasDot = APP_NAME.endsWith(".");

  return (
    <span className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      {showIcon && (
        <svg
          viewBox="0 0 64 64"
          className="w-7 h-7 shrink-0"
          aria-hidden="true"
        >
          {/* Outer isometric hexagon shell */}
          <polygon
            points="32,4 56,18 56,46 32,60 8,46 8,18"
            fill={dark ? "#F5F1E9" : "#171717"}
          />
          {/* Cutout gap on top-right */}
          <polygon
            points="32,4 44,11 32,25 32,4"
            fill={dark ? "#171717" : "#F5F1E9"}
          />
          {/* Inner ivory spacing hexagon */}
          <polygon
            points="32,16 46,24 46,40 32,48 18,40 18,24"
            fill={dark ? "#171717" : "#F5F1E9"}
          />
          {/* Inner Deep Maroon 3-face cube */}
          <polygon points="32,19 43,25.5 32,32 21,25.5" fill="#741F35" />
          <polygon points="21,27 31,32.8 31,45 21,39" fill="#741F35" />
          <polygon points="43,27 33,32.8 33,45 43,39" fill="#600F27" />
        </svg>
      )}
      <span
        className={`font-brand text-brand-wordmark tracking-tight ${
          dark ? "text-pure-white" : "text-on-surface"
        }`}
      >
        {nameWithoutDot}
        {hasDot && <span className="text-primary">.</span>}
      </span>
    </span>
  );
}
