import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  Bell,
  Calculator,
  CalendarRange,
  ClipboardList,
  FileText,
  Monitor,
  RefreshCw,
  Search,
  Table2,
  Users,
} from "lucide-react"
import { expect, userEvent, within } from "storybook/test"

import { StoryFrame } from "../../.storybook/frame"
import { MapPlaceholder, WindowTitleBar } from "../../.storybook/stand-ins"
import { Card } from "../data/card"
import { Table } from "../data/table"
import { Badge } from "../primitives/badge"
import { Button } from "../primitives/button"
import { ButtonGroup } from "../primitives/button-group"
import { IconButton } from "../primitives/icon-button"
import { Input } from "../primitives/input"
import { Skeleton, SkeletonGroup } from "../primitives/skeleton"
import { Typography } from "../primitives/typography"
import { AppShell, type AppShellItem, useAppShell } from "./app-shell"
import { PageLayout } from "./page-layout"

const STORAGE_KEY = "amf-ui:sidebar:collapsed"

const items: AppShellItem[] = [
  {
    id: "leads",
    label: "Leads",
    icon: Users,
    href: "#leads",
    badge: (
      <Badge variant="destructive" shape="counter">
        3
      </Badge>
    ),
  },
  { id: "calculadora", label: "Calculadora", icon: Calculator, href: "#calculadora" },
  {
    id: "propostas",
    label: "Propostas",
    icon: FileText,
    defaultOpen: true,
    items: [
      {
        id: "pendentes",
        label: "Pendentes",
        href: "#pendentes",
        badge: (
          <Badge variant="destructive" shape="counter">
            2
          </Badge>
        ),
      },
      { id: "aprovadas", label: "Aprovadas", href: "#aprovadas" },
      { id: "vendidas", label: "Vendidas", href: "#vendidas" },
    ],
  },
  { id: "csv", label: "Ações CSV", icon: ClipboardList, href: "#csv" },
  { id: "graficos", label: "Gráficos", icon: Monitor, href: "#graficos" },
  { id: "rotinas", label: "Rotinas", icon: RefreshCw, href: "#rotinas" },
  { id: "cronograma", label: "Cronograma de Obra", icon: CalendarRange, href: "#cronograma" },
]

// The app's logo: an `<img>` or `<svg>` with no class, sized by the shell.
const brand = (
  <svg viewBox="0 0 32 32" aria-hidden="true">
    <rect width="32" height="32" fill="var(--primary)" />
    <text
      x="16"
      y="16"
      dominantBaseline="central"
      textAnchor="middle"
      fill="var(--primary-foreground)"
      fontFamily="var(--font-mono)"
      fontSize="14"
      fontWeight="600"
    >
      D
    </text>
  </svg>
)

function NavbarContent() {
  const { isMobile } = useAppShell()
  const notifications = (
    <IconButton
      variant="ghost"
      size={isMobile ? "lg" : "md"}
      icon={<Bell />}
      label="Notificações"
    />
  )
  if (isMobile) {
    return (
      <ButtonGroup align="end">
        <IconButton variant="ghost" size="lg" icon={<Search />} label="Buscar no sistema" />
        {notifications}
      </ButtonGroup>
    )
  }
  return (
    <>
      <Input
        label="Buscar no sistema"
        labelPosition="hidden"
        placeholder="Buscar no sistema"
        leadingIcon={<Search />}
      />
      <ButtonGroup align="end">{notifications}</ButtonGroup>
    </>
  )
}

const account = { name: "Usuário", onSignOut: () => {} }

interface Lead {
  id: string
  nome: string
  telefone: string
  origem: string
  status: string
}

// More rows than the 640px frame holds: the content scrolls, the shell stays.
const leads: Lead[] = Array.from({ length: 24 }, (_, i) => ({
  id: String(i + 1),
  nome: `Lead ${i + 1}`,
  telefone: `(11) 9${String(i).padStart(4, "0")}-0000`,
  origem: "Site",
  status: "Novo",
}))

function LeadsPage() {
  return (
    <PageLayout title="Leads" actions={<Button>Novo lead</Button>}>
      <Card padding="none">
        <Table
          aria-label="Tabela de leads"
          columns={[
            { header: "Nome", cell: (lead: Lead) => lead.nome },
            {
              header: "Telefone",
              cell: (lead: Lead) => (
                <Typography as="span" mono tabular>
                  {lead.telefone}
                </Typography>
              ),
            },
            { header: "Origem", cell: (lead: Lead) => lead.origem },
            { header: "Status", cell: (lead: Lead) => lead.status },
          ]}
          rows={leads}
          getRowId={(lead) => lead.id}
        />
      </Card>
    </PageLayout>
  )
}

