import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, within } from "@storybook/test"
import { BellIcon, CheckCircle2Icon, ClockIcon, XCircleIcon } from "lucide-react"

import { formatCount } from "../lib/format-count"
import { Badge } from "./badge"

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
          "- `shape` — `default` (chip) ou `counter` (pílula 20px para contagem sobre ícone).",
          "- `href` / `target` / `rel` — vira link real (`<a>`, ou o `Link` do roteador com o `renderLink` do `UIProvider`). Não há `asChild` nem `className`.",
          "- `children` — texto, número ou JSX (incluindo ícones).",
          "- A cor é a `variant`. Categoria usa `Token`.",
          "",
          "**Exemplo:**",
          "",
          "```tsx",
          'import { Badge } from "@amfernandesinc/ui"',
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
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="default">default</Badge>
      <Badge variant="secondary">secondary</Badge>
      <Badge variant="destructive">destructive</Badge>
      <Badge variant="info">info</Badge>
      <Badge variant="success">success</Badge>
      <Badge variant="warning">warning</Badge>
      <Badge variant="outline">outline</Badge>
    </div>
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

export const DotInTable: Story = {
  render: () => (
    <div className="w-96 overflow-hidden rounded-container border border-border-strong bg-card text-sm">
      {(
        [
          ["Ana Souza", "success", "Aprovado"],
          ["Bruno Lima", "warning", "Pendente"],
          ["Carla Dias", "info", "Novo"],
          ["Diego Rocha", "destructive", "Perdido"],
        ] as const
      ).map(([name, variant, label], index) => (
        <div
          key={name}
          className={`grid grid-cols-2 items-center px-4 py-2.5 ${index ? "border-t" : ""}`}
        >
          <span className="font-medium">{name}</span>
          <Badge variant={variant} dot>
            {label}
          </Badge>
        </div>
      ))}
    </div>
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
    <div className="flex flex-wrap items-center gap-2">
      <Badge>
        <CheckCircle2Icon className="mr-1 size-3" />
        Aprovado
      </Badge>
      <Badge variant="secondary">
        <ClockIcon className="mr-1 size-3" />
        Pendente
      </Badge>
      <Badge variant="destructive">
        <XCircleIcon className="mr-1 size-3" />
        Rejeitado
      </Badge>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: "Badges com ícone do `lucide-react` para reforçar a semântica visual de status.",
      },
    },
  },
}

export const AsCounter: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      {[3, 42, 999, 9999, 12345].map((n) => (
        <div key={n} className="relative inline-flex">
          <BellIcon className="size-6 text-muted-foreground" />
          <span className="absolute -right-2 -top-2">
            <Badge shape="counter" variant="destructive">
              {formatCount(n)}
            </Badge>
          </span>
        </div>
      ))}
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: [
          '`shape="counter"` — pílula 20px para contagem sobre ícone (notificações, mensagens).',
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
  render: () => (
    <p className="max-w-md text-sm">
      A versão atual é <Badge variant="outline">v10.0.0</Badge> e ainda está em{" "}
      <Badge variant="secondary">beta</Badge>. Reporte bugs no canal <Badge>#design-system</Badge>.
    </p>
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
    <div className="flex flex-wrap items-center gap-2">
      <Badge href="/tags/beta" variant="outline">
        Beta
      </Badge>
      <Badge href="/status/aprovado" variant="success" target="_blank">
        Aprovado
      </Badge>
    </div>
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
