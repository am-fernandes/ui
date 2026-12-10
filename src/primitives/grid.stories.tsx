import type { Meta, StoryObj } from "@storybook/react-vite"

import { StoryFrame } from "../../.storybook/frame"
import { BarChart } from "../data/bar-chart"
import { Card } from "../data/card"
import { KpiCard } from "../data/kpi-card"
import { Grid } from "./grid"
import { Stack } from "./stack"
import { Typography } from "./typography"

const meta: Meta<typeof Grid> = {
  title: "Primitives/Grid",
  component: Grid,
  parameters: {
    docs: {
      description: {
        component: [
          "Blocos em colunas com espaço fixo, no lugar de `grid gap-4 sm:grid-cols-2 xl:grid-cols-4`.",
          "",
          "- `columns`: `4` para KPIs, `3` para cards de uma lista, `2` para gráficos.",
          "- **As colunas seguem a largura da própria grade**, não da tela: 1 → 2 → o total. Com o menu aberto ou dentro de um `Sheet`, os blocos continuam largos o bastante, e quatro blocos nunca deixam um sozinho na última linha.",
          "- `gap` na escala fechada (`md` 16px por padrão, `lg` 24px).",
        ].join("\n"),
      },
    },
  },
}

export default meta
type Story = StoryObj<typeof Grid>

const kpis = [
  { label: "Vendas do mês", value: "R$ 1,2 mi", data: [8, 9, 11, 12] },
  { label: "Leads", value: "320", data: [200, 260, 300, 320] },
  { label: "Visitas", value: "84", data: [90, 80, 70, 84] },
  { label: "Conversão", value: "4,2%", data: [3, 3.5, 4, 4.2] },
]

function Kpis({ name }: { name: string }) {
  return (
    <Grid columns={4} as="section" aria-label={name}>
      {kpis.map((kpi) => (
        <KpiCard
          key={kpi.label}
          label={kpi.label}
          value={kpi.value}
          trend={{ data: kpi.data, label: `${kpi.label}: ${kpi.data.join(", ")}` }}
        />
      ))}
    </Grid>
  )
}

export const Kpi: Story = {
  render: () => <Kpis name="Indicadores" />,
}

export const FollowsItsOwnWidth: Story = {
  render: () => (
    <Stack gap="xl">
      <StoryFrame width={1000} maxWidth="100%">
        <Typography variant="caption">1000px: quatro colunas</Typography>
        <Kpis name="Largo" />
      </StoryFrame>
      <StoryFrame width={700} maxWidth="100%">
        <Typography variant="caption">700px: duas colunas, duas linhas</Typography>
        <Kpis name="Médio" />
      </StoryFrame>
      <StoryFrame width={400} maxWidth="100%">
        <Typography variant="caption">400px: uma coluna</Typography>
        <Kpis name="Estreito" />
      </StoryFrame>
    </Stack>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "O mesmo `columns={4}` em três larguras: as colunas seguem a largura da grade, não da tela.",
      },
    },
  },
}

export const Charts: Story = {
  render: () => (
    <Grid columns={2}>
      <Card title="Vendas por empreendimento" headingLevel={2} padding="compact">
        <BarChart
          title="Unidades vendidas"
          data={[
            { empreendimento: "Bosque", unidades: 12 },
            { empreendimento: "Jardins", unidades: 8 },
          ]}
          category="empreendimento"
          orientation="horizontal"
          series={[{ key: "unidades", label: "Unidades" }]}
        />
      </Card>
      <Card title="Visitas por semana" headingLevel={2} padding="compact">
        <BarChart
          title="Visitas"
          data={[
            { semana: "1", visitas: 20 },
            { semana: "2", visitas: 26 },
          ]}
          category="semana"
          series={[{ key: "visitas", label: "Visitas" }]}
        />
      </Card>
    </Grid>
  ),
}
