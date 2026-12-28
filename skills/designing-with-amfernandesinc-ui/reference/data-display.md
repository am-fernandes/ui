# Exibição de dados

## DataTable

Tabela completa sobre o TanStack Table: busca, ordenação, paginação (no cliente ou no servidor), seleção, colunas fixas, linhas clicáveis, estados de carregando/erro/vazio e export para Excel ou CSV. As colunas são `ColumnDef` do TanStack (o tipo sai da lib: `import type { ColumnDef } from "@amfernandesinc/ui"`).

Tudo é **opt-in**: sem `searchableColumns` (ou `searchable`) não há busca; sem `sortableColumns`, nenhuma coluna ordena; sem `pagination`, sem paginação.

### Colunas

| Helper | Para |
| --- | --- |
| `{ accessorKey, header }` | texto simples |
| `dateColumn({ accessorKey, header, showTime, tone, mono })` | datas: `dd/MM/yyyy` (ou com hora), ordena e exporta como data, fuso `America/Sao_Paulo`; data pura nunca muda de dia |
| `formattedColumn({ accessorKey, header, format, align, truncate, tone, mono })` | exibição formatada (dinheiro, CPF, telefone, status) mantendo o valor bruto para ordenar e exportar; números alinham à direita sozinhos |
| `{ id, header, cell }` | ações, componentes (`Badge`, `DropdownMenu`) |

O texto da célula de `dateColumn` e `formattedColumn` muda por `tone` (`"default"`, `"muted"`, `"destructive"`) e `mono` (fonte monoespaçada, para código e ID); as colunas não aceitam `className`.

`meta` de coluna (`DataTableColumnMeta`): `searchText` (o texto que a busca compara), `align`, `exportOnly` (só no arquivo), `export` (`false` ou função do valor exportado).

### Tabela no cliente

```tsx
import { MoreHorizontal } from "lucide-react"
import {
  Badge,
  type ColumnDef,
  DataTable,
  DropdownMenu,
  EmptyState,
  IconButton,
  actionsColumn,
  dateColumn,
  formatBRL,
  formatCPF,
  formattedColumn,
} from "@amfernandesinc/ui"

type Contrato = {
  id: string
  numero: string
  cliente: { nome: string; cpf: string }
  valor: number
  assinadoEm: string
  status: "ativo" | "pendente" | "cancelado"
}

const statusBadge = {
  ativo: <Badge variant="success">Ativo</Badge>,
  pendente: <Badge variant="warning">Pendente</Badge>,
  cancelado: <Badge variant="destructive">Cancelado</Badge>,
}

function colunas(acoes: { abrir: (c: Contrato) => void; cancelar: (c: Contrato) => void }): ColumnDef<Contrato>[] {
  return [
    { accessorKey: "numero", header: "Contrato" },
    formattedColumn<Contrato, string>({
      id: "cliente",
      accessorFn: (row) => row.cliente.nome,
      header: "Cliente",
      truncate: { max: 28 },
    }),
    formattedColumn<Contrato, string>({
      id: "cpf",
      accessorFn: (row) => row.cliente.cpf,
      header: "CPF",
      format: (cpf) => formatCPF(cpf),
    }),
    formattedColumn<Contrato, number>({ accessorKey: "valor", header: "Valor", format: (v) => formatBRL(v) }),
    dateColumn<Contrato>({ accessorKey: "assinadoEm", header: "Assinado em" }),
    formattedColumn<Contrato, Contrato["status"]>({
      accessorKey: "status",
      header: "Status",
      format: (status) => statusBadge[status],
    }),
    // Cabeçalho "Ações" só para o leitor de tela, à direita, fora do export.
    actionsColumn<Contrato>({
      cell: (contrato) => (
        <DropdownMenu
          trigger={<IconButton icon={<MoreHorizontal />} label={`Ações do contrato ${contrato.numero}`} />}
          align="end"
          // Menu de linha: com modal={false}, abrir o "…" de outra linha leva um clique só.
          modal={false}
          items={[
            { label: "Abrir", onSelect: () => acoes.abrir(contrato) },
            { type: "separator" },
            { label: "Cancelar contrato", variant: "destructive", onSelect: () => acoes.cancelar(contrato) },
          ]}
        />
      ),
    }),
  ]
}

export function ContratosTable({
  contratos,
  carregando,
  erro,
  recarregar,
  abrir,
  cancelar,
}: {
  contratos: Contrato[]
  carregando: boolean
  erro?: string
  recarregar: () => void
  abrir: (c: Contrato) => void
  cancelar: (c: Contrato) => void
}) {
  return (
    <DataTable
      aria-label="Contratos"
      columns={colunas({ abrir, cancelar })}
      data={contratos}
      getRowId={(row) => row.id}
      searchableColumns={["numero", "cliente", "cpf"]}
      searchPlaceholder="Buscar por contrato, cliente ou CPF"
      sortableColumns={["numero", "cliente", "valor", "assinadoEm"]}
      pagination={{ pageSize: 20, pageSizeOptions: [20, 50, 100] }}
      showRowCount
      loading={carregando}
      error={erro}
      onRetry={recarregar}
      onRowClick={abrir}
      downloadable={{ filename: "contratos.xlsx", sheetName: "Contratos" }}
      emptyMessage={
        <EmptyState
          density="compact"
          announce
          title="Nenhum contrato encontrado"
          description="Mude a busca ou os filtros."
        />
      }
    />
  )
}
```

