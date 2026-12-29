import { cn } from "@/lib/utils";

import { logoEmblem, logoWordmark, STUDIO_FULL_NAME } from "./content";

/** The studio's TJ jester-hat emblem. Decorative by default: pass alt when it stands alone. */
export function JesterMark({ className, alt = "" }: { className?: string; alt?: string }) {
  return (
    <img
      src={logoEmblem}
      alt={alt}
      aria-hidden={alt === "" ? true : undefined}
      width={480}
      height={444}
      className={cn("size-8 object-contain", className)}
    />
  );
}

/**
 * Emblem with the studio name beside it, sized for the top bar. With `dockable`, both parts
 * start hidden and useLogoDock reveals them as the hero logo arrives.
 */
export function Wordmark({ className, dockable = false }: { className?: string; dockable?: boolean }) {
  const hidden = dockable ? { opacity: 0 } : undefined;
  return (
    <span className={cn("flex items-center gap-3", className)}>
      <span data-nav-logo-emblem className="shrink-0" style={hidden}>
        <JesterMark className="size-12" />
      </span>
      <span data-nav-logo-text className="flex flex-col leading-none" style={hidden}>
        <span className="font-display text-xl tracking-wide text-foreground">That Damn Jester</span>
        <span className="mt-0.5 text-[0.58rem] font-bold uppercase tracking-[0.42em] text-primary">
          Entertainment
        </span>
      </span>
    </span>
  );
}

/**
 * The large logo in the hero. It is the full stacked logo with the emblem laid exactly over
 * its jester hat, so the words can fade away while the emblem shrinks into the top bar.
 * The emblem's size and offset are measured from the two logo files.
 */
export function HeroLogo({ className }: { className?: string }) {
  return (
    <div
      data-hero-logo
      className={cn("relative aspect-[1751/864] origin-top-left will-change-transform", className)}
    >
      <img
        data-hero-logo-full
        src={logoWordmark}
        alt={STUDIO_FULL_NAME}
        width={1751}
        height={864}
        className="absolute inset-0 size-full object-contain"
      />
      <img
        data-hero-logo-emblem
        src={logoEmblem}
        alt=""
        aria-hidden="true"
        width={480}
        height={444}
        className="absolute left-[26.03%] top-[1.31%] h-auto w-[42.05%] opacity-0"
      />
    </div>
  );
}

/** The full stacked logo, for places with room to show it large. */
export function FullLogo({ className }: { className?: string }) {
  return (
    <img
      src={logoWordmark}
      alt={STUDIO_FULL_NAME}
      loading="lazy"
      width={900}
      height={555}
      className={cn("h-auto w-56 object-contain", className)}
    />
  );
}