const meta: Meta<typeof AppShell> = {
  title: "Navigation/AppShell",
  component: AppShell,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: [
          "Moldura da aplicação: menu lateral, navbar opcional e a área de conteúdo — a única que rola.",
          "",
          "- **Menu** — header opcional (`brand` + `brandText`), os `items`, um `footer` livre e, colada no pé, a linha da conta. O botão de recolher fica acima dela; a escolha vai para o localStorage (`storageKey` troca a chave, `false` desliga) ou fica com você (`collapsed` + `onCollapsedChange`).",
          "- **Conta e tema** — `account` desenha avatar, nome e sair, sempre nessa ordem, com o seletor de tema entre o nome e o sair. Sem `account`, fica só o tema. `avatar: false` tira o círculo. Não há prop para mover nada disso. `theme` aponta a instância do `createTheme` quando a chave não é a padrão.",
          "- **Navbar** — barra fixa opcional acima do conteúdo, com 64px, a mesma altura do header do menu: as duas bordas ficam na mesma linha.",
          '- **Conteúdo** — `children` dentro de `<main id="conteudo">`, com padding padrão (24px no desktop, 16px no mobile). `contentPadding={false}` desliga.',
          "- **Mobile (< 768px)** — barra de 64px com botão de menu, marca e a navbar à direita. O menu abre num painel à esquerda e fecha ao escolher um item.",
          "",
          "`useAppShell()` devolve `{ collapsed, isMobile, closeMenu, toggle }` para o footer, a navbar e a página adaptarem o próprio conteúdo (`toggle` recolhe ou expande, para um atalho de teclado).",
          "",
          'Altura: `height="viewport"` (padrão, `h-dvh`) ou `height="container"` (`h-full`) sob outra barra fixa. Não há `className`.',
          "- **Loading** — `loading` skeletoniza as peças do shell: os itens do menu, os botões de recolher e de menu do celular, o `brandText` dado como texto e a faixa da conta. A marca (`brand`), o `footer` e a `navbar` são seus. `accountLoading` skeletoniza só a faixa da conta, quando só o usuário ainda não chegou.",
          "- **Roteador** — o `renderLink` do `UIProvider` vale para os itens do menu (e para `Button`, `Breadcrumb` e todo link da lib).",
          "- **Tema** — com `UIProvider theme={false}` (`next-themes` dono da classe), o shell não desenha o seletor no pé do menu; `themeToggle` traz de volta.",
          "Preferível montar `<UIProvider>` na raiz: o shell herda o tema automaticamente.",
        ].join("\n"),
      },
    },
  },
  decorators: [
    (Story) => {
      // Each story starts from its own `defaultCollapsed`, not from whatever
      // the previous story left in localStorage.
      try {
        window.localStorage.removeItem(STORAGE_KEY)
      } catch {
        // Storage blocked: nothing to reset.
      }
      return (
        <div data-testid="app-shell-frame">
          <StoryFrame height={640}>
            <Story />
          </StoryFrame>
        </div>
      )
    },
  ],
  args: {
    items,
    isActive: (item) => item.id === "leads",
    children: <LeadsPage />,
    height: "container",
  },
  argTypes: {
    height: {
      control: "inline-radio",
      options: ["viewport", "container"],
      description: "`viewport` = `h-dvh`; `container` = `h-full` sob outra barra fixa.",
      table: {
        type: { summary: '"viewport" | "container"' },
        defaultValue: { summary: '"viewport"' },
      },
    },
    contentPadding: {
      control: "boolean",
      description: "Padding de 24px no desktop e 16px no mobile no `<main>`.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "true" } },
    },
    themeToggle: {
      control: "boolean",
      description: "Desenha o seletor de tema na faixa da conta.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "true" } },
    },
    defaultCollapsed: {
      control: "boolean",
      description: "Estado inicial do menu quando não há escolha salva.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "true" } },
    },
    collapsed: {
      control: "boolean",
      description: "Modo controlado do menu recolhido; use com `onCollapsedChange`.",
      table: { type: { summary: "boolean" } },
    },
    loading: {
      control: "boolean",
      description: "Skeletoniza as peças do shell; a conta usa `accountLoading`.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } },
    },
    accountLoading: {
      control: "boolean",
      description: "Skeletoniza só a faixa da conta, sem mexer no resto do shell.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } },
    },
    storageKey: {
      control: "text",
      description: "Chave do localStorage do menu recolhido; `false` não persiste.",
      table: { type: { summary: "string | false" } },
    },
    items: {
      control: false,
      description: "Itens do menu (`AppShellItem[]`).",
      table: { type: { summary: "AppShellItem[]" } },
    },
    isActive: {
      control: false,
      description: "Marca o item da página atual.",
      table: { type: { summary: "(item) => boolean" } },
    },
    brand: {
      control: false,
      description: "Marca no topo do menu e na barra mobile.",
      table: { type: { summary: "ReactNode" } },
    },
    brandText: {
      control: false,
      description: "Nome do produto ao lado da marca.",
      table: { type: { summary: "ReactNode" } },
    },
    onBrandClick: {
      control: false,
      description: "Torna a marca um botão.",
      table: { category: "Eventos" },
    },
    navbar: {
      control: false,
      description: "Barra fixa acima do conteúdo.",
      table: { type: { summary: "ReactNode" } },
    },
    footer: {
      control: false,
      description: "Área livre acima da faixa da conta.",
      table: { type: { summary: "ReactNode" } },
    },
    account: {
      control: false,
      description: "Conta no pé do menu (`name`, `onSignOut`, `src`, `avatar`).",
      table: { type: { summary: "AppShellAccount" } },
    },
    theme: {
      control: false,
      description: "Store de tema; herda do `UIProvider`.",
      table: { type: { summary: "Theme" } },
    },
    onCollapsedChange: {
      control: false,
      description: "Avisa a troca do menu recolhido.",
      table: { category: "Eventos" },
    },
    railGroups: {
      control: "inline-radio",
      options: ["flyout", "expand"],
      description:
        'O que um grupo faz no trilho: `"flyout"` abre os links num menu ao lado; `"expand"` expande o menu só com aquele grupo aberto.',
      table: { defaultValue: { summary: '"flyout"' } },
    },
    openGroups: {
      control: false,
      description:
        "Grupos abertos por `id` (controlado). Grupo fora do objeto segue `defaultOpen`.",
      table: { type: { summary: "Record<string, boolean>" } },
    },
    onOpenGroupsChange: {
      control: false,
      description: "Avisa os grupos abertos quando um abre ou fecha.",
      table: { category: "Eventos" },
    },
    labels: {
      control: false,
      description: "Textos do shell.",
      table: { type: { summary: "Partial<AppShellLabels>" } },
    },
    mainRef: {
      control: false,
      description: "Ref do `<main>` que rola.",
      table: { type: { summary: "Ref<HTMLElement>" } },
    },
    children: {
      control: false,
      description: "Conteúdo dentro do `<main>`.",
      table: { type: { summary: "ReactNode" } },
    },
  },
}
export default meta
type Story = StoryObj<typeof AppShell>

