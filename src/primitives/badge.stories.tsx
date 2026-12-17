import type { Meta, StoryObj } from "@storybook/react-vite"
import { CheckCircle2Icon, ClockIcon, XCircleIcon } from "lucide-react"
import { expect, within } from "storybook/test"

import { frame } from "../../.storybook/frame"
import { Card } from "../data/card"
import { Table } from "../data/table"
import { formatCount } from "../lib/format-count"
import { Badge } from "./badge"
import { Inline } from "./inline"
import { Typography } from "./typography"

const meta: Meta<typeof Badge> = {
  title: "Primitives/Badge",
  component: Badge,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: [
          "Etiqueta compacta para status, tags ou contadores.",
          "",
          "**API:**",
          "- `variant` — cor: `default` (primary), `secondary`, `destructive`, `info`, `success`, `warning`, `outline`.",
          "- `dot` — ponto colorido + rótulo, sem fundo. Para tabelas densas.",
          "- `shape` — `default` (chip) ou `counter` (pílula 20px para contagem, no `badge` de um item do `AppShell` ou de uma aba).",
          "- `href` / `target` / `rel` — vira link real (`<a>`, ou o `Link` do roteador com o `renderLink` do `UIProvider`). Não há `asChild` nem `className`.",
          "- `icon` — ícone antes do rótulo, como componente (`icon={CheckCircle2Icon}`); a lib dá 12px e o esconde do leitor de tela. Não aparece com `dot` nem com `counter`.",
          "- `loading` — o status ainda carrega: uma pílula de skeleton no formato do badge, da largura dos `children`.",
          "- `children` — o rótulo: texto ou número. O ícone vai em `icon`.",
          "- A cor é a `variant`. Categoria usa `Token`.",
          "",
          "**Exemplo:**",
          "",
          "```tsx",
          'import { Badge, formatCount } from "@amfernandesinc/ui"',
          "",
          "<Badge>Novo</Badge>",
          '<Badge variant="secondary">Rascunho</Badge>',
          '<Badge shape="counter" variant="destructive">{formatCount(12)}</Badge>',
          '<Badge href="/tags/beta" variant="outline">Beta</Badge>',
          "```",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["default", "secondary", "destructive", "info", "success", "warning", "outline"],
      description: "Cor/estilo do badge.",
      table: {
        type: {
          summary:
            "'default' | 'secondary' | 'destructive' | 'info' | 'success' | 'warning' | 'outline'",
        },
        defaultValue: { summary: "'default'" },
      },
    },
    dot: {
      control: "boolean",
      description: "Ponto + rótulo em vez do fundo cheio.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } },
    },
    shape: {
      control: "inline-radio",
      options: ["default", "counter"],
      description: "Chip padrão ou contador compacto.",
      table: {
        type: { summary: '"default" | "counter"' },
        defaultValue: { summary: '"default"' },
      },
    },
    href: {
      control: "text",
      description: "Quando definido, o badge renderiza como link.",
      table: { type: { summary: "string" } },
    },
    children: {
      control: "text",
      description: "Conteúdo do badge (texto, número ou JSX).",
      table: { type: { summary: "ReactNode" } },
    },
  },
}
export default meta
type Story = StoryObj<typeof Badge>

export const Default: Story = {
  args: { children: "Badge" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText("Badge")).toBeInTheDocument()
  },
}

export const Secondary: Story = {
  args: { variant: "secondary", children: "Rascunho" },
}

export const Destructive: Story = {
  args: { variant: "destructive", children: "Erro" },
}

export const Outline: Story = {
  args: { variant: "outline", children: "Beta" },
}

export const Info: Story = {
  args: { variant: "info", children: "Em andamento" },
}

export const Success: Story = {
  args: { variant: "success", children: "Vendido" },
}

export const Warning: Story = {
  args: { variant: "warning", children: "Atenção" },
}

export const AllVariants: Story = {
  render: () => (
    <Inline>
      <Badge variant="default">default</Badge>
      <Badge variant="secondary">secondary</Badge>
      <Badge variant="destructive">destructive</Badge>
      <Badge variant="info">info</Badge>
      <Badge variant="success">success</Badge>
      <Badge variant="warning">warning</Badge>
      <Badge variant="outline">outline</Badge>
    </Inline>
  ),
  parameters: {
    docs: {
      description: {
        story: "Galeria com todas as 7 variantes lado a lado para comparação visual.",
      },
    },
  },
}

