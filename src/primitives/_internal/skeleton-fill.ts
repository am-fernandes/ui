import { cn } from "@/lib/utils"

/** The pulsing fill of every placeholder, `Skeleton` and each component's `loading`. */
export const skeletonFill = cn(
  "animate-pulse bg-primary/10 motion-reduce:animate-none",
  // Forced colours drop the fill: the block keeps its shape in grey.
  "forced-colors:bg-[GrayText]",
)