export const Default: Story = {
  args: {
    brand,
    brandText: "Dash",
    defaultCollapsed: false,
    navbar: <NavbarContent />,
    account,
  },
}

/**
 * Carregando (a sessão sendo conferida): as peças do próprio shell viram
 * blocos e barras nos mesmos lugares; marca, navbar e página são do app.
 */
export const Loading: Story = {
  args: {
    loading: true,
    brand: <Skeleton width="8" height="8" />,
    brandText: "Dash",
    defaultCollapsed: false,
    account,
    children: (
      <SkeletonGroup labels={{ loading: "Carregando leads…" }}>
        <Skeleton height="8" width="48" />
        <Skeleton height="4" width="96" />
        <Skeleton height="64" width="full" />
      </SkeletonGroup>
    ),
  },
  parameters: {
    docs: {
      description: {
        story:
          "`loading` troca as peças do shell por skeletons, fora da ordem do Tab: o botão de recolher, o botão de menu do celular, cada item (bloco do ícone e barra da largura do rótulo) e o `brandText` em texto. A faixa da conta também vira skeleton, como com `accountLoading`. Marca, `footer`, `navbar` e a página são seus: passe skeletons neles também, e a página dentro de um `SkeletonGroup`.",
      },
    },
  },
}

/**
 * Só a conta ainda não chegou: o restante do shell (itens, marca) já é usável.
 */
