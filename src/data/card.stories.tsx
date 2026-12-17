import type { Meta, StoryObj } from "@storybook/react-vite"
import { ArrowUpRightIcon, BoxIcon, MoreHorizontalIcon } from "lucide-react"
import { expect, fn } from "storybook/test"

import { frame } from "../../.storybook/frame"
import { Avatar } from "../primitives/avatar"
import { Badge } from "../primitives/badge"
import { Button } from "../primitives/button"
import { Grid } from "../primitives/grid"
import { IconButton } from "../primitives/icon-button"
import { Stack } from "../primitives/stack"
import { Typography } from "../primitives/typography"
import { Card } from "./card"
import { KpiCard } from "./kpi-card"
import { Table } from "./table"

const meta: Meta<typeof Card> = {
  title: "Data/Card",
  component: Card,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: [
          "Container retangular flat com slots opcionais — `title`, `description`, `headerAction`, as ações (`primaryAction` / `secondaryAction`) e `footer`. Quando nenhum slot é setado, vira um container puro (`p-6` + borda).",
          "",
          "**Props:**",
          "- `title?: ReactNode` — título no header (renderiza como `<h3>`).",
          "- `description?: ReactNode` — texto secundário no header.",
          "- `headerAction?: ReactNode` — slot à direita do header (badges, menus, ações rápidas).",
          "- `primaryAction` / `secondaryAction` — as ações como dados: o botão cheio à direita do rodapé (com spinner enquanto a Promise corre) e o contornado antes dele.",
          "- `footer?: ReactNode` — rodapé livre, alinhado à direita, para o que não é um par de ações. Prefira `primaryAction` / `secondaryAction`.",
          '- `padding?: "default" | "compact" | "none"` — respiro do corpo (`none` para tabela edge-to-edge).',
          "- `headingLevel?: 1–6` — nível do `<h*>` do título (padrão 3).",
          "- `loading?: boolean` — linhas de skeleton no lugar do conteúdo; título e ações ficam.",
          "- `children` — conteúdo principal (body).",
          "- Encaminha atributos HTML de `<div>` (`id`, `role`, `aria-*`, `onClick`, …) **exceto** `className` / `style`.",
          "",
          "**Exemplo:**",
          "",
          "```tsx",
          'import { Card } from "@amfernandesinc/ui"',
          "",
          "<Card",
          '  title="Renovação de contrato"',
          '  description="Vencimento em 12 dias"',
          '  primaryAction={{ label: "Renovar", onClick: renovar }}',
          '  secondaryAction={{ label: "Ver contrato", href: "/contratos/c-2026-001" }}',
          ">",
          "  Conteúdo do card...",
          "</Card>",
          "```",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    title: {
      control: "text",
      description: "Título no header. Quando omitido, o header não é renderizado.",
      table: { type: { summary: "ReactNode" } },
    },
    description: {
      control: "text",
      description: "Texto secundário no header (`text-sm text-muted-foreground`).",
      table: { type: { summary: "ReactNode" } },
    },
    headerAction: {
      control: false,
      description: "Slot à direita do header. Aceita badges, botões de menu, etc.",
      table: { type: { summary: "ReactNode" } },
    },
    primaryAction: {
      control: false,
      description:
        "A ação principal como dados (`label`, `onClick` ou `href`, `icon`, `tone`): o botão cheio à direita do rodapé, com spinner enquanto a Promise corre.",
      table: { type: { summary: "PrimaryActionSpec" } },
    },
    secondaryAction: {
      control: false,
      description: "Uma segunda ação, contornada, antes da principal.",
      table: { type: { summary: "ActionSpec" } },
    },
    footer: {
      control: false,
      description:
        "Rodapé livre, alinhado à direita. Para um par de ações, prefira `primaryAction` / `secondaryAction`.",
      table: { type: { summary: "ReactNode" } },
    },
    children: {
      control: false,
      description: "Conteúdo principal do card.",
      table: { type: { summary: "ReactNode" } },
    },
  },
}
export default meta
type Story = StoryObj<typeof Card>

export const Simple: Story = {
  args: {
    children: "Conteúdo simples sem header ou footer.",
  },
  decorators: [frame({ width: 420 })],
  parameters: {
    docs: {
      description: {
        story: "Sem `title`/`description`/`footer`: vira um container puro com padding interno.",
      },
    },
  },
}

export const Default: Story = {
  args: {
    title: "Renovação de contrato",
    description: "Vencimento em 12 dias",
    children: (
      <Typography tone="muted">
        O contrato com a Empresa A vence em 12 dias. Revise os termos antes de prorrogar
        automaticamente.
      </Typography>
    ),
  },
  decorators: [frame({ width: 420 })],
}

export const WithFooter: Story = {
  args: {
    title: "Confirmar publicação",
    description: "Após publicar, o conteúdo ficará visível para todos os times.",
    children: (
      <Typography tone="muted">
        Você pode reverter essa ação a qualquer momento na aba de auditoria.
      </Typography>
    ),
    primaryAction: { label: "Publicar", onClick: fn() },
    secondaryAction: { label: "Cancelar", onClick: fn() },
  },
  decorators: [frame({ width: 480 })],
  parameters: {
    docs: {
      description: {
        story:
          "Corpo de explicação + ações no rodapé: `primaryAction` e `secondaryAction` como dados, a secundária antes da principal.",
      },
    },
  },
}

