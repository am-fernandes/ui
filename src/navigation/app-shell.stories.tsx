import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, userEvent, within } from "@storybook/test"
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

import { Button } from "../primitives/button"
import { IconButton } from "../primitives/icon-button"
import { Input } from "../primitives/input"
import { Skeleton, SkeletonGroup } from "../primitives/skeleton"
import { AppShell, type AppShellItem, useAppShell } from "./app-shell"

const STORAGE_KEY = "amf-ui:sidebar:collapsed"

function CountBadge({ value }: { value: number }) {
  return (
    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1.5 text-xs font-medium text-destructive-foreground">
      {value}
    </span>
  )
}

const items: AppShellItem[] = [
  { id: "leads", label: "Leads", icon: Users, href: "#leads", badge: <CountBadge value={3} /> },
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
        badge: <CountBadge value={2} />,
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

const brand = (
  <div
    aria-hidden
    className="grid size-full place-items-center bg-primary font-mono text-sm font-semibold text-primary-foreground"
  >
    D
  </div>
)

function NavbarContent() {
  const { isMobile } = useAppShell()
  return (
    <>
      {isMobile ? (
        <span className="ml-auto">
          <IconButton
            variant="ghost"
            size="lg"
            icon={<Search className="size-5" />}
            label="Buscar no sistema"
          />
        </span>
      ) : (
        <div className="w-80 max-w-full">
          <Input
            label="Buscar no sistema"
            labelPosition="hidden"
            placeholder="Buscar no sistema"
            leadingIcon={<Search className="size-4" />}
          />
        </div>
      )}
      <span className={isMobile ? undefined : "ml-auto"}>
        <IconButton
          variant="ghost"
          size={isMobile ? "lg" : "md"}
          icon={<Bell className="size-5" />}
          label="Notificações"
        />
      </span>
    </>
  )
}

const account = { name: "Usuário", onSignOut: () => {} }

function LeadsPage({ rows = 24 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Leads</h1>
        <Button>Novo lead</Button>
      </div>
      {/* On narrow screens the table scrolls sideways: the scroll region must
          be reachable by keyboard (axe scrollable-region-focusable). */}
      <section
        aria-label="Tabela de leads"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: keyboard access to a scrollable region
        tabIndex={0}
        className="overflow-x-auto rounded-md border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="bg-muted text-muted-foreground">
            <tr>
              <th className="px-3 py-2.5 font-medium">Nome</th>
              <th className="px-3 py-2.5 font-medium">Telefone</th>
              <th className="px-3 py-2.5 font-medium">Origem</th>
              <th className="px-3 py-2.5 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows }, (_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: static demo rows
              <tr key={i} className="border-t">
                <td className="px-3 py-2.5">Lead {i + 1}</td>
                <td className="px-3 py-2.5 font-mono tabular-nums">
                  (11) 9{String(i).padStart(4, "0")}-0000
                </td>
                <td className="px-3 py-2.5">Site</td>
                <td className="px-3 py-2.5">Novo</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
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
          "- **Loading** — `loading` skeletoniza o shell (menu, brand). A conta é separada: use `accountLoading` quando só o usuário ainda não chegou.",
          "- **Roteador** — `renderLink` nos itens do menu (mesmo contrato de `Button`/`Breadcrumb`).",
          "- **Tema** — com `UIProvider theme={false}` (ou `next-themes`), passe `themeToggle={false}` para não desenhar o seletor no pé do menu.",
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
        <div data-testid="app-shell-frame" className="h-[640px] overflow-hidden border">
          <Story />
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
    renderLink: {
      control: false,
      description: "Link do roteador para itens com `href`.",
      table: { type: { summary: "RenderLink" } },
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
          "`loading` troca as peças do shell por skeletons, fora da ordem do Tab: o botão de recolher, o botão de menu do celular, cada item (bloco do ícone e barra da largura do rótulo) e o `brandText` em texto. A conta segue `account`/`accountLoading` em separado. Marca, `footer`, `navbar` e a página são seus: passe skeletons neles também, e a página dentro de um `SkeletonGroup`.",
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
            badge: <CountBadge value={3} />,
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

export const RailWithoutIcons: Story = {
  args: {
    defaultCollapsed: true,
    items: [
      { id: "leads", label: "Leads", href: "#leads", badge: <CountBadge value={3} /> },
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
    children: (
      <div className="grid h-full min-h-[480px] place-items-center bg-muted text-sm text-muted-foreground">
        Mapa / quadro de borda a borda
      </div>
    ),
  },
}

export const UnderTitleBar: Story = {
  args: {
    brand,
    brandText: "Nexus",
    defaultCollapsed: false,
    navbar: <NavbarContent />,
  },
  render: (args) => (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex h-8 shrink-0 items-center border-b px-2.5 text-xs font-medium">
        Nexus Tickets
      </div>
      <div className="min-h-0 flex-1 overflow-hidden">
        <AppShell {...args} />
      </div>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "O shell ocupa a altura da tela (`h-dvh`), também quando a página desenha uma barra acima dele.",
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
