import { create } from "storybook/theming"

// The Storybook chrome wears the group palette (light theme): Grafite for the
// neutrals, marinho-950 for text and the functional blue for what is selected.
// The docs pages take it too, or `docsDark` when the toolbar says "Escuro".
const light = create({
  base: "light",
  brandTitle: "AM Fernandes UI",
  brandTarget: "_self",
  colorPrimary: "#031120",
  colorSecondary: "#346b9e",
  appBg: "#f8fafb",
  appContentBg: "#ffffff",
  appPreviewBg: "#f8fafb",
  appBorderColor: "#d2d4d7",
  appBorderRadius: 8,
  fontBase: '"Geist", ui-sans-serif, system-ui, sans-serif',
  fontCode: 'ui-monospace, SFMono-Regular, Menlo, Monaco, "Cascadia Mono", monospace',
  textColor: "#031120",
  textInverseColor: "#ffffff",
  textMutedColor: "#565c61",
  barTextColor: "#565c61",
  barSelectedColor: "#346b9e",
  barHoverColor: "#346b9e",
  barBg: "#ffffff",
  inputBg: "#ffffff",
  inputBorder: "#848a90",
  inputTextColor: "#031120",
  inputBorderRadius: 8,
})

// The lib's dark tokens, in hex (Storybook's theming does not read oklch):
// --card for the page, as --card (#fff) is the page in the light theme,
// --background under each story, --foreground, --muted-foreground, --link,
// and --border-strong over the background.
export const docsDark = create({
  base: "dark",
  brandTitle: "AM Fernandes UI",
  brandTarget: "_self",
  colorPrimary: "#dceaf8",
  colorSecondary: "#90b5db",
  appBg: "#0d1114",
  appContentBg: "#161a1e",
  appPreviewBg: "#0d1114",
  appBorderColor: "#32373d",
  appBorderRadius: 8,
  fontBase: '"Geist", ui-sans-serif, system-ui, sans-serif',
  fontCode: 'ui-monospace, SFMono-Regular, Menlo, Monaco, "Cascadia Mono", monospace',
  textColor: "#d9dde1",
  textInverseColor: "#031120",
  textMutedColor: "#999fa5",
  barTextColor: "#999fa5",
  barSelectedColor: "#90b5db",
  barHoverColor: "#90b5db",
  barBg: "#161a1e",
  inputBg: "#0d1114",
  inputBorder: "#5e646a",
  inputTextColor: "#d9dde1",
  inputBorderRadius: 8,
})

export const docsLight = light
export default light