- `getRowId` sempre que as linhas têm id: estado da linha (seleção, campo, menu aberto) acompanha a linha, não a posição.
- `onRowClick` torna a linha clicável com um botão real na primeira célula (teclado e leitor de tela chegam nele). Ações dentro da linha não disparam o clique da linha.
- Busca ignora acento e caixa e compara o texto que a célula mostra (`formatCPF` → acha "123.456").
- O nome da tabela: `aria-label`, `aria-labelledby` (um título visível) ou `caption`.

### Voltar à primeira página quando um filtro do app muda

Filtros feitos fora da tabela (um select, abas) trocam o `data` sem passar pela busca interna, então a tabela mantém a página. `useTablePagination` volta à página 0 quando os valores passados mudam, comparados pelo JSON. Passe os mesmos valores que definem o filtro: objetos e arrays criados no render funcionam. Trocar o conteúdo de um `Set` ou `Map` não dispara o reset: passe um array (`[...filtros]`). Em um array, função e `undefined` viram `null`, então trocar uma função não reseta. Em um objeto, essas propriedades somem. BigInt e referência circular lançam erro:

```tsx
import { type ColumnDef, DataTable, useTablePagination } from "@amfernandesinc/ui"

type Contrato = { id: string; numero: string; status: string }

const colunas: ColumnDef<Contrato>[] = [
  { accessorKey: "numero", header: "Contrato" },
  { accessorKey: "status", header: "Status" },
]

export function Contratos({ contratos, status }: { contratos: Contrato[]; status: string }) {
  const filtrados = contratos.filter((contrato) => status === "todos" || contrato.status === status)
  const { pageIndex, onPaginationChange } = useTablePagination([status])

  return (
    <DataTable
      aria-label="Contratos"
      columns={colunas}
      data={filtrados}
      getRowId={(row) => row.id}
      pagination={{ pageSize: 20 }}
      pageIndex={pageIndex}
      onPaginationChange={onPaginationChange}
    />
  )
}
```

### Paginação, busca e ordenação no servidor

Com `manualPagination`/`manualSorting`/`manualFiltering`, a tabela só mostra o que recebe e avisa as mudanças. `rowCount` dá o total.

