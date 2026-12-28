# Navegação

Todos os componentes de navegação são dirigidos por dados (`items`, `steps`, `groups`). O `<Link>` do seu roteador entra uma vez, no `renderLink` do `UIProvider`, e vale para todo link da lib. `href` com protocolo inseguro (`javascript:`) é descartado: o item vira botão.

## Roteadores: `renderLink` no `UIProvider`

Um lugar só: `<UIProvider renderLink={…}>` na raiz. Vale para `TextLink`, `Button`, `Badge` e `Token` com `href`, `Breadcrumb` (inclusive as etapas escondidas), `Pagination`, o `back` do `PageLayout`, os itens com `href` do `DropdownMenu` e os itens do `AppShell`; nenhum componente aceita `renderLink` como prop. A lib entrega ao link tudo que um `<a>` recebe (`href`, `className`, `aria-current`, `onClick` da lib, `children`, `ref`). Repasse **todas** as props.

```tsx
// fora da verificação: depende de react-router e next
import { Link as RouterLink } from "react-router"
import NextLink from "next/link"
import { UIProvider } from "@amfernandesinc/ui"

// React Router
export function RaizReactRouter({ children }: { children: React.ReactNode }) {
  return <UIProvider renderLink={({ href, ...props }) => <RouterLink to={href} {...props} />}>{children}</UIProvider>
}

// Next.js (App Router): num arquivo com "use client", por exemplo app/providers.tsx
export function RaizNext({ children }: { children: React.ReactNode }) {
  return <UIProvider renderLink={(props) => <NextLink {...props} />}>{children}</UIProvider>
}
```

No App Router, o `renderLink` é uma função, e função não passa de um Server Component para um de cliente. Monte o `UIProvider` com `renderLink` num componente seu marcado com `"use client"` (o `RaizNext` acima, em `app/providers.tsx`) e use-o no `app/layout.tsx`. Sem `renderLink`, o `UIProvider` pode ir direto no layout.

Sem roteador, não passe nada: a lib usa `<a href>`. Montando as peças do provider soltas, use `<LinkProvider renderLink={…}>`.

## AppShell

O layout do app: menu lateral (recolhível para um trilho de ícones de 64px no desktop, gaveta no celular), barra superior (`navbar`) e a área de conteúdo (`<main id="conteudo">`, a única que rola). Escolha de recolher fica salva no `localStorage` (`storageKey`, um por app).

A conta e o tema ficam numa linha fixa no pé do menu, debaixo de "Recolher menu": avatar, nome, tema, sair. `account` liga a conta (`name`, `onSignOut`, `src` opcional). `avatar: false` tira o círculo, foto e iniciais. Sem `account`, a faixa fica só com o tema. Não há prop de ordem nem de lugar. O `footer` é o que sobra (versão, aviso) e fica acima dessa linha.

`items: AppShellItem[]`: `{ id, label, icon (componente), href, onClick, badge, disabled, disabledReason, items (submenu de um nível), defaultOpen }`, e `{ id, type: "section", label, items }` para títulos de seção. `isActive(item)` marca a página atual.

Grupos (itens com `items`): no menu expandido, o clique abre e fecha o grupo; o grupo da página atual abre sozinho. No trilho, `railGroups` decide o clique: `"flyout"` (padrão) abre os links num menu ao lado do trilho; `"expand"` expande o menu com só aquele grupo aberto e os outros fechados, e o foco vai para o grupo. Não troque o clique do grupo por `onClick` + `collapsed` controlado para imitar isso. Para decidir de fora quais grupos ficam abertos, `openGroups` (`{ [id]: boolean }`, controlado; grupo fora do objeto segue `defaultOpen` e a página atual) com `onOpenGroupsChange`. Para voltar os grupos ao padrão sempre que o menu expandir pelo botão, zere o objeto em `onCollapsedChange` (`if (!collapsed) setGrupos({})`): o clique num grupo do trilho é aplicado depois e continua deixando só ele aberto.

