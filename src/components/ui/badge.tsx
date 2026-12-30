import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type BadgeTone = "neutral" | "accent" | "hint" | "success" | "danger" | "outline";

const toneClasses: Record<BadgeTone, string> = {
  neutral: "bg-surface-subtle text-ink-muted border border-border",
  accent: "bg-accent-soft text-accent border border-accent/20",
  hint: "bg-hint-soft text-hint border border-hint/20",
  success: "bg-success-soft text-success border border-success/20",
  danger: "bg-danger-soft text-danger border border-danger/20",
  outline: "bg-transparent text-ink-muted border border-border-strong",
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

export function Badge({ className, tone = "neutral", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium tracking-tight",
        toneClasses[tone],
        className,
      )}
      {...props}
    />
  );
}
