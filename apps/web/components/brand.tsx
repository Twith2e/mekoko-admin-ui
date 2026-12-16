import Image from "next/image"
import { cn } from "@workspace/ui/lib/utils"

/** Round "M" mark — same artwork as the favicon. Use wherever a square/circle logo is needed. */
export function BrandMark({ className, priority }: { className?: string; priority?: boolean }) {
  return (
    <Image
      src="/mark.png"
      alt="Mekoko"
      width={128}
      height={128}
      priority={priority}
      className={cn("size-9 shrink-0 rounded-full ring-1 ring-black/5", className)}
    />
  )
}

/**
 * The full "MEKOKO" wordmark at its natural 5:2 ratio, never cropped.
 * In dark mode, or on a dark/clay background (`onDark`), it is shown in white.
 */
export function BrandWordmark({ className, onDark }: { className?: string; onDark?: boolean }) {
  return (
    <Image
      src="/logo.png"
      alt="Mekoko"
      width={105}
      height={42}
      className={cn(
        "h-7 w-auto object-contain",
        onDark ? "brightness-0 invert" : "dark:brightness-0 dark:invert",
        className
      )}
    />
  )
}