export const WithAction: Story = {
  args: {
    title: "Status do contrato",
    description: "C-2026-001 · Empresa A",
    headerAction: <Badge>Aprovado</Badge>,
    children: <Typography tone="muted">Próxima revisão programada para 15/06/2026.</Typography>,
  },
  decorators: [frame({ width: 420 })],
  parameters: {
    docs: {
      description: {
        story:
          "Use `headerAction` para colocar status (badge), botão de menu (`MoreHorizontal`) ou ações rápidas alinhadas à direita do header.",
      },
    },
  },
}

export const ContentOnly: Story = {
  decorators: [frame({ width: 420 })],
  render: () => (
    <Card>
      <Stack>
        <Avatar aria-hidden="true" alt="Container puro" fallback={<BoxIcon />} size="lg" />
        <Stack gap="xs">
          <Typography weight="medium">Container puro</Typography>
          <Typography tone="muted">
            Sem header nem footer — Card vira só uma área com padding.
          </Typography>
        </Stack>
      </Stack>
    </Card>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Quando você omite todos os slots, o Card serve como um container leve para qualquer layout interno.",
      },
    },
  },
}

type Proposta = { lead: string; valor: string }
const propostas: Proposta[] = [
  { lead: "Ana Souza", valor: "R$ 1.284.930,00" },
  { lead: "Bruno Lima", valor: "R$ 947.500,00" },
]

export const WithTable: Story = {
  name: "With Table (padding none)",
  decorators: [frame({ width: 480 })],
  render: () => (
    <Card title="Propostas em análise" padding="none">
      <Table
        aria-label="Propostas em análise"
        columns={[
          { header: "Lead", cell: (proposta: Proposta) => proposta.lead },
          { header: "Valor", cell: (proposta: Proposta) => proposta.valor, numeric: true },
        ]}
        rows={propostas}
        getRowId={(proposta) => proposta.lead}
      />
    </Card>
  ),
  parameters: {
    docs: {
      description: {
        story:
          '`padding="none"` deixa a tabela encostar na borda do Card, sem margem dupla. `"compact"` reduz o respiro para painéis densos.',
      },
    },
  },
}

export const LoadingWithoutPadding: Story = {
  name: "Loading (padding none)",
  decorators: [frame({ width: 480 })],
  render: () => (
    <Card title="Propostas em análise" padding="none" loading>
      <Table
        aria-label="Propostas em análise"
        columns={[
          { header: "Lead", cell: (proposta: Proposta) => proposta.lead },
          { header: "Valor", cell: (proposta: Proposta) => proposta.valor, numeric: true },
        ]}
        rows={propostas}
        getRowId={(proposta) => proposta.lead}
      />
    </Card>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Com `padding="none"`, o conteúdo encosta na borda, mas o skeleton do `loading` não: ele fica com o respiro padrão, alinhado ao título.',
      },
    },
  },
  play: async ({ canvasElement }) => {
    const box = (slot: string) =>
      (canvasElement.querySelector(`[data-slot="${slot}"]`) as HTMLElement).getBoundingClientRect()
    // The lines start where the title starts, and stop short of the edges.
    await expect(box("skeleton-line").left).toBe(box("card-title").left)
    await expect(box("card").bottom - box("skeleton-group").bottom).toBeGreaterThanOrEqual(24)
  },
}

export const MetricCard: Story = {
  decorators: [frame({ width: 280 })],
  render: () => (
    <KpiCard
      label="Receita do mês"
      value="R$ 248.320"
      description="+12,4% vs. mês anterior"
      trend={{
        data: [182, 196, 205, 214, 221, 248],
        label: "Receita nos últimos 6 meses, de R$ 182 mil para R$ 248 mil",
      }}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Um indicador de dashboard não se monta num `Card`: o `KpiCard` já traz o rótulo, o número, a comparação e a tendência.",
      },
    },
  },
}

export const CardGrid: Story = {
  render: () => (
    <Grid columns={3}>
      <Card
        title="Contratos ativos"
        headerAction={<Badge variant="secondary">147</Badge>}
        footer={
          <Button variant="ghost" icon={<ArrowUpRightIcon />} iconPosition="end">
            Ver todos
          </Button>
        }
      >
        <Typography tone="muted">
          Soma de R$ 4,2M em obrigações vigentes neste trimestre.
        </Typography>
      </Card>
      <Card
        title="Pendentes de revisão"
        headerAction={<Badge variant="destructive">5</Badge>}
        footer={
          <Button variant="ghost" icon={<ArrowUpRightIcon />} iconPosition="end">
            Revisar
          </Button>
        }
      >
        <Typography tone="muted">Documentos aguardando assinatura há mais de 7 dias.</Typography>
      </Card>
      <Card
        title="Equipe"
        headerAction={
          <IconButton variant="ghost" icon={<MoreHorizontalIcon />} label="Mais ações" />
        }
        footer={
          <Button variant="ghost" icon={<ArrowUpRightIcon />} iconPosition="end">
            Gerenciar
          </Button>
        }
      >
        <Typography tone="muted">12 advogados, 4 estagiários, 3 administrativos.</Typography>
      </Card>
    </Grid>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Grid de cards em dashboards — `title` + `headerAction` + body curto + footer com CTA.",
      },
    },
  },
}
