/**
 * The type scale, shared by `Typography` and the library's own titles, so a
 * `Card` or `Dialog` title is a size the app can also write
 * (`<Typography variant="section">`).
 *
 * No colour of its own: the text takes the colour around it, so it reads on a
 * filled surface (primary, status, a selected row) as on the page, where the
 * body is `foreground`. Only the caption is muted by default.
 */
export const TYPE_SCALE = {
  heading: "text-3xl font-semibold tracking-tight",
  title: "text-2xl font-semibold tracking-tight",
  subtitle: "text-xl font-medium",
  section: "text-lg font-semibold leading-snug",
  lead: "text-base leading-7",
  body: "text-sm leading-6",
  caption: "text-xs text-muted-foreground",
} as const
