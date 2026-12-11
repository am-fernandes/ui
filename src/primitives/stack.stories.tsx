import type { Meta, StoryObj } from "@storybook/react-vite"

import { Card } from "../data/card"
import { FilterBar } from "../forms/filter-bar"
import { Badge } from "./badge"
import { Inline } from "./inline"
import { Input } from "./input"
import { Skeleton } from "./skeleton"
import { Stack } from "./stack"
import { Typography } from "./typography"

const meta: Meta<typeof Stack> = {
  title: "Primitives/Stack",
  component: Stack,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: [
          "Blocos um sob o outro, com espaço fixo entre eles, no lugar de `space-y-*` e `flex flex-col gap-*`.",
          "",
          "- `gap` na escala fechada: `xs` 4px · `sm` 8px · `md` 16px (padrão) · `lg` 24px (seções de uma página) · `xl` 32px.",
          "- `align`: `stretch` (padrão) estica cada bloco na largura toda (cards, campos); `start`, `center` e `end` deixam cada bloco com a sua largura.",
          '- `as="section"` para uma parte da página com nome: dê `aria-labelledby` (o `id` do título) ou `aria-label`.',
          "",
          "Para itens lado a lado, `Inline`; para blocos em colunas, `Grid`; para ações, `ButtonGroup`; para a página inteira, `PageLayout`; para campos, `FormLayout`.",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    gap: {
      control: "inline-radio",
      options: ["xs", "sm", "md", "lg", "xl"],
      description:
        "Espaço entre os blocos: `xs` 4px, `sm` 8px, `md` 16px, `lg` 24px (seções de uma página), `xl` 32px.",
      table: {
        type: { summary: '"xs" | "sm" | "md" | "lg" | "xl"' },
        defaultValue: { summary: '"md"' },
      },
    },
    align: {
      control: "inline-radio",
      options: ["stretch", "start", "center", "end"],
      description:
        "Onde os blocos ficam na largura: `stretch` estica cada um na largura toda (cards, campos); os outros deixam cada bloco com a sua largura.",
      table: {
        type: { summary: '"stretch" | "start" | "center" | "end"' },
        defaultValue: { summary: '"stretch"' },
      },
    },
    as: {
      control: "inline-radio",
      options: ["div", "section"],
      description:
        "`section` para uma parte da página com nome: dê `aria-labelledby` (o `id` do título) ou `aria-label`.",
      table: { type: { summary: '"div" | "section"' }, defaultValue: { summary: '"div"' } },
    },
    children: {
      control: false,
      description: "Os blocos, de cima para baixo.",
      table: { type: { summary: "ReactNode" } },
    },
  },
}

export default meta
type Story = StoryObj<typeof Stack>

export const Playground: Story = {
  args: { gap: "md", align: "stretch" },
  render: (args) => (
    <Stack {...args}>
      <Card padding="compact">Dados do cliente</Card>
      <Card padding="compact">Propostas</Card>
      <Card padding="compact">Documentos</Card>
    </Stack>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Troque `gap` e `align`: com `align="stretch"` os cards ocupam a largura toda; com os outros, cada card fica com a largura do seu conteúdo.',
      },
    },
  },
}

export const Gaps: Story = {
  render: () => (
    <Inline gap="xl" alignY="start">
      {(["xs", "sm", "md", "lg", "xl"] as const).map((gap) => (
        <Stack key={gap} gap={gap}>
          <Typography variant="caption">gap="{gap}"</Typography>
          <Skeleton width="16" height="6" />
          <Skeleton width="16" height="6" />
          <Skeleton width="16" height="6" />
        </Stack>
      ))}
    </Inline>
  ),
}

export const FilterRow: Story = {
  render: () => (
    <Stack gap="lg">
      <Inline gap="sm">
        <Typography variant="section" as="h2">
          Corretores
        </Typography>
        <Badge variant="success">12 ativos</Badge>
      </Inline>
      <FilterBar aria-label="Filtros">
        <Input label="Nome" size="sm" />
        <Input label="Cidade" size="sm" />
        <Input label="CRECI" size="sm" />
      </FilterBar>
    </Stack>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Duas partes de uma seção, a 24px (`gap="lg"`): o título ao lado do status, num `Inline`, e a linha de filtros, num `FilterBar`. Um campo ocupa a largura toda da linha: num `Inline`, cada um desceria para uma linha própria.',
      },
    },
  },
}
