"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

interface VideoModalProps {
  open: boolean;
  onClose: () => void;
  videoId: string;
  startSec?: number | null;
  title?: string | null;
}

/**
 * Privacy-enhanced YouTube embed modal (youtube-nocookie.com).
 * Loaded strictly on demand when the student clicks "Watch Video Explanation".
 */
export function VideoModal({
  open,
  onClose,
  videoId,
  startSec,
  title,
}: VideoModalProps) {
  const params = new URLSearchParams({ rel: "0", modestbranding: "1" });
  if (startSec && startSec > 0) params.set("start", String(Math.floor(startSec)));
  const src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?${params.toString()}`;

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-ink/60 backdrop-blur-xs"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title ?? "Video Explanation"}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 w-full max-w-4xl overflow-hidden rounded-3xl border border-border bg-surface shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
              <h2 className="font-serif text-lg font-medium text-ink">
                {title ?? "Video Explanation"}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close video"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border text-ink-muted hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="aspect-video w-full bg-black">
              <iframe
                src={src}
                title={title ?? "YouTube video explanation"}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