export const Dot: Story = {
  args: { variant: "success", dot: true, children: "Aprovado" },
  parameters: {
    docs: {
      description: {
        story:
          "Com `dot`, o status é um ponto na cor da variante ao lado de texto comum. A cor acelera a leitura e o rótulo carrega o significado.",
      },
    },
  },
}

const LEADS = [
  { name: "Ana Souza", variant: "success", label: "Aprovado" },
  { name: "Bruno Lima", variant: "warning", label: "Pendente" },
  { name: "Carla Dias", variant: "info", label: "Novo" },
  { name: "Diego Rocha", variant: "destructive", label: "Perdido" },
] as const

export const DotInTable: Story = {
  decorators: [frame({ width: 384 })],
  render: () => (
    <Card padding="none">
      <Table
        aria-label="Status dos leads"
        columns={[
          {
            header: "Cliente",
            cell: (lead) => (
              <Typography as="span" weight="medium">
                {lead.name}
              </Typography>
            ),
          },
          {
            header: "Status",
            cell: (lead) => (
              <Badge variant={lead.variant} dot>
                {lead.label}
              </Badge>
            ),
          },
        ]}
        rows={[...LEADS]}
        getRowId={(lead) => lead.name}
      />
    </Card>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Numa tabela, quatro linhas de status não viram quatro blocos de cor. O fundo cheio fica para alertas e contadores.",
      },
    },
  },
}

export const WithIcon: Story = {
  render: () => (
    <Inline>
      <Badge icon={CheckCircle2Icon}>Aprovado</Badge>
      <Badge variant="secondary" icon={ClockIcon}>
        Pendente
      </Badge>
      <Badge variant="destructive" icon={XCircleIcon}>
        Rejeitado
      </Badge>
    </Inline>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`icon` recebe o componente do `lucide-react` (`icon={CheckCircle2Icon}`): a lib dá 12px e o esconde do leitor de tela, que lê o rótulo.",
      },
    },
  },
}

export const AsCounter: Story = {
  render: () => (
    <Inline gap="md">
      {[3, 42, 999, 9999, 12345].map((n) => (
        <Badge key={n} shape="counter" variant="destructive">
          {formatCount(n)}
        </Badge>
      ))}
    </Inline>
  ),
  parameters: {
    docs: {
      description: {
        story: [
          '`shape="counter"` — pílula 20px para contagem (notificações, mensagens), no `badge` de um item do `AppShell` ou de uma aba (`Tabs`). A lib não põe contador sobre um ícone.',
          "",
          "Use `formatCount(count, max?)` para limitar o número — default **9999+**.",
          "",
          "```tsx",
          'import { Badge, formatCount } from "@amfernandesinc/ui"',
          "",
          '<Badge shape="counter" variant="destructive">{formatCount(unreadCount)}</Badge>',
          "```",
        ].join("\n"),
      },
    },
  },
}

export const InText: Story = {
  decorators: [frame({ maxWidth: 448 })],
  render: () => (
    <Typography>
      A versão atual é <Badge variant="outline">v10.0.0</Badge> e ainda está em{" "}
      <Badge variant="secondary">beta</Badge>. Reporte bugs no canal <Badge>#design-system</Badge>.
    </Typography>
  ),
  parameters: {
    docs: {
      description: {
        story: "Badges inline em parágrafos de texto, marcando termos de destaque.",
      },
    },
  },
}

export const AsLink: Story = {
  render: () => (
    <Inline>
      <Badge href="/tags/beta" variant="outline">
        Beta
      </Badge>
      <Badge href="/status/aprovado" variant="success" target="_blank">
        Aprovado
      </Badge>
    </Inline>
  ),
  parameters: {
    docs: {
      description: {
        story: [
          "`href` torna o badge um link real. Para o `Link` do roteador, use o `renderLink` do `UIProvider`.",
          "",
          "Não existe `asChild` — o elemento é sempre `<span>` ou `<a>` controlado pela lib.",
        ].join("\n"),
      },
    },
  },
}
