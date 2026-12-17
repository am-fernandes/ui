import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, within } from "storybook/test"

import { frame } from "../../.storybook/frame"
import { Card } from "../data/card"
import { Button } from "./button"
import { ButtonGroup } from "./button-group"
import { Inline } from "./inline"
import { Separator } from "./separator"
import { Stack } from "./stack"
import { Typography } from "./typography"

const meta: Meta<typeof Separator> = {
  title: "Primitives/Separator",
  component: Separator,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: [
          "Linha divisória horizontal ou vertical baseada em Radix Separator.",
          "",
          "**API:**",
          "- `orientation` — `'horizontal'` (default) ou `'vertical'`.",
          '- `decorative` — quando `true` (default), é puramente visual; com `false`, expõe `role="separator"` para tecnologias assistivas.',
          "- Não há `className` / `style` — o espaço em volta vem do `gap` do `Stack` em que ele está.",
          "",
          '**Vertical:** com `orientation="vertical"`, o separador vai entre os itens de um `Inline` e estica até a altura da linha, sem um container de altura definida.',
          "",
          "**Exemplo:**",
          "",
          "```tsx",
          'import { Separator, Stack, Typography } from "@amfernandesinc/ui"',
          "",
          "<Stack>",
          "  <Typography>Acima</Typography>",
          "  <Separator />",
          "  <Typography>Abaixo</Typography>",
          "</Stack>",
          "```",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    orientation: {
      control: "inline-radio",
      options: ["horizontal", "vertical"],
      description: "Direção da linha.",
      table: {
        type: { summary: "'horizontal' | 'vertical'" },
        defaultValue: { summary: "'horizontal'" },
      },
    },
    decorative: {
      control: "boolean",
      description:
        "Se `true` (default), o separador é puramente visual. Use `false` para expor papel semântico (`role=separator`) ao leitor de tela.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "true" } },
    },
  },
}
export default meta
type Story = StoryObj<typeof Separator>

export const Default: Story = {
  decorators: [frame({ width: 288 })],
  render: () => (
    <Card padding="compact">
      <Typography weight="medium">Card título</Typography>
      <Typography variant="caption" as="p">
        Subtítulo opcional do bloco.
      </Typography>
      <Separator />
      <Typography>Conteúdo principal abaixo do separador.</Typography>
    </Card>
  ),
  parameters: {
    docs: {
      description: { story: "Separador horizontal (default) dentro de um card simples." },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const separator = canvas
      .getByText("Card título")
      .parentElement?.querySelector('[data-slot="separator"]')
    await expect(separator).toBeInTheDocument()
    await expect(separator).toHaveAttribute("data-orientation", "horizontal")
  },
}

export const Vertical: Story = {
  render: () => (
    <Inline gap="md">
      <Typography as="span">Editar</Typography>
      <Separator orientation="vertical" />
      <Typography as="span">Excluir</Typography>
      <Separator orientation="vertical" />
      <Typography as="span">Compartilhar</Typography>
    </Inline>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Separador vertical entre os itens de um `Inline`: ele toma a altura da linha, sem um container de altura definida.",
      },
    },
  },
}

export const InAccessibilityTree: Story = {
  decorators: [frame({ width: 288 })],
  render: () => (
    <Stack as="section">
      <Typography as="h2" weight="semibold">
        Seção 1
      </Typography>
      <Typography variant="caption" as="p">
        Lorem ipsum dolor sit amet.
      </Typography>
      <Separator decorative={false} />
      <Typography as="h2" weight="semibold">
        Seção 2
      </Typography>
      <Typography variant="caption" as="p">
        Consectetur adipiscing elit.
      </Typography>
    </Stack>
  ),
  parameters: {
    docs: {
      description: {
        story:
          '`decorative=false` faz o separador aparecer na árvore de acessibilidade com `role="separator"`. Use entre seções que tenham significado semântico real.',
      },
    },
  },
}

export const InCard: Story = {
  decorators: [frame({ width: 320 })],
  render: () => (
    <Card padding="compact">
      <Stack>
        <Stack gap="xs">
          <Typography variant="caption">Cabeçalho</Typography>
          <Typography variant="lead" weight="semibold">
            João da Silva
          </Typography>
          <Typography variant="caption">usuario@example.com</Typography>
        </Stack>
        <Separator />
        <Stack gap="sm">
          <Typography>Plano: Pro</Typography>
          <Typography>Membro desde 2023</Typography>
        </Stack>
        <Separator />
        <ButtonGroup align="end">
          <Button variant="ghost" size="sm">
            Cancelar
          </Button>
          <Button size="sm">Salvar</Button>
        </ButtonGroup>
      </Stack>
    </Card>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Card com 3 zonas (header, content, footer) separadas. Pattern comum em modais e dashboards.",
      },
    },
  },
}
