import type { Meta, StoryObj } from "@storybook/react-vite"
import { HelpCircleIcon, InfoIcon, TrashIcon } from "lucide-react"
import { expect, userEvent, waitFor, within } from "storybook/test"

import { frame } from "../../.storybook/frame"
import { Button } from "../primitives/button"
import { IconButton } from "../primitives/icon-button"
import { Inline } from "../primitives/inline"
import { Stack } from "../primitives/stack"
import { Tooltip } from "./tooltip"

const meta: Meta<typeof Tooltip> = {
  title: "Overlays/Tooltip",
  component: Tooltip,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: [
          "Dica contextual ancorada a um elemento. Aparece em hover/focus.",
          "**Não** é interativo (use `Popover` se precisar de inputs).",
          "",
          "**Props principais:**",
          "- `content: ReactNode` — texto/JSX exibido (obrigatório).",
          "- `children: ReactNode` — elemento âncora (1 filho).",
          "- `side?: 'top' | 'right' | 'bottom' | 'left'` — lado de aparição. Default `'top'` (radix).",
          "- `align?: 'start' | 'center' | 'end'` — alinhamento. Default `'center'`.",
          "- A distância do trigger (4px) e a espera no hover (200ms; o foco pelo teclado abre na hora) são da lib.",
          "- `open` / `onOpenChange` — controlled mode.",
          "",
          "**Exemplo:**",
          "",
          "```tsx",
          'import { Tooltip, IconButton } from "@amfernandesinc/ui"',
          "",
          '<Tooltip content="Excluir item">',
          '  <IconButton icon={<TrashIcon />} label="Excluir" tooltip={false} />',
          "</Tooltip>",
          "```",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    side: { control: "inline-radio", options: ["top", "right", "bottom", "left"] },
    align: { control: "inline-radio", options: ["start", "center", "end"] },
    open: { control: "boolean" },
  },
  // Room above and below the trigger for the tooltip (128px around a 40px button).
  decorators: [frame({ padding: "44px 0" })],
}
export default meta
type Story = StoryObj<typeof Tooltip>

export const Default: Story = {
  args: {
    content: "Tooltip simples",
    children: <Button variant="outline">Passe o mouse</Button>,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const trigger = canvas.getByRole("button", { name: "Passe o mouse" })
    // Focus the trigger via Tab — Radix Tooltip opens on focus
    trigger.focus()
    const body = within(document.body)
    await waitFor(() => {
      const tooltips = body.queryAllByText("Tooltip simples")
      expect(tooltips.length).toBeGreaterThan(0)
    })
    // Blur closes the tooltip
    trigger.blur()
    await waitFor(() => {
      const visible = body
        .queryAllByText("Tooltip simples")
        .filter((el) => el.closest('[role="tooltip"]'))
      expect(visible.length).toBe(0)
    })
  },
}

export const RichContent: Story = {
  args: {
    content: (
      <span>
        <strong>Atalho:</strong> ⌘K — abre a busca
      </span>
    ),
    children: <Button variant="outline">Tooltip rico</Button>,
  },
  parameters: {
    docs: {
      description: {
        story:
          "`content` aceita qualquer `ReactNode` — útil para destacar atalhos, formatar texto, etc. Links dentro do tooltip podem ser problemáticos para a11y (o tooltip não é interativo).",
      },
    },
  },
}

export const Sides: Story = {
  render: () => (
    <Stack gap="xl">
      <Inline gap="xl">
        <Tooltip content="side=top" side="top">
          <Button variant="outline">top</Button>
        </Tooltip>
        <Tooltip content="side=right" side="right">
          <Button variant="outline">right</Button>
        </Tooltip>
      </Inline>
      <Inline gap="xl">
        <Tooltip content="side=bottom" side="bottom">
          <Button variant="outline">bottom</Button>
        </Tooltip>
        <Tooltip content="side=left" side="left">
          <Button variant="outline">left</Button>
        </Tooltip>
      </Inline>
    </Stack>
  ),
  parameters: {
    docs: { description: { story: "Os 4 lados disponíveis para posicionamento." } },
  },
}

export const OnIconButton: Story = {
  render: () => (
    <Inline>
      <Tooltip content="Abrir a central de ajuda">
        <IconButton variant="ghost" tooltip={false} icon={<HelpCircleIcon />} label="Ajuda" />
      </Tooltip>
      <Tooltip content="Mais informações">
        <IconButton variant="ghost" tooltip={false} icon={<InfoIcon />} label="Informação" />
      </Tooltip>
      <Tooltip content="Excluir item permanentemente">
        <IconButton variant="ghost" tooltip={false} icon={<TrashIcon />} label="Excluir" />
      </Tooltip>
    </Inline>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "O `IconButton` já mostra o seu `label` (que também é o nome acessível do botão) num tooltip. Envolva-o num `Tooltip`, com `tooltip={false}`, só quando o texto da dica for diferente do `label`.",
      },
    },
  },
}

export const OnDisabledButton: Story = {
  render: () => (
    <Tooltip content="Só o gestor da carteira pode excluir propostas aprovadas.">
      <Button variant="destructive" disabled>
        Excluir proposta
      </Button>
    </Tooltip>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Um botão desabilitado não recebe eventos de ponteiro nem foco, então o `Tooltip` o envolve num `<span>` focável: o tooltip abre no hover e no Tab e explica por que a ação não está disponível. No celular o tooltip não abre (o toque aciona o controle): diga o motivo também na página.",
      },
    },
  },
}

export const LongText: Story = {
  render: () => (
    <Tooltip content="A comissão é calculada sobre o valor de venda da unidade, já descontados o desconto à vista, as taxas do cartório e o ITBI, e é paga em duas parcelas: metade na assinatura do contrato e metade no registro.">
      <Button variant="outline">Como a comissão é calculada?</Button>
    </Tooltip>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Texto longo quebra em linhas: o tooltip não passa de 320px de largura. Se a explicação precisa de mais que duas ou três linhas, considere um `Popover`.",
      },
    },
  },
}
