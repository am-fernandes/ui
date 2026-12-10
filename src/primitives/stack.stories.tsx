import type { Meta, StoryObj } from "@storybook/react-vite"

import { Badge } from "./badge"
import { Inline } from "./inline"
import { Input } from "./input"
import { Stack } from "./stack"
import { Typography } from "./typography"

const meta: Meta<typeof Stack> = {
  title: "Primitives/Stack",
  component: Stack,
  parameters: {
    docs: {
      description: {
        component: [
          "`Stack` empilha blocos com espaço fixo, no lugar de `space-y-*` e `flex flex-col gap-*`. `Inline` põe itens lado a lado, quebrando de linha, no lugar de `flex flex-wrap gap-*`.",
          "",
          "Escala fechada de `gap`: `xs` 4px · `sm` 8px · `md` 16px · `lg` 24px · `xl` 32px. Para ações, `ButtonGroup`; para a página, `PageLayout`; para campos, `FormLayout`.",
        ].join("\n"),
      },
    },
  },
}

export default meta
type Story = StoryObj<typeof Stack>

export const Gaps: Story = {
  render: () => (
    <Inline gap="xl" alignY="start">
      {(["xs", "sm", "md", "lg", "xl"] as const).map((gap) => (
        <Stack key={gap} gap={gap}>
          <Typography variant="caption">gap="{gap}"</Typography>
          <div className="h-6 w-16 rounded-inner bg-muted" />
          <div className="h-6 w-16 rounded-inner bg-muted" />
          <div className="h-6 w-16 rounded-inner bg-muted" />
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
          Proposta 12
        </Typography>
        <Badge variant="success">Aprovada</Badge>
      </Inline>
      <Inline as="section" aria-label="Filtros" gap="md" alignY="end">
        <Input label="Nome" size="sm" />
        <Input label="Cidade" size="sm" />
        <Input label="CRECI" size="sm" />
      </Inline>
    </Stack>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Um título ao lado do status (`alignY="center"`, o padrão) e uma linha de filtros com rótulo (`alignY="end"`, as caixas alinhadas embaixo).',
      },
    },
  },
}