```tsx
import * as React from "react"
import {
  type ColumnDef,
  DataTable,
  type PaginationState,
  type SortingState,
  useDebounce,
} from "@amfernandesinc/ui"

type Lead = { id: string; nome: string; origem: string; criadoEm: string }
type Pagina = { linhas: Lead[]; total: number }

const columns: ColumnDef<Lead>[] = [
  { accessorKey: "nome", header: "Nome" },
  { accessorKey: "origem", header: "Origem" },
  { accessorKey: "criadoEm", header: "Criado em" },
]

export function LeadsServidor({
  buscar,
  buscarTodos,
}: {
  buscar: (q: { pagina: number; tamanho: number; ordem: SortingState; termo: string }) => Promise<Pagina>
  buscarTodos: () => Promise<Lead[]>
}) {
  const [paginacao, setPaginacao] = React.useState<PaginationState>({ pageIndex: 0, pageSize: 25 })
  const [ordem, setOrdem] = React.useState<SortingState>([{ id: "criadoEm", desc: true }])
  const [termo, setTermo] = React.useState("")
  const termoAtrasado = useDebounce(termo, 300)
  const [dados, setDados] = React.useState<Pagina>({ linhas: [], total: 0 })
  const [carregando, setCarregando] = React.useState(true)

  React.useEffect(() => {
    let atual = true
    setCarregando(true)
    buscar({ pagina: paginacao.pageIndex, tamanho: paginacao.pageSize, ordem, termo: termoAtrasado })
      .then((pagina) => atual && setDados(pagina))
      .finally(() => atual && setCarregando(false))
    return () => {
      atual = false
    }
  }, [buscar, paginacao, ordem, termoAtrasado])

  return (
    <DataTable
      aria-label="Leads"
      columns={columns}
      data={dados.linhas}
      getRowId={(row) => row.id}
      loading={carregando}
      searchableColumns={["nome"]}
      globalFilter={termo}
      onGlobalFilterChange={setTermo}
      manualFiltering
      sortableColumns={["nome", "criadoEm"]}
      sorting={ordem}
      onSortingChange={setOrdem}
      manualSorting
      pagination={{ pageSize: paginacao.pageSize, pageSizeOptions: [25, 50, 100] }}
      pageIndex={paginacao.pageIndex}
      onPaginationChange={setPaginacao}
      manualPagination
      rowCount={dados.total}
      showRowCount
      downloadable={{ filename: "leads.xlsx", fetchAll: buscarTodos }}
    />
  )
}
```

No servidor, o export sem `fetchAll`/`fetchFiltered` levaria só a página atual: passe os fetchers.

### Seleção e ações em lote

```tsx
import * as React from "react"
import { Button, type ColumnDef, DataTable } from "@amfernandesinc/ui"

type Unidade = { id: string; bloco: string; numero: string }

const columns: ColumnDef<Unidade>[] = [
  { accessorKey: "bloco", header: "Bloco" },
  { accessorKey: "numero", header: "Unidade" },
]

export function UnidadesSelecionaveis({
  unidades,
  reservar,
}: {
  unidades: Unidade[]
  reservar: (ids: string[]) => void
}) {
  const [selecionadas, setSelecionadas] = React.useState<string[]>([])
  return (
    <DataTable
      aria-label="Unidades disponíveis"
      columns={columns}
      data={unidades}
      getRowId={(row) => row.id}
      selectable
      selectedRowIds={selecionadas}
      onSelectionChange={setSelecionadas}
      selectionActions={(ids) => (
        <Button size="sm" onClick={() => reservar(ids)}>
          Reservar {ids.length}
        </Button>
      )}
      pinnedColumns={{ left: ["bloco"] }}
      maxHeight="md"
    />
  )
}
```

### Outros recursos

