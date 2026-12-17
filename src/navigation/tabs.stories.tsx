import type { Meta, StoryObj } from "@storybook/react-vite"
import { useEffect, useRef, useState } from "react"
import { expect, userEvent, within } from "storybook/test"

import { frame } from "../../.storybook/frame"
import { Card } from "../data/card"
import { Badge } from "../primitives/badge"
import { Input } from "../primitives/input"
import { Stack } from "../primitives/stack"
import { Typography } from "../primitives/typography"
import { Tabs } from "./tabs"

const meta: Meta<typeof Tabs> = {
  title: "Navigation/Tabs",
  component: Tabs,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: [
          "Tabs data-driven baseado em `@radix-ui/react-tabs`. Cada aba é descrita por um `TabsItemData` — label, conteúdo e flags opcionais (badge, disabled).",
          "",
          "**Props:**",
          "- `items: TabsItemData[]` — abas + conteúdos.",
          "- `defaultValue?: string` — aba inicial (uncontrolled). Default: a primeira aba habilitada.",
          "- `value?` / `onValueChange?` — modo controlled.",
          "- `orientation?: 'horizontal' | 'vertical'` — layout das abas. Default `'horizontal'`.",
          "- `fill?: boolean` — ocupa a altura do container (lista + painel esticam). Útil em shells/painéis.",
          "- `keepMounted?: boolean` — mantém os painéis no DOM (escondidos), para formulários, filtros e uploads não zerarem ao trocar de aba. Sem ele, o painel inativo é desmontado.",
          "- `lazy?: boolean` — com `keepMounted`, monta cada painel só na primeira visita (e o mantém depois).",
          "- Não há `className` / `style`.",
          "",
          "**Shape do item (`TabsItemData`):**",
          "```ts",
          "interface TabsItemData {",
          "  value: string                  // chave estável",
          "  label: React.ReactNode         // texto do trigger",
          "  content: React.ReactNode       // conteúdo do painel",
          "  badge?: React.ReactNode        // pílula opcional ao lado do label",
          "  disabled?: boolean             // bloqueia seleção",
          "}",
          "```",
          "",
          "**Exemplo de uso:**",
          "",
          "```tsx",
          'import { Tabs } from "@amfernandesinc/ui"',
          "",
          "<Tabs",
          '  defaultValue="overview"',
          "  items={[",
          '    { value: "overview", label: "Visão geral", content: <Overview /> },',
          '    { value: "billing",  label: "Cobrança",    content: <Billing /> },',
          "  ]}",
          "/>",
          "```",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    items: {
      control: false,
      description: "Lista de abas (`TabsItemData[]`).",
      table: { type: { summary: "TabsItemData[]" } },
    },
    defaultValue: {
      control: "text",
      description: "Aba inicial (uncontrolled).",
      table: { type: { summary: "string" } },
    },
    value: {
      control: false,
      description: "Aba controlada. Use junto com `onValueChange`.",
      table: { type: { summary: "string" } },
    },
    onValueChange: {
      control: false,
      description: "Disparado ao trocar de aba.",
      table: { type: { summary: "(value: string) => void" }, category: "Eventos" },
    },
    orientation: {
      control: "inline-radio",
      options: ["horizontal", "vertical"],
      description: "Layout das abas.",
      table: {
        type: { summary: "'horizontal' | 'vertical'" },
        defaultValue: { summary: "'horizontal'" },
      },
    },
    fill: {
      control: "boolean",
      description: "Ocupa a altura do container (lista + painel).",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } },
    },
    keepMounted: {
      control: "boolean",
      description: "Mantém os painéis no DOM (escondidos) ao trocar de aba.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } },
    },
    lazy: {
      control: "boolean",
      description:
        "Com `keepMounted`, monta cada painel na primeira visita e o mantém. Sem `keepMounted`, só o painel ativo existe, com ou sem `lazy`.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } },
    },
  },
}
export default meta
type Story = StoryObj<typeof Tabs>

const baseItems = [
  {
    value: "overview",
    label: "Visão geral",
    content: <Typography>Resumo da conta, métricas chave e atalhos.</Typography>,
  },
  {
    value: "billing",
    label: "Cobrança",
    content: <Typography>Faturas, formas de pagamento e histórico.</Typography>,
  },
  {
    value: "team",
    label: "Equipe",
    content: <Typography>Membros, convites e permissões.</Typography>,
  },
]

export const Default: Story = {
  args: { defaultValue: "overview", items: baseItems },
  decorators: [frame({ width: 520 })],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const tabs = canvas.getAllByRole("tab")
    await expect(tabs[0]).toHaveAttribute("aria-selected", "true")
    await userEvent.click(tabs[1]!)
    await expect(tabs[1]).toHaveAttribute("aria-selected", "true")
  },
}

export const WithoutDefault: Story = {
  args: { items: baseItems },
  parameters: {
    docs: {
      description: {
        story: "Sem `value` nem `defaultValue`, a primeira aba habilitada começa aberta.",
      },
    },
  },
  decorators: [frame({ width: 520 })],
}

const leadTabs = [
  "Resumo",
  "Dados pessoais",
  "Contatos",
  "Imóveis de interesse",
  "Propostas",
  "Documentos",
  "Histórico",
  "Tarefas",
].map((label, i) => ({
  value: `aba-${i + 1}`,
  label,
  content: <Typography>{label} do lead.</Typography>,
}))

