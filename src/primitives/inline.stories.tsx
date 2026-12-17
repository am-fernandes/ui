import type { Meta, StoryObj } from "@storybook/react-vite"

import { frame } from "../../.storybook/frame"
import { Badge } from "./badge"
import { Inline } from "./inline"
import { TextLink } from "./text-link"
import { Typography } from "./typography"

const meta: Meta<typeof Inline> = {
  title: "Primitives/Inline",
  component: Inline,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: [
          "Itens lado a lado, com espaço fixo, que descem para a linha de baixo quando falta espaço, no lugar de `flex flex-wrap gap-*`: um título ao lado do status, uma fila de badges, um título e o seu link.",
          "",
          "- `gap` na escala fechada: `xs` 4px · `sm` 8px (padrão) · `md` 16px · `lg` 24px · `xl` 32px. O mesmo espaço separa as linhas quando a fila quebra.",
          "- `align` posiciona os itens ao longo da linha: `start` (padrão), `center`, `end` ou `between` (o primeiro numa ponta, o último na outra).",
          "- `alignY` posiciona os itens na altura: `center` (padrão), `start` ou `end`.",
          '- `as="section"` para uma parte da página com nome: dê `aria-label` ou `aria-labelledby`.',
          "",
          "Cada item fica com a largura do seu conteúdo. Um campo de formulário (`Input`, `Select`, `Combobox`…) ocupa a largura toda: num `Inline`, cada campo desce para uma linha própria. Campos lado a lado vão num `FilterBar` (filtros acima de uma lista ou tabela) ou num `FormLayout` (formulário).",
          "",
          "Para blocos um sob o outro, `Stack`; para blocos em colunas de mesma largura, `Grid`; para botões de ação, `ButtonGroup`.",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    gap: {
      control: "inline-radio",
      options: ["xs", "sm", "md", "lg", "xl"],
      description:
        "Espaço entre os itens: `xs` 4px, `sm` 8px, `md` 16px, `lg` 24px, `xl` 32px. O mesmo espaço separa as linhas quando a fila quebra.",
      table: {
        type: { summary: '"xs" | "sm" | "md" | "lg" | "xl"' },
        defaultValue: { summary: '"sm"' },
      },
    },
    align: {
      control: "inline-radio",
      options: ["start", "center", "end", "between"],
      description:
        "Onde os itens ficam ao longo da linha. `between` põe o primeiro numa ponta e o último na outra.",
      table: {
        type: { summary: '"start" | "center" | "end" | "between"' },
        defaultValue: { summary: '"start"' },
      },
    },
    alignY: {
      control: "inline-radio",
      options: ["start", "center", "end"],
      description:
        "Onde os itens ficam na altura, quando têm alturas diferentes. `end` alinha todos por baixo.",
      table: {
        type: { summary: '"start" | "center" | "end"' },
        defaultValue: { summary: '"center"' },
      },
    },
    as: {
      control: "inline-radio",
      options: ["div", "section"],
      description:
        "`section` para uma parte da página com nome: dê `aria-label` ou `aria-labelledby`.",
      table: { type: { summary: '"div" | "section"' }, defaultValue: { summary: '"div"' } },
    },
    children: {
      control: false,
      description: "Os itens, da esquerda para a direita.",
      table: { type: { summary: "ReactNode" } },
    },
  },
}

export default meta
type Story = StoryObj<typeof Inline>

export const Playground: Story = {
  args: { gap: "sm", align: "start", alignY: "center" },
  render: (args) => (
    <Inline {...args}>
      <Typography variant="section" as="h2">
        Residencial Bosque
      </Typography>
      <Badge variant="success">Ativo</Badge>
      <Badge variant="secondary">48 unidades</Badge>
    </Inline>
  ),
  parameters: {
    docs: {
      description: {
        story: "Um título ao lado dos seus badges. Troque `gap`, `align` e `alignY`.",
      },
    },
  },
}

export const Wraps: Story = {
  decorators: [frame({ maxWidth: 280 })],
  render: () => (
    <Inline as="section" aria-label="Status dos leads">
      <Badge variant="info">Novo</Badge>
      <Badge variant="warning">Visita marcada</Badge>
      <Badge variant="secondary">Proposta enviada</Badge>
      <Badge variant="success">Vendido</Badge>
      <Badge variant="outline">Arquivado</Badge>
    </Inline>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Sem espaço na linha, os itens descem para a de baixo; o `gap` separa também as linhas.",
      },
    },
  },
}

export const Between: Story = {
  render: () => (
    <Inline align="between">
      <Typography variant="section" as="h2">
        Últimas propostas
      </Typography>
      <TextLink href="/propostas">Ver todas</TextLink>
    </Inline>
  ),
  parameters: {
    docs: {
      description: {
        story:
          '`align="between"`: o título numa ponta, o link na outra, no lugar de `justify-between` ou `ml-auto`.',
      },
    },
  },
}

export const AlignYEnd: Story = {
  render: () => (
    <Inline gap="xs" alignY="end">
      <Typography variant="heading" as="p">
        R$ 1,2 mi
      </Typography>
      <Typography variant="caption">em vendas neste mês</Typography>
    </Inline>
  ),
  parameters: {
    docs: {
      description: {
        story:
          '`alignY="end"`: itens de alturas diferentes, alinhados por baixo. O número grande e a sua legenda.',
      },
    },
  },
}