- `density="compact"` para telas densas; `maxHeight` (`"xs"` 192 · `"sm"` 320 · `"md"` 576 · `"lg"` 768px) + `stickyHeader` (ligado por padrão com `maxHeight`).
- `rowTone` para destacar linhas: `(linha) => "muted" | "accent" | "default"` (`muted` para inativa ou vencida, `accent` para destaque). Não há classe por linha.
- `onClearFilters` mostra "Limpar filtros" na barra (os filtros são seus; você decide o que zerar).
- Barra: `toolbarStart` fica logo depois da busca, e `toolbarEnd` antes de "Limpar filtros" e "Exportar", na mesma linha. Uma tabela com `globalFilter` controlado só mostra a busca com `searchable` (ou `searchableColumns`), e nesse caso pesquisa todas as colunas visíveis quando a lista não é dada.
- Export: `filename` terminado em `.csv` gera CSV para o Excel brasileiro (`;`, vírgula decimal, datas `dd/mm/aaaa`, proteção contra fórmula). `meta.export`/`meta.exportOnly` controlam colunas; `onExportError` recebe falhas.
- Textos (busca, paginação, vazio, export) em `labels` (`defaultDataTableLabels`).

### Tabela estática

Para um resumo pequeno, sem interação (as parcelas de uma proposta, um resumo num `Card`), `Table`: o mesmo visual da `DataTable`, com as colunas como dados. Cada coluna tem `header`, `cell` (o que a célula mostra, já formatado) e `numeric` (à direita, dígitos alinhados). `density="compact"` para um painel denso. Busca, ordenação, paginação ou export: `DataTable`.

```tsx
import { Card, Table, formatBRL } from "@amfernandesinc/ui"

type Parcela = { n: number; valor: number; vencimento: string }

export function ResumoParcelas({ parcelas }: { parcelas: Parcela[] }) {
  return (
    <Card title="Parcelas da proposta" headingLevel={2} padding="none">
      <Table
        aria-label="Parcelas da proposta"
        columns={[
          { header: "Parcela", cell: (p: Parcela) => p.n },
          { header: "Vencimento", cell: (p: Parcela) => p.vencimento },
          { header: "Valor", cell: (p: Parcela) => formatBRL(p.valor), numeric: true },
        ]}
        rows={parcelas}
        getRowId={(p) => String(p.n)}
      />
    </Card>
  )
}
```

## Card

`title`, `description`, `headerAction` (botão ou menu no canto), `footer`, `padding` (`"default"`, `"compact"` para dashboards, `"none"` para o que vai de borda a borda: `Table`, `List`. `DataTable`, `Schedule` e `FilterBar` desenham a própria caixa e ficam fora do `Card`), `headingLevel` (padrão 3; ajuste à hierarquia da página).

```tsx
import { Plus } from "lucide-react"
import { Button, Card, Table } from "@amfernandesinc/ui"

type Visita = { id: string; cliente: string; data: string }

export function VisitasCard({ visitas, agendar }: { visitas: Visita[]; agendar: () => void }) {
  return (
    <Card
      title="Visitas da semana"
      description="Agendadas pelos corretores do plantão."
      headingLevel={2}
      padding="none"
      headerAction={
        <Button size="sm" variant="outline" onClick={agendar} icon={<Plus />}>
          Agendar
        </Button>
      }
    >
      <Table
        aria-label="Visitas da semana"
        density="compact"
        columns={[
          { header: "Cliente", cell: (v: Visita) => v.cliente },
          { header: "Data", cell: (v: Visita) => v.data },
        ]}
        rows={visitas}
        getRowId={(v) => v.id}
      />
    </Card>
  )
}
```

## List e DescriptionList

- `List`: registros um sob o outro, com uma linha entre eles. Cada item tem `id`, `title`, `description` (segunda linha) e `meta` (à direita: valor, data, `Badge`; números se alinham). `href` faz da linha um link (pelo roteador do `UIProvider`) e `onSelect`, um botão, com a seta, o hover e o foco do sistema. `density="compact"` para listas longas. Dentro de um `Card padding="none"`, perde a própria caixa e se alinha com o título.
- `DescriptionList`: os dados de um registro, rótulo sobre valor. `columns` (padrão 2) segue a largura da própria lista (num `Sheet`, uma coluna); `wide` põe um item numa linha só dele; um valor vazio aparece como "—".

