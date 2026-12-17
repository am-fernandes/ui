import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect } from "storybook/test"

import { frame } from "../../.storybook/frame"
import { Stack } from "../primitives/stack"
import { KpiCard } from "./kpi-card"

const meta: Meta<typeof KpiCard> = {
  title: "Data/KpiCard",
  component: KpiCard,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: [
          "Um indicador de painel: o que se mede (o título), o número no tamanho `title`, a linha do histórico e uma nota. Vários vão numa `Grid columns={4}`.",
          "",
          '- `value` já formatado: `formatBRL`; percentual com `toBRLMoney(n)` + `" %"`.',
          "- `trend.label` é o que o leitor de tela recebe da linha: escreva a tendência em palavras.",
        ].join("\n"),
      },
    },
  },
  args: {
    label: "Vendas do mês",
    value: "R$ 1.240.000,00",
    description: "+12% sobre março",
    trend: {
      data: [820, 910, 1010, 1240],
      label: "Vendas dos últimos 4 meses, de R$ 820 mil para R$ 1,24 mi",
    },
  },
}

export default meta
type Story = StoryObj<typeof KpiCard>

export const Default: Story = {}

export const Loading: Story = { args: { loading: true } }

const trend = {
  data: [820, 910, 1010, 1240],
  label: "Vendas dos últimos 4 meses, de R$ 820 mil para R$ 1,24 mi",
}

export const LoadingKeepsHeight: Story = {
  decorators: [frame({ width: 320 })],
  render: () => (
    <Stack>
      <KpiCard data-testid="leads-carregando" label="Leads novos" value="" loading />
      <KpiCard data-testid="leads" label="Leads novos" value="320" />
      <KpiCard
        data-testid="vendas-carregando"
        label="Vendas do mês"
        value=""
        description="+12% sobre março"
        trend={trend}
        loading
      />
      <KpiCard
        data-testid="vendas"
        label="Vendas do mês"
        value="R$ 48.200,00"
        description="+12% sobre março"
        trend={trend}
      />
    </Stack>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Carregando, o card tem a forma do card pronto: a linha do número e, com `description`, a linha da nota. A fileira não muda de altura quando o número chega. Passe a `description` também durante o carregamento.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const height = (id: string) =>
      (canvasElement.querySelector(`[data-testid="${id}"]`) as HTMLElement).getBoundingClientRect()
        .height
    await expect(height("leads-carregando")).toBe(height("leads"))
    await expect(height("vendas-carregando")).toBe(height("vendas"))
  },
}
