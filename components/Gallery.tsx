"use client";
/* eslint-disable @next/next/no-img-element -- Cloudinary already resizes and optimizes. */

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { Media } from "@/lib/content";
import { sized, videoPoster } from "@/lib/images";

const SPRING = { type: "spring", stiffness: 300, damping: 32 } as const;

// Photos open in a lightbox that springs out of the thumbnail (shared layoutId).
export default function Gallery({ items, idPrefix = "g" }: { items: Media[]; idPrefix?: string }) {
  const [open, setOpen] = useState<Media | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => { setOpen(null); opener.current?.focus(); };

  return (
    <>
      <div className="gallery">
        {items.map((item) => (
          <figure key={item.id}>
            {item.kind === "video" ? (
              <video controls preload="none" poster={videoPoster(item.url)} src={item.url} />
            ) : (
              <button
                type="button"
                className="gallery-open"
                onClick={(e) => { opener.current = e.currentTarget; setOpen(item); }}
                aria-label={`Open ${item.caption || "gala photo"}`}
              >
                <motion.img
                  layoutId={`${idPrefix}-${item.id}`}
                  transition={SPRING}
                  className="photo"
                  src={sized(item.url, 700)}
                  alt={item.caption || "Gala photo"}
                  loading="lazy"
                />
              </button>
            )}
            {item.caption && <figcaption>{item.caption}</figcaption>}
          </figure>
        ))}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            className="lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={open.caption || "Gala photo"}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
          >
            <motion.img
              layoutId={`${idPrefix}-${open.id}`}
              transition={SPRING}
              src={sized(open.url, 2000)}
              alt={open.caption || "Gala photo"}
              onClick={(e) => e.stopPropagation()}
            />
            <div className="lightbox-bar" onClick={(e) => e.stopPropagation()}>
              {open.caption && <p>{open.caption}</p>}
              <a href={sized(open.url, 2000)} target="_blank" rel="noopener noreferrer">Full size</a>
              <button ref={closeBtn} type="button" className="button button-small" onClick={close}>Close</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