```tsx
import { Card, DescriptionList, List, Stack, formatBRL, formatCPF } from "@amfernandesinc/ui"

type Cliente = { cpf: string; email: string; renda: number | null; contratos: { id: string; unidade: string; valor: number }[] }

export function ResumoDoCliente({ cliente, abrir }: { cliente: Cliente; abrir: (id: string) => void }) {
  return (
    <Stack gap="lg">
      <Card title="Dados" headingLevel={2}>
        <DescriptionList
          items={[
            { label: "CPF", value: formatCPF(cliente.cpf) },
            { label: "Renda familiar", value: cliente.renda == null ? null : formatBRL(cliente.renda) },
            { label: "E-mail", value: cliente.email, wide: true },
          ]}
        />
      </Card>
      <Card title="Contratos" headingLevel={2} padding="none">
        <List
          items={cliente.contratos.map((c) => ({
            id: c.id,
            title: `Unidade ${c.unidade}`,
            meta: formatBRL(c.valor),
            onSelect: () => abrir(c.id),
          }))}
        />
      </Card>
    </Stack>
  )
}
```

## EmptyState

`title` (obrigatório), `description`, `icon` (elemento), `primaryAction`/`secondaryAction` (ações como dados; `actions` para o caso raro), `density="compact"` (botões `sm`, empilhados) (cards, colunas estreitas; a mesma palavra da `DataTable`), `headingLevel` (padrão 3), `announce` (anuncia quando aparece por ação do usuário: busca ou filtro sem resultado; não para conteúdo vazio ao carregar a página).

```tsx
import { Inbox } from "lucide-react"
import { EmptyState } from "@amfernandesinc/ui"

export function SemLeads({ novo }: { novo: () => void }) {
  return (
    <EmptyState
      icon={<Inbox />}
      title="Nenhum lead ainda"
      description="Os leads dos portais e do site aparecem aqui."
      primaryAction={{ label: "Cadastrar lead", onClick: novo }}
    />
  )
}
```

## Timeline

Histórico de eventos: atividades de um chamado, trocas de responsável, avaliações. `items: TimelineItemData[]`, na ordem em que aparecem:

- `id` e `content` (obrigatórios): o conteúdo é livre, quebra linha e nunca é cortado. Um `content` em texto (uma nota, uma mensagem) mantém as quebras de linha de quem digitou.
- `actorName` e `avatarUrl`: o avatar do marcador, com as iniciais das duas primeiras palavras. Sem nome, "Sistema".
- `icon` (componente): substitui o avatar.

`orientation` é `"vertical"` (padrão) ou `"horizontal"`, que divide a largura entre os eventos: use com poucos eventos e textos curtos. `allowedProtocols` vale para todas as fotos. Dê um `aria-label` que diga qual histórico é (padrão "Histórico"). Para o progresso de um fluxo em etapas, use `Stepper`.

```tsx
import { UserCheck } from "lucide-react"
import { Timeline } from "@amfernandesinc/ui"

type Atividade = { id: string; autor?: string; foto: string | null; texto: string; atribuicao: boolean }

export function Atividades({ atividades }: { atividades: Atividade[] }) {
  return (
    <Timeline
      aria-label="Atividades do chamado"
      items={atividades.map((atividade) => ({
        id: atividade.id,
        actorName: atividade.autor,
        avatarUrl: atividade.foto,
        icon: atividade.atribuicao ? UserCheck : undefined,
        content: atividade.texto,
      }))}
    />
  )
}
```

## Estados de carregamento

Primeiro o `loading` do próprio componente: ele desenha o esqueleto no tamanho certo, sem medida escrita à mão.