No App Router, o `icon` de cada item é um componente (uma função) e não passa de um Server Component para o `AppShell`: monte o shell com os `items` num componente seu com `"use client"` (`app/shell.tsx`) e use-o no `app/layout.tsx`. O mesmo vale para o `isActive` e o `onClick`. Ver [`setup-and-theming.md`](setup-and-theming.md#nextjs-app-router).

```tsx
import { Building2, ChartColumn, FileText, LayoutDashboard, Settings, Users } from "lucide-react"
import { AppShell, type AppShellItem, Button, ButtonGroup } from "@amfernandesinc/ui"

const items: AppShellItem[] = [
  { id: "painel", label: "Painel", icon: LayoutDashboard, href: "/" },
  {
    id: "vendas",
    type: "section",
    label: "Vendas",
    items: [
      { id: "leads", label: "Leads", icon: Users, href: "/leads", badge: 12 },
      { id: "propostas", label: "Propostas", icon: FileText, href: "/propostas" },
      { id: "relatorios", label: "Relatórios", icon: ChartColumn, href: "/relatorios", disabled: true, disabledReason: "Disponível para o perfil Gestor" },
    ],
  },
  {
    id: "cadastros",
    label: "Cadastros",
    icon: Building2,
    items: [
      { id: "empreendimentos", label: "Empreendimentos", href: "/empreendimentos" },
      { id: "corretores", label: "Corretores", href: "/corretores" },
    ],
  },
  { id: "config", label: "Configurações", icon: Settings, href: "/configuracoes" },
]

export function Layout({
  pathname,
  usuario,
  sair,
  children,
}: {
  pathname: string
  usuario: string
  sair: () => void
  children: React.ReactNode
}) {
  return (
    <AppShell
      items={items}
      isActive={(item) => (item.href === "/" ? pathname === "/" : !!item.href && pathname.startsWith(item.href))}
      brand={<img src="/logo.svg" alt="" />}
      brandText="AMF Vendas"
      storageKey="amf-vendas:menu"
      navbar={<ButtonGroup align="end"><Button size="sm">Novo lead</Button></ButtonGroup>}
      account={{ name: usuario, onSignOut: sair }}
    >
      {children}
    </AppShell>
  )
}
```

- `useAppShell()` (dentro do shell): `collapsed`, `isMobile`, `closeMenu()`, `toggle()` (atalho de teclado para recolher).
- `contentPadding={false}` para telas de borda a borda (mapa, quadro, tabela cheia).
- A página rola dentro do `<main>`, não na janela: passe `mainRef` à restauração de rolagem do roteador (ou `mainRef.current?.scrollTo(0, 0)` ao navegar).
- `disabledReason` explica um item indisponível (tooltip + descrição, alcançável por teclado).
- `loading`: enquanto a sessão é conferida ou o menu carrega, as peças do próprio shell viram skeletons nos mesmos lugares, fora do Tab: o botão de recolher, o botão de menu do celular, cada item de `items` (bloco do ícone e barra da largura do rótulo), o `brandText` em texto e a linha da conta. `brand`, `navbar`, `footer` e a página são seus: passe skeletons neles, e a página dentro de um `SkeletonGroup`.

## PageLayout

A moldura de cada página dentro do `AppShell`: `title` (o único `h1`), `description`, `actions` à direita do título (embaixo dele no celular), `breadcrumb` **ou** `back` (link de volta para a lista de onde a pessoa veio) e o conteúdo, um bloco embaixo do outro a 24px. `width="narrow"` (até 768px) para formulário e configurações.

```tsx
import { Button, Card, PageLayout } from "@amfernandesinc/ui"
import { Pencil } from "lucide-react"

export function LeadPage({ lead, editar }: { lead: { nome: string; origem: string }; editar: () => void }) {
  return (
    <PageLayout
      title={lead.nome}
      description={`Lead do ${lead.origem}`}
      back={{ href: "/leads", label: "Leads" }}
      actions={
        <Button variant="outline" icon={<Pencil />} onClick={editar}>
          Editar
        </Button>
      }
    >
      <Card title="Contato" headingLevel={2}>
        …
      </Card>
    </PageLayout>
  )
}
```

## Breadcrumb

`items: { label, href, onClick, isCurrentPage }[]`; o último sem `href` é a página atual. `maxItems` recolhe o meio num "…" com menu. O nome do `<nav>` vem de `labels.navigation`.

```tsx
import { Breadcrumb } from "@amfernandesinc/ui"

export function Trilha({ empreendimento, unidade }: { empreendimento: { id: string; nome: string }; unidade: string }) {
  return (
    <Breadcrumb
      maxItems={4}
      items={[
        { label: "Início", href: "/" },
        { label: "Empreendimentos", href: "/empreendimentos" },
        { label: empreendimento.nome, href: `/empreendimentos/${empreendimento.id}` },
        { label: `Unidade ${unidade}` },
      ]}
    />
  )
}
```

## Tabs

`items: { value, label, content, badge, disabled }[]` e `aria-label` (nome da lista de abas). Controle com `value`/`onValueChange` (ou `defaultValue`). Por padrão só a aba ativa fica montada; `keepMounted` mantém o conteúdo das outras (formulário não controlado, filtros, upload em andamento) e `lazy` monta cada uma na primeira visita.

```tsx
import * as React from "react"
import { Badge, Tabs, formatCount } from "@amfernandesinc/ui"

export function AbasDoLead({ dados, historico, propostas, totalPropostas }: {
  dados: React.ReactNode
  historico: React.ReactNode
  propostas: React.ReactNode
  totalPropostas: number
}) {
  const [aba, setAba] = React.useState("dados")
  return (
    <Tabs
      aria-label="Seções do lead"
      value={aba}
      onValueChange={setAba}
      keepMounted
      lazy
      items={[
        { value: "dados", label: "Dados", content: dados },
        { value: "historico", label: "Histórico", content: historico },
        {
          value: "propostas",
          label: "Propostas",
          badge: (
            <Badge variant="secondary" shape="counter">
              {formatCount(totalPropostas)}
            </Badge>
          ),
          content: propostas,
        },
      ]}
    />
  )
}
```

## Accordion

`items: { value, title, content, action, disabled }[]`; `type="single"` (uma aberta; `collapsible` permite fechar todas) ou `type="multiple"`. `headingLevel` encaixa os títulos na hierarquia da página. `keepMounted` como em `Tabs`.

```tsx
import { Accordion } from "@amfernandesinc/ui"

export function PerguntasFrequentes() {
  return (
    <Accordion
      type="single"
      collapsible
      headingLevel={2}
      items={[
        { value: "itbi", title: "Quem paga o ITBI?", content: "O comprador, na escritura." },
        { value: "chaves", title: "Quando recebo as chaves?", content: "Depois da quitação ou do repasse ao banco." },
      ]}
    />
  )
}
```

## Pagination

Para listas fora da `DataTable` (que já tem a sua). `page` começa em **1**. Com `totalItems` + `pageSize` mostra "11–20 de 243"; só `totalPages` também serve; sem total, `hasMore` (paginação por cursor). `variant="pages"` (números) ou `"compact"` ("Página 3 de 10"). `getPageHref` gera links reais (`?page=3`).

```tsx
import { Pagination } from "@amfernandesinc/ui"

export function PaginacaoDeImoveis({ pagina, total, irPara }: { pagina: number; total: number; irPara: (p: number) => void }) {
  return (
    <Pagination
      page={pagina}
      onPageChange={irPara}
      totalItems={total}
      pageSize={12}
      getPageHref={(p) => `?pagina=${p}`}
    />
  )
}
```

## Stepper

`steps: { id, label, description, optional, disabled, status, content }[]` e `activeStep` (começa em **0**; `steps.length` marca todos como concluídos). `onStepClick` + `isStepClickable` para voltar a etapas anteriores (`(i) => i < activeStep`). `orientation` `"horizontal"` (padrão) ou `"vertical"` (com `content` sob a etapa ativa e `keepMounted`).

```tsx
import * as React from "react"
import { Button, ButtonGroup, Stack, Stepper } from "@amfernandesinc/ui"

const etapas = [
  { id: "comprador", label: "Comprador" },
  { id: "unidade", label: "Unidade" },
  { id: "pagamento", label: "Pagamento", description: "Entrada e parcelas" },
  { id: "revisao", label: "Revisão" },
]

export function AssistenteDeVenda({ conteudo }: { conteudo: (etapa: string) => React.ReactNode }) {
  const [ativa, setAtiva] = React.useState(0)
  const atual = etapas[ativa]
  return (
    <Stack gap="lg">
      <Stepper steps={etapas} activeStep={ativa} onStepClick={setAtiva} isStepClickable={(i) => i < ativa} />
      {atual ? conteudo(atual.id) : null}
      <ButtonGroup align="between">
        <Button variant="outline" disabled={ativa === 0} onClick={() => setAtiva((i) => i - 1)}>
          Voltar
        </Button>
        <Button onClick={() => setAtiva((i) => Math.min(i + 1, etapas.length))}>
          {ativa === etapas.length - 1 ? "Concluir" : "Continuar"}
        </Button>
      </ButtonGroup>
    </Stack>
  )
}
```

## CommandPalette

Busca de comandos e navegação (⌘K). `open`/`onOpenChange` são obrigatórios e o atalho é seu. `title` (obrigatório, nome do diálogo), `groups: { heading, items }[]` com `{ id, label, icon (componente), shortcut, keywords, onSelect, disabled }`. Busca no servidor: `search`/`onSearchChange` + `shouldFilter={false}` + `loading`. `closeOnSelect` (padrão `true`).

```tsx
import { FileText, Plus, Users } from "lucide-react"
import * as React from "react"
import { CommandPalette } from "@amfernandesinc/ui"

export function Comandos({ navegar, novoLead }: { navegar: (href: string) => void; novoLead: () => void }) {
  const [open, setOpen] = React.useState(false)

  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setOpen((o) => !o)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  return (
    <CommandPalette
      open={open}
      onOpenChange={setOpen}
      title="Ir para ou executar"
      groups={[
        {
          heading: "Ações",
          items: [{ id: "novo-lead", label: "Novo lead", icon: Plus, shortcut: "N", onSelect: novoLead }],
        },
        {
          heading: "Páginas",
          items: [
            { id: "leads", label: "Leads", icon: Users, keywords: ["clientes", "contatos"], onSelect: () => navegar("/leads") },
            { id: "propostas", label: "Propostas", icon: FileText, onSelect: () => navegar("/propostas") },
          ],
        },
      ]}
    />
  )
}
```
