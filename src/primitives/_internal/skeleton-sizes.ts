/**
 * Closed size scale: the steps used for skeleton blocks (including all three
 * control heights: `8` = 32px, `10` = 40px, `11` = 44px), plus `full`.
 */
export const skeletonSizes = [
  "3",
  "4",
  "5",
  "6",
  "8",
  "9",
  "10",
  "11",
  "12",
  "14",
  "16",
  "20",
  "24",
  "28",
  "32",
  "40",
  "48",
  "64",
  "96",
  "1/2",
  "2/3",
  "3/4",
  "full",
] as const

export type SkeletonSize = (typeof skeletonSizes)[number]