- Lista ou tabela: `loading` da `DataTable` (linhas esqueleto do tamanho da página).
- Card: `loading` no `Card` (o título fica, o conteúdo vira linhas, e "Carregando…" é dito uma vez).
- Texto, avatar, status: `loading` em `Typography` (as palavras de `children` viram uma barra na fonte da variante), `Avatar` (círculo do tamanho) e `Badge` (pílula da largura do rótulo). Ponha a área num `SkeletonGroup` para o leitor de tela ouvir "Carregando…" uma vez.
- Moldura do app: `loading` no `AppShell` ([`navigation.md`](navigation.md)).
- Gráficos e agenda: prop `loading`.
- O resto: `Skeleton variant` pelo papel (`title`, `text` com `lines`, `avatar`, `control`, `button`, `block`). `width`/`height` só para o que foge disso.

```tsx
import { Avatar, Badge, Card, Inline, SkeletonGroup, Typography } from "@amfernandesinc/ui"

export function Cliente({ cliente }: { cliente?: { nome: string; status: string } }) {
  const carregando = cliente == null
  const linha = (
    <Inline gap="sm">
      <Avatar alt={cliente?.nome ?? "Cliente"} fallback="…" loading={carregando} />
      <Typography weight="semibold" loading={carregando}>
        {cliente?.nome ?? "Nome do cliente"}
      </Typography>
      <Badge loading={carregando}>{cliente?.status ?? "Pendente"}</Badge>
    </Inline>
  )
  // O grupo só existe enquanto carrega: é ele que diz "Carregando…".
  return carregando ? <SkeletonGroup>{linha}</SkeletonGroup> : linha
}

export function LeadsDoMes({ total }: { total?: number }) {
  return (
    <Card title="Leads do mês" headingLevel={2} loading={total == null}>
      <Typography variant="title" as="p">
        {total}
      </Typography>
    </Card>
  )
}
```

## Badge, Token e Avatar

- `Badge`: status curto, `variant` `default`, `info`, `success`, `warning`, `destructive`, `secondary`, `outline`; `dot` para um ponto antes do texto; `icon` recebe o componente (`icon={CheckCircle2}`, a lib dá 12px). Contagens: `shape="counter"` com `formatCount(n)` ("9999+"), no `badge` de um item do `AppShell` ou de uma aba, nunca posicionado sobre um ícone.
- `Token`: etiqueta de categoria (`color` da paleta: `gray`, `red`, `orange`, `yellow`, `green`, `teal`, `blue`, `purple`, `pink`), removível (`onRemove`) ou link (`href`; o roteador vem do `renderLink` do `UIProvider`). `icon` recebe o componente; num Server Component, monte o `Token` com `icon` num componente seu com `"use client"` (o `Badge` não precisa).
- `Avatar`: `alt` (quem é) e `fallback` (iniciais ou um ícone, que a lib dimensiona) obrigatórios; `src` opcional. Presença (online, ausente) vai em texto ao lado do nome, com `Badge dot`, não como um ponto sobre a foto.

```tsx
import { Tag } from "lucide-react"
import { Avatar, Badge, Inline, Stack, Token, Typography } from "@amfernandesinc/ui"

export function CabecalhoDoLead({ nome, foto, tags, remover }: {
  nome: string
  foto?: string
  tags: string[]
  remover: (tag: string) => void
}) {
  const iniciais = nome.split(" ").map((p) => p[0]).slice(0, 2).join("")
  return (
    <Inline gap="md">
      <Avatar src={foto} alt={nome} fallback={iniciais} />
      <Stack gap="xs" align="start">
        <Inline>
          <Typography as="span">{nome}</Typography>
          <Badge variant="info" dot>
            Quente
          </Badge>
        </Inline>
        <Inline gap="xs">
          {tags.map((tag) => (
            <Token key={tag} label={tag} color="purple" icon={Tag} size="sm" onRemove={() => remover(tag)} />
          ))}
        </Inline>
      </Stack>
    </Inline>
  )
}
```

