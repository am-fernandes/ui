import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, userEvent, within } from "storybook/test"

import { frame } from "../../.storybook/frame"
import { SegmentedControl } from "../primitives/segmented-control"
import { Stack } from "../primitives/stack"
import { Typography } from "../primitives/typography"
import { type ThemePreference, createTheme } from "./use-theme"

const theme = createTheme({ storageKey: "storybook-tema" })
theme.installTheme()

const options = [
  { value: "system", label: "Sistema" },
  { value: "light", label: "Claro" },
  { value: "dark", label: "Escuro" },
]

function ThemePicker() {
  const preference = theme.usePreference()
  const isDark = theme.useIsDark()
  return (
    <Stack>
      <SegmentedControl
        label="Tema"
        options={options}
        value={preference}
        onValueChange={(value) => theme.setPreference(value as ThemePreference)}
      />
      <Typography tone="muted">Tema aplicado: {isDark ? "escuro" : "claro"}</Typography>
    </Stack>
  )
}

const meta = {
  title: "Hooks/createTheme",
  tags: ["autodocs"],
  decorators: [frame({ width: 320 })],
  parameters: {
    layout: "centered",
    themes: { disable: true },
    docs: {
      description: {
        component:
          "Tema claro e escuro guardado por app. `createTheme({ storageKey })` cria o store; passe-o ao `<UIProvider theme={theme}>`, que aplica a escolha salva ao montar e tira os listeners ao desmontar (o app não chama `installTheme()`). `setPreference` grava cada troca. Para só mudar a chave, `<UIProvider themeStorageKey>` basta. A história, fora de um `UIProvider` com este store, instala-o ela mesma e desliga o seletor de tema da toolbar, para que só o seletor mude a classe `dark`.",
      },
    },
  },
} satisfies Meta
export default meta
type Story = StoryObj<typeof meta>

export const Seletor: Story = {
  render: () => <ThemePicker />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("radio", { name: "Escuro" }))
    expect(document.documentElement.classList.contains("dark")).toBe(true)
    await userEvent.click(canvas.getByRole("radio", { name: "Claro" }))
    expect(document.documentElement.classList.contains("dark")).toBe(false)
  },
}