export const ManyTabs: Story = {
  args: { items: leadTabs },
  parameters: {
    docs: {
      description: {
        story:
          "Quando as abas não cabem (a ficha de um lead no celular), a lista rola de lado e a aba ativa fica sempre à vista.",
      },
    },
  },
  decorators: [frame({ maxWidth: 448 })],
}

export const WithBadge: Story = {
  args: {
    defaultValue: "inbox",
    items: [
      {
        value: "inbox",
        label: "Caixa de entrada",
        badge: <Badge shape="counter">12</Badge>,
        content: <Typography>Você tem 12 mensagens não lidas.</Typography>,
      },
      {
        value: "snoozed",
        label: "Adiados",
        badge: (
          <Badge variant="secondary" shape="counter">
            3
          </Badge>
        ),
        content: <Typography>3 mensagens retornam amanhã.</Typography>,
      },
      {
        value: "archive",
        label: "Arquivados",
        content: <Typography>Histórico completo.</Typography>,
      },
    ],
  },
  decorators: [frame({ width: 520 })],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const list = canvas.getByRole("tablist")
    // `secondary` is the colour of the track: on an inactive tab the count
    // must still read as a pill, in both themes.
    const count = within(canvas.getByRole("tab", { name: /Adiados/ })).getByText("3")
    const root = document.documentElement
    const still = document.createElement("style")
    still.textContent = "*,*::before,*::after{transition:none!important}"
    document.head.append(still)
    try {
      for (const dark of [false, true]) {
        root.classList.toggle("dark", dark)
        await expect(getComputedStyle(count).backgroundColor).not.toBe(
          getComputedStyle(list).backgroundColor,
        )
      }
    } finally {
      root.classList.remove("dark")
      still.remove()
    }
  },
}

export const Vertical: Story = {
  args: {
    orientation: "vertical",
    defaultValue: "perfil",
    items: [
      {
        value: "perfil",
        label: "Perfil",
        content: <Typography>Editar nome, foto e biografia.</Typography>,
      },
      {
        value: "seguranca",
        label: "Segurança",
        content: <Typography>Senha, MFA e sessões.</Typography>,
      },
      {
        value: "notificacoes",
        label: "Notificações",
        content: <Typography>E-mail, push e in-app.</Typography>,
      },
    ],
  },
  decorators: [frame({ width: 640 })],
}

// Painel rico que registra cada vez que é montado — evidencia o efeito de `lazy`.
function MountCounter({ label }: { label: string }) {
  const mountsRef = useRef(0)
  const [, force] = useState(0)
  useEffect(() => {
    mountsRef.current += 1
    force((n) => n + 1)
    return () => {}
  }, [])
  return (
    <Card padding="compact">
      <Typography weight="medium">{label}</Typography>
      <Typography variant="caption" as="p">
        Montagens nesta sessão: {mountsRef.current}
      </Typography>
    </Card>
  )
}

export const Lazy: Story = {
  args: {
    lazy: true,
    defaultValue: "a",
    items: [
      { value: "a", label: "Painel A", content: <MountCounter label="Painel A" /> },
      { value: "b", label: "Painel B", content: <MountCounter label="Painel B" /> },
      { value: "c", label: "Painel C", content: <MountCounter label="Painel C" /> },
    ],
  },
  parameters: {
    docs: {
      description: {
        story:
          "Sem `keepMounted`, só o painel ativo fica montado, com ou sem `lazy`: o contador volta a 1 a cada troca de aba. Veja `KeepMounted` para guardar o estado dos painéis.",
      },
    },
  },
  decorators: [frame({ width: 520 })],
}

export const KeepMounted: Story = {
  args: {
    keepMounted: true,
    defaultValue: "dados",
    items: [
      {
        value: "dados",
        label: "Dados",
        content: <Input label="Nome completo" />,
      },
      {
        value: "endereco",
        label: "Endereço",
        content: <Input label="CEP" />,
      },
    ],
  },
  parameters: {
    docs: {
      description: {
        story:
          "Com `keepMounted`, os painéis ficam no DOM (escondidos): o que foi digitado num campo não controlado continua lá ao voltar à aba. Some `lazy` para montar cada painel só na primeira visita.",
      },
    },
  },
  decorators: [frame({ width: 520 })],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.type(canvas.getByRole("textbox", { name: "Nome completo" }), "Maria")
    await userEvent.click(canvas.getByRole("tab", { name: "Endereço" }))
    await expect(canvas.getByRole("textbox", { name: "CEP" })).toBeVisible()
    await userEvent.click(canvas.getByRole("tab", { name: "Dados" }))
    await expect(canvas.getByRole("textbox", { name: "Nome completo" })).toHaveValue("Maria")
  },
}

export const Disabled: Story = {
  args: {
    defaultValue: "a",
    items: [
      { value: "a", label: "Ativo", content: <Typography>Painel ativo.</Typography> },
      {
        value: "b",
        label: "Bloqueado",
        disabled: true,
        content: <Typography>Indisponível.</Typography>,
      },
      { value: "c", label: "Outro", content: <Typography>Outro painel.</Typography> },
    ],
  },
  decorators: [frame({ width: 520 })],
}

export const Controlled: Story = {
  decorators: [frame({ width: 520 })],
  render: () => {
    const [value, setValue] = useState("overview")
    return (
      <Stack>
        <Tabs items={baseItems} value={value} onValueChange={setValue} />
        <Typography tone="muted">
          Aba ativa: <code>{value}</code>
        </Typography>
      </Stack>
    )
  },
}