export const AccountLoading: Story = {
  args: {
    brand,
    brandText: "Dash",
    defaultCollapsed: false,
    navbar: <NavbarContent />,
    accountLoading: true,
  },
  parameters: {
    docs: {
      description: {
        story:
          "`accountLoading` skeletoniza só a faixa da conta no pé do menu, sem misturar com `loading` do restante do shell. Use quando a sessão/usuário ainda está a caminho e o menu já pode ser mostrado.",
      },
    },
  },
}

export const Collapsed: Story = {
  args: {
    brand,
    brandText: "Dash",
    defaultCollapsed: true,
    navbar: <NavbarContent />,
    account,
  },
  parameters: {
    docs: {
      description: {
        story:
          "Trilho de 64px com tooltip nos itens. A conta fica em coluna: avatar, tema e sair. O nome some.",
      },
    },
  },
}

export const WithSections: Story = {
  args: {
    brand,
    brandText: "Dash",
    defaultCollapsed: false,
    items: [
      { id: "inicio", label: "Início", icon: Monitor, href: "#inicio" },
      {
        id: "vendas",
        type: "section",
        label: "Vendas",
        items: [
          {
            id: "leads",
            label: "Leads",
            icon: Users,
            href: "#leads",
            badge: (
              <Badge variant="destructive" shape="counter">
                3
              </Badge>
            ),
          },
          { id: "calculadora", label: "Calculadora", icon: Calculator, href: "#calculadora" },
        ],
      },
      {
        id: "gestao",
        type: "section",
        label: "Gestão",
        items: [
          {
            id: "financeiro",
            label: "Financeiro",
            icon: Table2,
            href: "#financeiro",
            disabled: true,
            disabledReason: "Disponível para o perfil Gestor",
          },
          {
            id: "manual",
            label: "Manual do corretor",
            icon: FileText,
            href: "https://example.com/manual",
            target: "_blank",
          },
        ],
      },
    ],
    isActive: (item) => item.id === "leads",
  },
  parameters: {
    docs: {
      description: {
        story:
          'Um item `type: "section"` dá título a um grupo de itens (o leitor ouve o título como nome da lista; no trilho vira um divisor). `disabledReason` explica por que um item está desabilitado, num tooltip que também abre pelo teclado. `target: "_blank"` abre o link em outra aba.',
      },
    },
  },
}

const groupedItems: AppShellItem[] = [
  { id: "inicio", label: "Início", icon: Monitor, href: "#inicio" },
  {
    id: "vendas",
    label: "Vendas",
    icon: Calculator,
    items: [
      { id: "leads", label: "Leads", href: "#leads" },
      { id: "propostas", label: "Propostas", href: "#propostas" },
    ],
  },
  {
    id: "cadastros",
    label: "Cadastros",
    icon: Table2,
    items: [
      { id: "empreendimentos", label: "Empreendimentos", href: "#empreendimentos" },
      { id: "usuarios", label: "Usuários", href: "#usuarios" },
    ],
  },
]

export const RailGroupsExpand: Story = {
  name: "Rail Groups Expand",
  args: {
    brand,
    brandText: "Dash",
    defaultCollapsed: true,
    storageKey: false,
    railGroups: "expand",
    items: groupedItems,
    isActive: (item) => item.id === "usuarios",
    account,
  },
  parameters: {
    docs: {
      description: {
        story:
          'Com `railGroups="expand"`, clicar num grupo do trilho expande o menu com só aquele grupo aberto, em vez do menu flutuante. O outro grupo fecha, mesmo o da página atual, e passa a marcá-la. O foco vai para o grupo aberto. Para decidir os grupos de fora (abrir todos ao expandir pelo botão, por exemplo), use `openGroups` e `onOpenGroupsChange`.',
      },
    },
  },
  play: async ({ canvasElement }) => {
    // The rail only exists from 768px up.
    if (window.innerWidth < 768) return
    const canvas = within(canvasElement)
    const aside = canvasElement.querySelector('[data-slot="app-shell-sidebar"]') as HTMLElement
    await expect(aside).toHaveAttribute("data-state", "collapsed")
    await userEvent.click(canvas.getByRole("button", { name: "Vendas" }))
    await expect(aside).toHaveAttribute("data-state", "expanded")
    const vendas = canvas.getByRole("button", { name: "Vendas" })
    await expect(vendas).toHaveAttribute("aria-expanded", "true")
    await expect(vendas).toHaveFocus()
    await expect(canvas.getByRole("button", { name: "Cadastros" })).toHaveAttribute(
      "aria-expanded",
      "false",
    )
  },
}

