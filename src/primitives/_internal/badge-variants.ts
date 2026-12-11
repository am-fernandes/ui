import { cva } from "class-variance-authority"

/** Internal badge visual classes shared by `Badge`, `Combobox` and `MultiInput`. */
export const badgeVariants = cva(
  "inline-flex items-center rounded-inner border px-2.5 py-0.5 text-xs font-semibold transition-colors [print-color-adjust:exact] focus-visible:focus-outline",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        destructive: "border-transparent bg-destructive text-destructive-foreground",
        // Status: one strong fill each, with the foreground the token names.
        // There is no tinted version.
        info: "border-transparent bg-info text-info-foreground",
        success: "border-transparent bg-success text-success-foreground",
        warning: "border-transparent bg-warning text-warning-foreground",
        outline: "text-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
)
