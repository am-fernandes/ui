import type { Meta, StoryObj } from "@storybook/react-vite"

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
