import { withThemeByClassName } from "@storybook/addon-themes"
import type { Preview } from "@storybook/react-vite"

import "../src/styles/fonts.css"
import "../src/styles/tokens.css"
import { WCAG_21_AA_TAGS, a11yDarkPass } from "./a11y-dark-pass"
import { whiteOnWarningContrast } from "./a11y-exceptions"
import { ThemedDocsContainer } from "./docs-container"

const preview: Preview = {
  parameters: {
    a11y: {
      // A violation fails the story when Vitest runs it (the addon's default
      // only warns); the panel shows the same rules the tests hold.
      test: "error",
      config: { rules: [whiteOnWarningContrast] },
      options: { runOnly: { type: "tag", values: WCAG_21_AA_TAGS } },
    },
    // The docs pages follow the toolbar's Claro/Escuro too, not only the stories.
    docs: { container: ThemedDocsContainer },
  },
  // After the addon's axe pass (light theme), the same pass in the dark one.
  afterEach: a11yDarkPass,
  decorators: [
    // Toolbar switch: puts `dark` on <html>, the same way an app turns it on.
    withThemeByClassName({
      themes: { Claro: "", Escuro: "dark" },
      defaultTheme: "Claro",
    }),
    (Story) => (
      <div className="font-sans text-foreground bg-background p-6">
        <Story />
      </div>
    ),
  ],
}

export default preview
