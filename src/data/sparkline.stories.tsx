import type { Meta, StoryObj } from "@storybook/react-vite"

import { frame } from "../../.storybook/frame"
import { KpiCard } from "./kpi-card"
import { Sparkline } from "./sparkline"
import { Table } from "./table"

const vendas = [14, 11, 18, 16, 21, 19, 23, 20, 25, 22, 27, 22]

const meta = {
  title: "Data/Sparkline",
  component: Sparkline,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: [
          "Linha de tendência pequena para uma célula de tabela ou um card de métrica: sem eixos e sem tooltip, a linha na cor de apoio e o ponto mais recente em destaque.",
          "",
          "- `data: number[]`, do mais antigo ao mais recente.",
          '- `label` é obrigatório: é tudo o que o leitor de tela recebe, então diga a tendência em palavras ("Vendas dos últimos 12 meses, de 14 para 22").',
          '- `size`: `"sm"` (64 × 20, célula de tabela) ou `"md"` (96 × 28, padrão, card de métrica). Para ler os valores, use um `LineChart`.',
        ].join("\n"),
      },
    },
  },
  args: {
    data: vendas,
    label: "Vendas dos últimos 12 meses, de 14 para 22, com pico de 27 em novembro",
  },
} satisfies Meta<typeof Sparkline>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const InMetricCard: Story = {
  decorators: [frame({ width: 280 })],
  render: (args) => (
    <KpiCard
      label="Unidades vendidas"
      value="22"
      description="em dezembro"
      trend={{ data: args.data, label: args.label }}
    />
  ),
}

export const InTableCell: Story = {
  render: () => {
    const linhas = [
      { nome: "Residencial Bosque", dados: [8, 7, 10, 9, 12, 11, 13, 12, 14, 13, 15, 17] },
      { nome: "Torre Norte", dados: [4, 3, 5, 5, 6, 5, 7, 5, 7, 6, 8, 9] },
      { nome: "Vila Jardim", dados: [5, 6, 4, 4, 3, 4, 3, 3, 2, 3, 2, 2] },
    ]
    return (
      <Table
        aria-label="Vendas por empreendimento"
        rows={linhas}
        getRowId={(linha) => linha.nome}
        columns={[
          { header: "Empreendimento", cell: (linha) => linha.nome },
          {
            header: "Vendas em 12 meses",
            cell: (linha) => (
              <Sparkline
                size="sm"
                data={linha.dados}
                label={`Vendas de ${linha.nome} nos últimos 12 meses, de ${linha.dados[0]} para ${linha.dados[11]}`}
              />
            ),
          },
        ]}
      />
    )
  },
}

export const Flat: Story = {
  args: { data: [5, 5, 5, 5, 5, 5], label: "Estoque estável em 5 unidades" },
}

export const Dark: Story = {
  globals: { theme: "Escuro" },
}
