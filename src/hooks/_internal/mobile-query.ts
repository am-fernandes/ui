/**
 * The breakpoint of Tailwind's `md:` (48rem). Written in rem, like the CSS,
 * so the hook and the stylesheet agree when the user raises the browser's
 * default font size: with 20px text, 48rem is 960px, not 768px.
 */
export const MOBILE_QUERY = "not all and (min-width: 48rem)"