## Tree

Hierarquia navegável por teclado (setas, Home/End, digitação). `data: TreeNodeData[]` (`id`, `label`, `icon` como componente, `children`, `hasChildren` para carregar sob demanda), `selected`/`onSelectedChange`, `expanded`/`onExpandedChange`, `onLoadChildren`.

```tsx
import { Building2, Folder } from "lucide-react"
import * as React from "react"
import { Tree, type TreeNodeData } from "@amfernandesinc/ui"

export function EstruturaDoEmpreendimento({
  carregarUnidades,
}: {
  carregarUnidades: (blocoId: string) => Promise<TreeNodeData[]>
}) {
  const [data, setData] = React.useState<TreeNodeData[]>([
    {
      id: "bosque",
      label: "Residencial Bosque",
      icon: Building2,
      children: [
        { id: "bloco-a", label: "Bloco A", icon: Folder, hasChildren: true },
        { id: "bloco-b", label: "Bloco B", icon: Folder, hasChildren: true },
      ],
    },
  ])
  const [selecionado, setSelecionado] = React.useState<string>()

  const carregar = async (node: TreeNodeData) => {
    const filhos = await carregarUnidades(node.id)
    const inserir = (nodes: TreeNodeData[]): TreeNodeData[] =>
      nodes.map((n) => (n.id === node.id ? { ...n, children: filhos } : { ...n, children: n.children && inserir(n.children) }))
    setData(inserir)
  }

  return (
    <Tree
      aria-label="Estrutura do empreendimento"
      data={data}
      defaultExpanded={["bosque"]}
      selected={selecionado}
      onSelectedChange={setSelecionado}
      onLoadChildren={carregar}
    />
  )
}
```

## Schedule

Agenda com visões mês, semana, dia e lista. Eventos `ScheduleEvent` (`id`, `title`, `start`, `end`, `allDay`, `color` da paleta, `description`). Busque os eventos do período em `onRangeChange` (chamado ao montar e a cada mudança, `end` exclusivo).

- `onEventClick` ou `renderEventDetails` (popover com o conteúdo) tornam os eventos clicáveis; sem eles, eventos são só conteúdo.
- Título que não cabe termina em reticências e aparece inteiro num `Tooltip` ao passar o mouse ou focar pelo teclado; não monte tooltip nem `title` seu. Ponha o que importa no começo do `title` (`"Vencimento (aviso)"`, não `"(aviso) Vencimento"`): na célula é o fim que some.
- `onSlotClick(date)` para "novo evento" num dia ou horário (também pelo teclado).
- Fuso: os eventos são instantes (`Date`) e aparecem em `timeZone` (`America/Sao_Paulo` por padrão), igual em qualquer máquina. Evento de dia inteiro começa à meia-noite desse fuso.
- Renderização no servidor (Next.js): o relógio do navegador só entra depois da hidratação. Sem `today`, o servidor não marca o hoje nem a linha da hora atual; sem `date`, `defaultDate` ou `today`, manda só a moldura e o período chega no navegador. Para o servidor mandar a agenda pronta, passe `defaultDate` e `today`.
- `views` limita as visões; `minHour`/`maxHour`/`scrollToHour` para o expediente; `weekStartsOn`; `locale` (`"pt-BR"` padrão) para nomes de dias e meses.
- `today` fixo deixa testes e screenshots determinísticos.

