import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, userEvent, waitFor, within } from "@storybook/test"
import { CopyIcon, PencilIcon, TrashIcon } from "lucide-react"
import type * as React from "react"

import { Input } from "../primitives/input"
import { TitleTooltips } from "./title-tooltips"

const meta: Meta<typeof TitleTooltips> = {
  title: "Overlays/TitleTooltips",
  component: TitleTooltips,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: [
          'Mostra o `title` de qualquer elemento no tooltip da lib, no lugar do tooltip do navegador: mesmo visual, atraso e posição do `Tooltip`. Monte **uma vez**, na raiz do app, ao lado do `<Toaster />`. O app continua escrevendo só `title="…"`.',
          "",
          "- Sob o ponteiro, o `title` fica vazio (o navegador não mostra nada) e o texto vai para `aria-label` (quando era o único nome, como num botão só de ícone) ou `aria-description`. Volta quando o ponteiro sai.",
          "- Abre também no foco pelo teclado, o que o do navegador nunca faz.",
          "- Campos (`input`, `select`, `textarea`), `iframe`, `object`, `embed` e `option` ficam com o nativo: o navegador usa o `title` deles para outra coisa (a mensagem de validação, o nome da página embutida). `data-native-title` num elemento ou ancestral também mantém o nativo.",
          "- No toque não aparece, como o do navegador: o que é essencial não pode ficar só no tooltip.",
          "",
          "**Exemplo:**",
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
  argTypes: {
    delayDuration: { control: { type: "number", min: 0, max: 2000, step: 50 } },
  },
}
export default meta
type Story = StoryObj<typeof TitleTooltips>

function Exemplos(args: React.ComponentProps<typeof TitleTooltips>) {
  return (
    <div className="flex w-80 flex-col gap-6 text-sm">
      <TitleTooltips {...args} />
      <div className="flex gap-1">
        <button
          type="button"
          className="inline-flex size-9 cursor-pointer items-center justify-center rounded-element"
          title="Editar"
        >
          <PencilIcon aria-hidden />
        </button>
        <button
          type="button"
          className="inline-flex size-9 cursor-pointer items-center justify-center rounded-element"
          title="Copiar link"
        >
          <CopyIcon aria-hidden />
        </button>
        <button
          type="button"
          className="inline-flex size-9 cursor-pointer items-center justify-center rounded-element"
          title="Excluir"
        >
          <TrashIcon aria-hidden />
        </button>
      </div>
      <span className="block w-48 truncate" title="Residencial Bosque das Araucárias — Torre Norte">
        Residencial Bosque das Araucárias — Torre Norte
      </span>
      <p>
        Aprovar a <abbr title="Solicitação de Compra">SC</abbr> antes da cotação.
      </p>
      <Input label="CEP" title="Só os 8 números" placeholder="00000000" />
      <span data-native-title="" title="Este fica com o tooltip do navegador">
        Com data-native-title
      </span>
    </div>
  )
}

/** Passe o mouse ou use Tab: cada `title` abre no tooltip da lib. */
export const Default: Story = {
  render: (args) => <Exemplos {...args} />,
}

/** O teste de interação: sob o ponteiro o `title` fica vazio e volta ao sair. */
export const OnHover: Story = {
  render: (args) => <Exemplos {...args} />,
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
