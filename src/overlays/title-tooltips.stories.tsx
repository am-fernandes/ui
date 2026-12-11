import type { Meta, StoryObj } from "@storybook/react-vite"
import type * as React from "react"
import { expect, userEvent, waitFor, within } from "storybook/test"

import { frame } from "../../.storybook/frame"
import { OtherLibraryToolbar } from "../../.storybook/stand-ins"
import { Input } from "../primitives/input"
import { Stack } from "../primitives/stack"
import { Typography } from "../primitives/typography"
import { TitleTooltips } from "./title-tooltips"

const meta: Meta<typeof TitleTooltips> = {
  title: "Overlays/TitleTooltips",
  component: TitleTooltips,
  tags: ["autodocs"],
  decorators: [frame({ width: 320 })],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: [
          'Mostra o `title` de qualquer elemento no tooltip da lib, no lugar do tooltip do navegador: mesmo visual, atraso e posição do `Tooltip`. O `UIProvider` já o monta na raiz (desligue com `titleTooltips={false}`); sem ele, monte **uma vez**, na raiz do app, ao lado do `<Toaster />`. O app continua escrevendo só `title="…"`.',
          "",
          "- Sob o ponteiro, o `title` fica vazio (o navegador não mostra nada) e o texto vai para `aria-label` (quando era o único nome, como num botão só de ícone) ou `aria-description`. Volta quando o ponteiro sai.",
          "- Abre também no foco pelo teclado, o que o do navegador nunca faz.",
          "- Campos (`input`, `select`, `textarea`), `iframe`, `object`, `embed` e `option` ficam com o nativo: o navegador usa o `title` deles para outra coisa (a mensagem de validação, o nome da página embutida). `data-native-title` num elemento ou ancestral também mantém o nativo.",
          "- No toque não aparece, como o do navegador: o que é essencial não pode ficar só no tooltip.",
          "",
          "**Exemplo, sem o `UIProvider`:**",
          "",
          "```tsx",
          'import { TitleTooltips, Toaster } from "@amfernandesinc/ui"',
          "",
          "export function Providers({ children }: { children: React.ReactNode }) {",
          "  return (",
          "    <>",
          "      {children}",
          "      <Toaster />",
          "      <TitleTooltips />",
          "    </>",
          "  )",
          "}",
          "```",
        ].join("\n"),
      },
    },
  },
}
export default meta
type Story = StoryObj<typeof TitleTooltips>

const empreendimento = "Residencial Bosque das Araucárias — Torre Norte"

function Exemplos() {
  return (
    <Stack gap="lg">
      <TitleTooltips />
      {/* Botões de um widget de outra biblioteca, só de ícone, com `title`. */}
      <OtherLibraryToolbar />
      <Typography title={empreendimento}>Torre Norte</Typography>
      <Typography>
        Aprovar a <abbr title="Solicitação de Compra">SC</abbr> antes da cotação.
      </Typography>
      <Input label="CEP" title="Só os 8 números" placeholder="00000000" />
      <Typography as="span" data-native-title="" title="Este fica com o tooltip do navegador">
        Com data-native-title
      </Typography>
    </Stack>
  )
}

/** Passe o mouse ou use Tab: cada `title` abre no tooltip da lib. */
export const Default: Story = {
  render: () => <Exemplos />,
}

/** O teste de interação: sob o ponteiro o `title` fica vazio e volta ao sair. */
export const OnHover: Story = {
  render: () => <Exemplos />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const edit = canvas.getByRole("button", { name: "Editar" })
    // TitleTooltips starts listening in an effect, which can run after the
    // play has begun: hover again until it has taken the title.
    await waitFor(async () => {
      await userEvent.unhover(edit)
      await userEvent.hover(edit)
      await expect(edit).toHaveAttribute("title", "")
    })
    await waitFor(() => {
      expect(within(document.body).getByRole("tooltip", { name: "Editar" })).toBeInTheDocument()
    })
    // The browser has nothing to show, and the button keeps its name.
    expect(edit).toHaveAttribute("title", "")
    expect(edit).toHaveAccessibleName("Editar")
    await userEvent.unhover(edit)
    await waitFor(() => expect(edit).toHaveAttribute("title", "Editar"))
  },
}