export const RailWithoutIcons: Story = {
  args: {
    defaultCollapsed: true,
    items: [
      {
        id: "leads",
        label: "Leads",
        href: "#leads",
        badge: (
          <Badge variant="destructive" shape="counter">
            3
          </Badge>
        ),
      },
      { id: "propostas", label: "Propostas", href: "#propostas" },
      { id: "obras", label: "Obras", href: "#obras" },
    ],
    isActive: (item) => item.id === "leads",
  },
  parameters: {
    docs: {
      description: {
        story:
          "No trilho, um item sem `icon` mostra a inicial do rótulo, e um `badge` vira um ponto. O rótulo e o badge continuam no nome acessível (o leitor ouve “Leads, 3”).",
      },
    },
  },
}

export const OnlyItems: Story = {
  args: {
    defaultCollapsed: false,
  },
  parameters: {
    docs: {
      description: {
        story:
          "Só `items` é obrigatório. Sem header, navbar, footer e conta, o menu começa direto nos itens. O tema continua no pé.",
      },
    },
  },
}

export const BrandAsBackButton: Story = {
  args: {
    brand,
    brandText: "Dash",
    defaultCollapsed: false,
    onBrandClick: () => {},
    items: [
      { id: "lead", label: "Lead", icon: Users, href: "#lead" },
      { id: "projeto", label: "Projeto", icon: FileText, href: "#projeto" },
      { id: "logs", label: "Logs", icon: Table2, href: "#logs" },
    ],
    isActive: (item) => item.id === "lead",
  },
  parameters: {
    docs: {
      description: {
        story:
          'Com `onBrandClick`, a marca vira um botão ("Voltar" por padrão, troque em `labels.brandAction`). Útil quando o menu muda para os itens de uma entidade.',
      },
    },
  },
}

export const WithoutContentPadding: Story = {
  args: {
    brand,
    brandText: "Dash",
    defaultCollapsed: true,
    contentPadding: false,
    children: <MapPlaceholder />,
  },
}

export const UnderTitleBar: Story = {
  args: {
    brand,
    brandText: "Nexus",
    defaultCollapsed: false,
    navbar: <NavbarContent />,
    height: "container",
  },
  // The window around the shell: a 32px title bar over the 640px frame, and
  // the shell (`height="container"`) in the 608px left under it.
  decorators: [
    (Story) => (
      <>
        <WindowTitleBar title="Nexus Tickets" />
        <StoryFrame height={608}>
          <Story />
        </StoryFrame>
      </>
    ),
  ],
  parameters: {
    docs: {
      description: {
        story:
          'Sob uma barra fixa (a barra de título do Electron, um aviso global), passe `height="container"`: o shell preenche a caixa que sobra embaixo dela (`h-full`), em vez da altura da tela (`h-dvh`).',
      },
    },
  },
}

export const CollapseInteraction: Story = {
  args: {
    brand,
    brandText: "Dash",
    defaultCollapsed: false,
    navbar: <NavbarContent />,
    account,
  },
  parameters: {
    docs: {
      description: {
        story:
          "Teste de interação: o header do menu e a navbar terminam na mesma linha, e o botão do pé do menu alterna entre 256px e o trilho de 64px.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    // The desktop menu only exists from 768px up.
    if (window.innerWidth < 768) return
    const canvas = within(canvasElement)
    const aside = canvasElement.querySelector('[data-slot="app-shell-sidebar"]') as HTMLElement
    const header = canvasElement.querySelector('[data-slot="app-shell-brand"]') as HTMLElement
    const navbar = canvasElement.querySelector('[data-slot="app-shell-navbar"]') as HTMLElement

    const headerBox = header.getBoundingClientRect()
    const navbarBox = navbar.getBoundingClientRect()
    await expect(headerBox.height).toBe(64)
    await expect(navbarBox.height).toBe(64)
    await expect(headerBox.bottom).toBe(navbarBox.bottom)

    await expect(aside.getBoundingClientRect().width).toBe(256)
    await userEvent.click(canvas.getByRole("button", { name: "Recolher menu" }))
    await expect(aside).toHaveAttribute("data-state", "collapsed")
    await expect(canvas.queryByText("Usuário")).not.toBeInTheDocument()
    await userEvent.click(canvas.getByRole("button", { name: "Expandir menu" }))
    await expect(aside).toHaveAttribute("data-state", "expanded")
    await expect(canvas.getByText("Usuário")).toBeInTheDocument()
  },
}