```tsx
import * as React from "react"
import { Button, Schedule, type ScheduleEvent, Stack, Typography, formatDate } from "@amfernandesinc/ui"

export function AgendaDeVisitas({
  buscar,
  novaVisita,
}: {
  buscar: (inicio: Date, fim: Date) => Promise<ScheduleEvent[]>
  novaVisita: (quando: Date) => void
}) {
  const [eventos, setEventos] = React.useState<ScheduleEvent[]>([])
  const [carregando, setCarregando] = React.useState(false)

  const aoMudarPeriodo = React.useCallback(
    async ({ start, end }: { start: Date; end: Date }) => {
      setCarregando(true)
      try {
        setEventos(await buscar(start, end))
      } finally {
        setCarregando(false)
      }
    },
    [buscar],
  )

  return (
    <Schedule
      events={eventos}
      loading={carregando}
      defaultView="week"
      minHour={7}
      maxHour={21}
      onRangeChange={aoMudarPeriodo}
      onSlotClick={novaVisita}
      renderEventDetails={(evento) => (
        <Stack gap="sm" align="start">
          <Typography>{evento.title}</Typography>
          <Typography variant="caption" as="p">
            {formatDate(evento.start, "brl-full")}
          </Typography>
          {evento.description ? <Typography as="div">{evento.description}</Typography> : null}
          <Button size="sm" variant="outline">
            Remarcar
          </Button>
        </Stack>
      )}
    />
  )
}
```

`getScheduleRange(view, date, { weekStartsOn, timeZone })` dá o mesmo período fora do componente (para pré-carregar).

## Image e Video

- `Image`: `alt` obrigatório (ou `decorative`); `src` vazio/`null` mostra "Sem imagem" como estado normal; `fallback` troca o que aparece sem foto ou em erro (iniciais, ícone); `aspectRatio` (`"1:1"`, `"4:3"`, `"3:2"`, `"16:9"`, `"3:4"`, `"9:16"`) reserva o espaço; `objectFit` (`cover` padrão, `contain`, `fill`, `none`, `scale-down`); `rounded` (`none`, `sm`, `md`, `lg`, `full`); `placeholder` (`skeleton`, `blur` com `blurDataURL`, `none`); `loading="lazy"` padrão; `srcSet`/`sizes`.
- `Video`: `aria-label` obrigatório (ou `aria-labelledby`); `poster`; `captions` (`{ src, srcLang, label, default }`); `objectFit` `contain` padrão (mostra o quadro inteiro, inclusive vídeo vertical); `preload`. Mostra carregando e erro com "Tentar de novo"; `src` vazio mostra "Sem vídeo", como o `Image`.
- Os dois só aceitam `http:`, `https:` e caminhos relativos. `allowedProtocols` **substitui** essa lista; para acrescentar (um `blob:` de prévia), espalhe o padrão: `allowedProtocols={[...DEFAULT_ALLOWED_RESOURCE_PROTOCOLS, "blob:"]}`.

```tsx
import { Grid, Image, Video } from "@amfernandesinc/ui"

export function MidiaDoImovel({ foto, tour }: { foto?: string | null; tour?: string }) {
  return (
    <Grid columns={2}>
      <Image src={foto} alt="Fachada do Residencial Bosque" aspectRatio="4:3" rounded="lg" />
      {tour ? <Video src={tour} aria-label="Tour virtual do apartamento decorado" poster={foto ?? undefined} /> : null}
    </Grid>
  )
}
```

## ScrollArea

Área com rolagem e barra no estilo do sistema. `maxHeight` na escala fechada (`"xs"` 192 · `"sm"` 320 · `"md"` 576 · `"lg"` 768px) limita a altura (`"xs"` para uma lista curta num `Popover`); `fill` ocupa a altura que sobra num pai em coluna. `orientation` (`"vertical"`, `"horizontal"`, `"both"`). Com `aria-label`, vira uma região nomeada e focável (o teclado rola).

```tsx
import { List, ScrollArea } from "@amfernandesinc/ui"

export function Historico({ itens }: { itens: { id: string; texto: string }[] }) {
  return (
    <ScrollArea aria-label="Histórico do lead" maxHeight="sm">
      <List density="compact" items={itens.map((item) => ({ id: item.id, title: item.texto }))} />
    </ScrollArea>
  )
}
```
