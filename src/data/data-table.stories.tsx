import type { Meta, StoryObj } from "@storybook/react-vite"
import { MoreHorizontal } from "lucide-react"
import { useState } from "react"
import { expect, fn, userEvent, within } from "storybook/test"
import type { ColumnDef, PaginationState } from "./data-table"

import { frame } from "../../.storybook/frame"
import { DropdownMenu } from "../overlays/dropdown-menu"
import { Badge } from "../primitives/badge"
import { Button } from "../primitives/button"
import { IconButton } from "../primitives/icon-button"
import { Stack } from "../primitives/stack"
import { Typography } from "../primitives/typography"
import { dateColumn, formattedColumn } from "./columns"
import { DataTable } from "./data-table"

interface Contrato {
  numero: string
  cliente: string
  vencimento: string
  valor: number
  status: "aprovado" | "pendente" | "vencido"
}

const contratos: Contrato[] = [
  {
    numero: "C-2026-001",
    cliente: "Empresa A",
    vencimento: "2026-06-15",
    valor: 12000,
    status: "aprovado",
  },
  {
    numero: "C-2026-002",
    cliente: "Empresa B",
    vencimento: "2026-06-20",
    valor: 8500,
    status: "pendente",
  },
  {
    numero: "C-2026-003",
    cliente: "Empresa C",
    vencimento: "2026-05-10",
    valor: 22000,
    status: "vencido",
  },
  {
    numero: "C-2026-004",
    cliente: "Empresa D",
    vencimento: "2026-07-01",
    valor: 5400,
    status: "aprovado",
  },
  {
    numero: "C-2026-005",
    cliente: "Empresa E",
    vencimento: "2026-07-10",
    valor: 17800,
    status: "pendente",
  },
  {
    numero: "C-2026-006",
    cliente: "Empresa F",
    vencimento: "2026-08-01",
    valor: 9300,
    status: "aprovado",
  },
  {
    numero: "C-2026-007",
    cliente: "Empresa G",
    vencimento: "2026-08-15",
    valor: 31000,
    status: "pendente",
  },
  {
    numero: "C-2026-008",
    cliente: "Empresa H",
    vencimento: "2026-08-20",
    valor: 14200,
    status: "aprovado",
  },
  {
    numero: "C-2026-009",
    cliente: "Empresa I",
    vencimento: "2026-08-25",
    valor: 7600,
    status: "vencido",
  },
  {
    numero: "C-2026-010",
    cliente: "Empresa J",
    vencimento: "2026-09-01",
    valor: 19500,
    status: "aprovado",
  },
  {
    numero: "C-2026-011",
    cliente: "Empresa K",
    vencimento: "2026-09-05",
    valor: 4800,
    status: "pendente",
  },
  {
    numero: "C-2026-012",
    cliente: "Empresa L",
    vencimento: "2026-09-10",
    valor: 27300,
    status: "aprovado",
  },
  {
    numero: "C-2026-013",
    cliente: "Empresa M",
    vencimento: "2026-09-15",
    valor: 11100,
    status: "pendente",
  },
  {
    numero: "C-2026-014",
    cliente: "Empresa N",
    vencimento: "2026-09-20",
    valor: 6700,
    status: "vencido",
  },
  {
    numero: "C-2026-015",
    cliente: "Empresa O",
    vencimento: "2026-09-25",
    valor: 23400,
    status: "aprovado",
  },
]

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" })

const columns: ColumnDef<Contrato>[] = [
  { accessorKey: "numero", header: "Número" },
  { accessorKey: "cliente", header: "Cliente" },
  { accessorKey: "vencimento", header: "Vencimento" },
  {
    accessorKey: "valor",
    header: "Valor",
    cell: ({ row }) => brl.format(row.original.valor),
    // Money reads down the right edge.
    meta: { align: "right" },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const variant =
        row.original.status === "aprovado"
          ? "success"
          : row.original.status === "vencido"
            ? "destructive"
            : "warning"
      // Dot + label: a column of filled badges would outweigh the data.
      return (
        <Badge variant={variant} dot>
          {row.original.status}
        </Badge>
      )
    },
  },
]

const meta = {
  title: "Data/DataTable",
  component: DataTable,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: [
          "Tabela rica baseada em [`@tanstack/react-table`](https://tanstack.com/table/latest). Suporta busca global escopada (`searchableColumns`), ordenação por coluna, paginação opcional e props controladas para uso server-side.",
          "",
          "**Props:**",
          '- `columns: ColumnDef<TData>[]` — definição das colunas (tipo do `@tanstack/react-table`, reexportado pela lib: `import type { ColumnDef } from "@amfernandesinc/ui"`).',
          "- `data: TData[]` — array de linhas. `TData` é o seu tipo de domínio.",
          '- `searchableColumns?: string[]` — ids das colunas incluídas na busca global (`id` ou `accessorKey`, chave aninhada como `cliente.nome` inclusive). Sem isso, o campo de busca só aparece com `searchable`, que pesquisa todas as colunas visíveis. A busca ignora acento e caixa e compara o texto que a célula mostra (`meta.searchText`, preenchido por `dateColumn` e `formattedColumn`): `joao` acha "João", `123.456` acha "123.456.789-01".',
          "- `sortableColumns?: string[]` — `accessorKey`s das colunas com header ordenável. Sem isso, **nenhum** header é ordenável — mesma semântica opt-in de `searchableColumns`.",
          "- `searchPlaceholder?: string` — placeholder do input de busca (default `Buscar...`).",
          "- `emptyMessage?: ReactNode` — conteúdo exibido quando `data` filtrado fica vazio (default `Nenhum resultado.`).",
          "- `pagination?: { pageSize?: number; pageSizeOptions?: number[] }` — habilita paginação. Quando `pageSizeOptions` é informado (ex.: `[10, 20, 50, 100]`), o footer mostra o `Select` 'Linhas por página' da lib, que ao mudar reseta o cursor pra página 1 e propaga via `onPaginationChange`. Sem `pageSize` explícito, o tamanho inicial vira `pageSizeOptions[0]`.",
          "- O rodapé usa a `Pagination` da lib: números de página, faixa (`11–20 de 243`) e o seletor de tamanho. A tabela volta à página 1 quando a busca, um filtro ou a ordenação mudam (`autoResetPage`, padrão `true`; `false` no modo servidor), não quando chega um novo array `data` com a mesma visão.",
          "- `showRowCount?: boolean` — mostra a contagem de registros no footer.",
          "- `globalFilter` / `onGlobalFilterChange` — filtro de busca controlado.",
          "- `pageIndex` / `onPaginationChange` / `rowCount` / `pageCount` / `manualPagination` — paginação server-side. `rowCount` é o total no servidor: o rodapé o mostra e a contagem de páginas sai dele.",
          "- `labels?: Partial<DataTableLabels>` — os textos da tabela (busca, vazio, contagem, paginação, exportação, erro). A lista completa está em Foundations/i18n; para o app inteiro, use os `labels` do `UIProvider`.",
          "- `onRowClick?: (row, event) => void` — torna cada linha clicável. A linha continua linha; o teclado chega à ação por um `<button>` que envolve o conteúdo da primeira célula. Clique ou tecla em controle dentro da linha (botão, link, campo, menu) não dispara `onRowClick`.",
          '- `rowTone?: (row, index) => "default" | "muted" | "accent" | undefined` — superfície semântica por linha (`muted` para inativas/vencidas, `accent` para destaque). Sem `className` por linha.',
          "- `loading?: boolean` — exibe estado skeleton: linhas (count = `pagination.pageSize ?? 5`, células = `columns.length`), contagem e botão de exportar. A busca continua utilizável (o ícone pulsa) e a paginação fica desabilitada. Wrapper recebe `aria-busy`.",
          "- `downloadable?: boolean | { filename?, sheetName?, rowToRecord? }` — botão `Exportar para Excel` (outline) à direita; abre um menu (`DropdownMenu`, com setas e Escape) com os escopos: dados filtrados, página atual, todos. Gera `.xlsx` com `write-excel-file`, carregado só no primeiro export (ou `.csv` para o Excel brasileiro, se o nome terminar em `.csv`).",
          "- `aria-label` / `aria-labelledby` / `caption` — nome acessível da `<table>` (a `caption` também aparece, sob as linhas).",
          '- Alinhamento: `meta: { align: "right" }` numa coluna alinha cabeçalho, células e rodapé; `formattedColumn` com números (dinheiro, quantidade) já alinha à direita.',
          "",
          "**Helpers para colunas:**",
          "- `dateColumn({ accessorKey, header, showTime? })` — column helper para campos data/datetime. Renderiza `dd/MM/yyyy` (ou `dd/MM/yyyy HH:mm` se a linha trouxer hora/minuto), e tem `sortingFn` que ordena por timestamp — funciona até quando o valor é string BR (`19/05/2026`). Aceita `Date`, ISO (`2026-05-19[T14:30]`), string BR ou epoch (number); também `id` + `accessorFn`. Data pura (`2026-05-19`) nunca muda de dia; um instante (`Date`, ISO com `Z`) aparece no fuso `timeZone` (padrão `America/Sao_Paulo`).",
          "",
          "### Como definir colunas",
          "",
          "Cada item de `columns` é um `ColumnDef<TData>` do `@tanstack/react-table`. Os campos mais usados:",
          "",
          "```tsx",
          'import type { ColumnDef } from "@amfernandesinc/ui"',
          "",
          "type Contrato = { numero: string; cliente: string; valor: number; status: string }",
          "",
          "const columns: ColumnDef<Contrato>[] = [",
          "  // 1. Coluna básica — apenas mapeia a chave do objeto para o header.",
          '  { accessorKey: "numero", header: "Número" },',
          "",
          "  // 2. Cell customizado — recebe `row.original` (a linha tipada) e retorna ReactNode.",
          "  {",
          '    accessorKey: "valor",',
          '    header: "Valor",',
          "    cell: ({ row }) =>",
          '      new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(',
          "        row.original.valor,",
          "      ),",
          "  },",
          "",
          "  // 3. Coluna sem sort: simplesmente deixe-a fora de `sortableColumns`.",
          "  {",
          '    accessorKey: "status",',
          '    header: "Status",',
          '    cell: ({ row }) => <Badge variant="success" dot>{row.original.status}</Badge>,',
          "  },",
          "]",
          "```",
          "",
          "**Exemplo:**",
          "",
          "```tsx",
          'import { DataTable, type ColumnDef } from "@amfernandesinc/ui"',
          "",
          "<DataTable",
          "  columns={columns}",
          "  data={contratos}",
          '  searchableColumns={["numero", "cliente"]}',
          '  sortableColumns={["numero", "cliente", "vencimento", "valor"]}',
          "  pagination={{ pageSize: 10 }}",
          "  showRowCount",
          "/>",
          "```",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    columns: {
      control: false,
      description:
        "Definições de coluna do `@tanstack/react-table`. Para habilitar ordenação use a prop top-level `sortableColumns`.",
      table: { type: { summary: "ColumnDef<TData>[]" } },
    },
    sortableColumns: {
      control: "object",
      description:
        "`accessorKey`s das colunas cujo header é ordenável. Quando omitido, nenhum header é clicável.",
      table: { type: { summary: "string[]" } },
    },
    data: {
      control: false,
      description: "Array de linhas tipadas como `TData`.",
      table: { type: { summary: "TData[]" } },
    },
    searchableColumns: {
      control: "object",
      description:
        "`accessorKey`s das colunas incluídas na busca global. Quando omitido, o input de busca só aparece com `searchable`.",
      table: { type: { summary: "string[]" } },
    },
    searchPlaceholder: {
      control: "text",
      description: "Placeholder do input de busca.",
      table: {
        type: { summary: "string" },
        defaultValue: { summary: "'Buscar...'" },
      },
    },
    emptyMessage: {
      control: "text",
      description: "Conteúdo exibido quando o resultado filtrado fica vazio.",
      table: {
        type: { summary: "ReactNode" },
        defaultValue: { summary: "'Nenhum resultado.'" },
      },
    },
    pagination: {
      control: "object",
      description:
        "Habilita paginação. `pageSize` define o tamanho inicial. `pageSizeOptions` (opcional) renderiza o `Select` da lib no footer com tamanhos pré-definidos — trocar reseta para a página 1 e propaga via `onPaginationChange` (funciona em client- e server-side). Quando `pageSizeOptions` é definido e `pageSize` não, o tamanho inicial vira `pageSizeOptions[0]`.",
      table: { type: { summary: "{ pageSize?: number; pageSizeOptions?: number[] }" } },
    },
    showRowCount: {
      control: "boolean",
      description:
        "Mostra a contagem de registros no footer. Se houver filtro ativo, exibe `<filtrados> de <total> registros`.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } },
    },
    manualPagination: {
      control: "boolean",
      description:
        "Paginação controlada pelo servidor. Informe `rowCount` (o total de linhas) ou `pageCount`; sem os dois, o total fica desconhecido.",
      table: { type: { summary: "boolean" } },
    },
    labels: {
      control: false,
      description:
        "Sobrescreve os textos default: `{ search?, empty?, rowCount?(filtered, total) => string }`.",
      table: { type: { summary: "DataTableLabels" } },
    },
    onRowClick: {
      control: false,
      description:
        "Disparado no clique na linha ou no botão da primeira célula (Enter/Espaço). Recebe `(row, event)`. Controles dentro da linha não o disparam.",
      table: { type: { summary: "(row: TData, event: MouseEvent) => void" } },
    },
    rowTone: {
      control: false,
      description:
        'Tom de superfície por linha: `"muted"` | `"accent"` | `"default"`. Ex.: `row.status === "vencido" ? "muted" : undefined`. O status em si fica na célula (`<Badge dot>`).',
      table: {
        type: {
          summary: '(row: TData, index: number) => "default" | "muted" | "accent" | undefined',
        },
      },
    },
  },
  args: {
    columns: columns as ColumnDef<unknown>[],
    data: contratos as unknown[],
  },
} satisfies Meta<typeof DataTable>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  decorators: [frame({ padding: 24 })],
  render: () => (
    <DataTable
      columns={columns}
      data={contratos.slice(0, 10)}
      sortableColumns={["numero", "cliente", "vencimento", "valor"]}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "10 linhas, sem busca, sem paginação. Cabeçalhos das colunas listadas em `sortableColumns` ficam clicáveis (Status não).",
      },
    },
  },
}

export const Compact: Story = {
  decorators: [frame({ padding: 24 })],
  render: () => (
    <DataTable
      aria-label="Contratos"
      columns={columns.slice(0, 4)}
      data={contratos}
      density="compact"
      sortableColumns={["numero", "cliente", "vencimento", "valor"]}
      pagination={{ pageSize: 10 }}
      showRowCount
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          '`density="compact"`: linhas de cerca de 36 px (`py-2`) e paginação de 32 px, para listas densas de back-office. O padrão mantém `py-2.5 px-3` (cerca de 41 px). Conteúdo mais alto que uma linha de texto (um `Badge`, um botão) faz a linha crescer.',
      },
    },
  },
}

export const StickyHeader: Story = {
  decorators: [frame({ padding: 24 })],
  render: () => (
    <DataTable
      aria-label="Contratos"
      columns={columns}
      data={contratos}
      maxHeight="sm"
      sortableColumns={["numero", "cliente", "vencimento", "valor"]}
      showRowCount
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`maxHeight` limita a altura na escala fechada (`xs` 192px, `sm` 320px, `md` 576px, `lg` 768px): o corpo rola dentro da caixa e o cabeçalho fica no lugar (`stickyHeader`, ligado por padrão com `maxHeight`).",
      },
    },
  },
}

export const PinnedColumns: Story = {
  decorators: [frame({ maxWidth: 448, padding: 24 })],
  render: () => (
    <DataTable
      aria-label="Contratos"
      columns={columns}
      data={contratos.slice(0, 6)}
      pinnedColumns={{ left: ["numero", "cliente"] }}
      sortableColumns={["numero", "cliente", "vencimento", "valor"]}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          '`pinnedColumns={{ left: ["numero", "cliente"] }}`: as colunas listadas vão para a esquerda e ficam no lugar quando a tabela rola para o lado, com uma linha depois da última.',
      },
    },
  },
}

export const PinnedColumnsWithRowTone: Story = {
  decorators: [frame({ maxWidth: 360, padding: 24 })],
  render: () => (
    <DataTable
      aria-label="Contratos"
      columns={columns}
      data={contratos.slice(0, 6)}
      pinnedColumns={{ left: ["numero"] }}
      rowTone={(row) => {
        if (row.status === "pendente") return "accent"
        if (row.status === "vencido") return "muted"
        return undefined
      }}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Com `rowTone` e `pinnedColumns`, a coluna fixa tem o mesmo tom da linha e continua opaca: o texto das colunas roladas passa por baixo dela sem aparecer.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const pinned = [...canvasElement.querySelectorAll<HTMLElement>('tbody td[data-pinned="left"]')]
    await expect(pinned).toHaveLength(6)
    for (const cell of pinned) {
      // A colour with alpha ("… / 0.5", "rgba(…)") lets the scrolled cells show through.
      await expect(getComputedStyle(cell).backgroundColor).not.toMatch(/\/\s*0?\.\d|rgba\(/)
    }
  },
}

export const PinnedColumnsWithRowClick: Story = {
  decorators: [frame({ maxWidth: 360, padding: 24 })],
  render: () => (
    <DataTable
      aria-label="Contratos"
      columns={columns}
      data={contratos.slice(0, 4)}
      pinnedColumns={{ left: ["numero"] }}
      onRowClick={fn()}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Com `onRowClick`, o botão da linha fica na primeira coluna, aqui a fixa. Com o foco nele (Tab), a linha inteira ganha o destaque, inclusive a célula fixa, como no hover.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const button = canvasElement.querySelector<HTMLElement>("tbody [data-row-action]")
    const cell = button?.closest("td")
    if (!button || !cell) throw new Error("expected the row's button in a cell")
    for (let i = 0; i < 5 && document.activeElement !== button; i++) await userEvent.tab()
    await expect(button).toHaveFocus()
    await expect(cell).toHaveAttribute("data-pinned", "left")
    // The row's layer reaches the pinned cell, which paints its own fill.
    await expect(getComputedStyle(cell).backgroundImage).not.toBe("none")
  },
}

export const Selectable: Story = {
  decorators: [frame({ padding: 24 })],
  render: () => {
    function Wrapper() {
      const [archived, setArchived] = useState<string[]>([])
      return (
        <Stack gap="sm">
          <Typography variant="caption" as="p" data-testid="selection-state">
            Arquivados: <strong>{archived.join(", ") || "nenhum"}</strong>
          </Typography>
          <DataTable
            aria-label="Contratos"
            columns={columns}
            data={contratos}
            getRowId={(row) => row.numero}
            selectable
            defaultSelectedRowIds={["C-2026-002"]}
            pagination={{ pageSize: 5 }}
            selectionActions={(ids) => (
              <Button size="sm" variant="outline" onClick={() => setArchived(ids)}>
                Arquivar
              </Button>
            )}
          />
        </Stack>
      )
    }
    return <Wrapper />
  },
  parameters: {
    docs: {
      description: {
        story: [
          "`selectable` põe uma caixa por linha (com o nome da linha) e uma no cabeçalho, que seleciona a página e mostra o estado misto. A seleção é uma lista de ids (`getRowId`), então sobrevive à troca de página.",
          "",
          '`selectionActions={(ids) => ...}` aparece numa barra acima da tabela, com a contagem e "Limpar seleção", enquanto há algo selecionado. Controle com `selectedRowIds` + `onSelectionChange`, ou comece com `defaultSelectedRowIds`.',
        ].join("\n"),
      },
    },
  },
}

export const FullToolbar: Story = {
  decorators: [frame({ padding: 16 })],
  render: () => {
    function Wrapper() {
      const [filtered, setFiltered] = useState(true)
      return (
        <DataTable
          aria-label="Contratos"
          columns={columns}
          data={contratos}
          searchableColumns={["numero", "cliente"]}
          onClearFilters={() => setFiltered(false)}
          clearFiltersDisabled={!filtered}
          downloadable
          pagination={{ pageSize: 5, pageSizeOptions: [5, 10, 20] }}
          showRowCount
        />
      )
    }
    return <Wrapper />
  },
  parameters: {
    docs: {
      description: {
        story:
          "Barra e rodapé completos (busca, limpar filtros, exportar, contagem, tamanho de página e páginas). Num telefone eles quebram linha em vez de espremer a busca ou sair da caixa.",
      },
    },
  },
}

export const ToolbarSlots: Story = {
  decorators: [frame({ padding: 16 })],
  render: () => (
    <DataTable
      aria-label="Contratos"
      columns={columns}
      data={contratos}
      searchableColumns={["numero", "cliente"]}
      toolbarStart={<Button variant="outline">Exibir vencidos</Button>}
      toolbarEnd={<Button>Novo contrato</Button>}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`toolbarStart` fica logo depois da busca e `toolbarEnd` antes de Limpar filtros e Exportar. Num telefone a barra quebra linha.",
      },
    },
  },
}

export const ToolbarSlotsWithoutSearch: Story = {
  decorators: [frame({ padding: 16 })],
  render: () => (
    <DataTable
      aria-label="Contratos"
      columns={columns}
      data={contratos}
      toolbarEnd={<Button>Novo contrato</Button>}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Sem `searchableColumns` e sem `globalFilter`, a barra mostra só o que está em `toolbarEnd`.",
      },
    },
  },
}

export const ControlledGlobalFilterWithoutList: Story = {
  decorators: [frame({ padding: 16 })],
  render: () => {
    function Wrapper() {
      const [busca, setBusca] = useState("")
      return (
        <DataTable
          aria-label="Contratos"
          columns={columns}
          data={contratos}
          searchable
          globalFilter={busca}
          onGlobalFilterChange={setBusca}
        />
      )
    }
    return <Wrapper />
  },
  parameters: {
    docs: {
      description: {
        story:
          "Com `searchable` e um `globalFilter` controlado, a busca aparece sem `searchableColumns` e pesquisa todas as colunas visíveis.",
      },
    },
  },
}

interface Endereco {
  numero: string
  endereco: string
}

const enderecos: Endereco[] = [
  {
    numero: "C-2026-001",
    endereco: "Avenida Brigadeiro Faria Lima, 3477, 14º andar, Itaim Bibi, São Paulo",
  },
  { numero: "C-2026-002", endereco: "Rua Augusta, 1200" },
]

export const TruncatedText: Story = {
  decorators: [frame({ padding: 24 })],
  render: () => (
    <DataTable
      aria-label="Endereços"
      columns={[
        { accessorKey: "numero", header: "Número" },
        formattedColumn<Endereco, string>({
          accessorKey: "endereco",
          header: "Endereço",
          truncate: { max: 24 },
        }),
      ]}
      data={enderecos}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`formattedColumn` com `truncate`: o texto cortado mostra o inteiro no hover, no foco do teclado (é uma parada de Tab) e num toque; o leitor de tela lê o texto inteiro.",
      },
    },
  },
}

export const FilenameByScope: Story = {
  decorators: [frame({ padding: 24 })],
  render: () => (
    <DataTable
      columns={columns}
      data={contratos}
      searchableColumns={["numero", "cliente"]}
      downloadable={{
        filename: (scope) => `contratos-${scope}.xlsx`,
      }}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`downloadable.filename` aceita uma função que recebe o escopo (`filtered` | `page` | `all`). Retorno falsy cai em `export.xlsx`; a função não deve lançar.",
      },
    },
  },
}

export const Searchable: Story = {
  decorators: [frame({ padding: 24 })],
  render: () => (
    <DataTable
      columns={columns}
      data={contratos}
      searchableColumns={["numero", "cliente"]}
      sortableColumns={["numero", "cliente", "vencimento", "valor"]}
      searchPlaceholder="Buscar por número ou cliente..."
    />
  ),
  parameters: {
    docs: {
      description: {
        story: "Input de busca aparece automaticamente quando `searchableColumns` é definido.",
      },
    },
  },
}

export const Paginated: Story = {
  decorators: [frame({ padding: 24 })],
  render: () => (
    <DataTable
      columns={columns}
      data={contratos}
      sortableColumns={["numero", "cliente", "vencimento", "valor"]}
      pagination={{ pageSize: 5 }}
      showRowCount
    />
  ),
  parameters: {
    docs: {
      description: {
        story: "Paginação com 5 linhas por página + contagem no footer.",
      },
    },
  },
}

export const PaginatedWithPageSizeSelector: Story = {
  decorators: [frame({ padding: 24 })],
  render: () => (
    <DataTable
      columns={columns}
      data={contratos}
      sortableColumns={["numero", "cliente", "vencimento", "valor"]}
      pagination={{ pageSize: 5, pageSizeOptions: [5, 10, 20, 50] }}
      showRowCount
    />
  ),
  parameters: {
    docs: {
      description: {
        story: [
          "Passe `pagination.pageSizeOptions` para renderizar o `Select` 'Linhas por página' no footer.",
          "Trocar a opção reseta o cursor pra página 1 (de forma atômica via `setPagination`) e propaga via `onPaginationChange`. Funciona em client- e server-side.",
          "",
          "```tsx",
          "<DataTable",
          "  columns={columns}",
          "  data={contratos}",
          "  pagination={{ pageSize: 5, pageSizeOptions: [5, 10, 20, 50] }}",
          "  showRowCount",
          "/>",
          "```",
        ].join("\n"),
      },
    },
  },
}

export const PaginatedWithPageSizeSelectorServerSide: Story = {
  decorators: [frame({ padding: 24 })],
  render: () => {
    function Wrapper() {
      const [{ pageIndex, pageSize }, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: 5,
      })
      const total = contratos.length
      const pageCount = Math.ceil(total / pageSize)
      const visible = contratos.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize)
      return (
        <Stack gap="sm">
          <Typography variant="caption" as="p">
            Server-side com seletor de tamanho de página. Página <strong>{pageIndex + 1}</strong> de{" "}
            {pageCount} · <strong>{pageSize}</strong> linhas/página.
          </Typography>
          <DataTable
            columns={columns}
            data={visible}
            sortableColumns={["numero", "cliente", "vencimento", "valor"]}
            manualPagination
            pageIndex={pageIndex}
            pageCount={pageCount}
            pagination={{ pageSize, pageSizeOptions: [5, 10, 20] }}
            onPaginationChange={(updater) => {
              const next =
                typeof updater === "function"
                  ? (updater as (old: PaginationState) => PaginationState)({ pageIndex, pageSize })
                  : updater
              // O consumer recebe `{pageIndex: 0, pageSize: novo}` atomicamente
              // quando o usuário troca o tamanho — sem fetch da página errada.
              setPagination(next)
            }}
            rowCount={total}
            showRowCount
          />
        </Stack>
      )
    }
    return <Wrapper />
  },
  parameters: {
    docs: {
      description: {
        story:
          "Mesma feature em modo manual/server-side: o `onPaginationChange` recebe `{pageIndex: 0, pageSize: novo}` em uma única chamada quando o usuário troca o tamanho — basta o consumer refazer o fetch com a nova fatia. O reset pra página 1 é garantido por `setPagination` atômico (em vez de duas chamadas encadeadas que perdiam o reset quando `pageIndex` ≠ 0).",
      },
    },
  },
}

export const Sortable: Story = {
  decorators: [frame({ padding: 24 })],
  render: () => (
    <DataTable
      aria-label="Contratos"
      columns={columns}
      data={contratos.slice(0, 8)}
      sortableColumns={["numero", "cliente", "vencimento", "valor"]}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Clique no header para alternar entre `asc` / `desc` / sem ordenação. Status fica fora de `sortableColumns` — header continua sendo texto puro.",
      },
    },
  },
}

export const Empty: Story = {
  decorators: [frame({ padding: 24 })],
  render: () => (
    <DataTable
      columns={columns}
      data={[]}
      searchableColumns={["numero", "cliente"]}
      sortableColumns={["numero", "cliente", "vencimento", "valor"]}
      emptyMessage="Nenhum contrato cadastrado."
    />
  ),
  parameters: {
    docs: {
      description: {
        story: "`emptyMessage` é exibido quando o data array vai a zero (ou após filtro).",
      },
    },
  },
}

export const ServerSide: Story = {
  decorators: [frame({ padding: 24 })],
  render: () => {
    function Wrapper() {
      const pageSize = 5
      const [pageIndex, setPageIndex] = useState(0)
      const total = contratos.length
      const pageCount = Math.ceil(total / pageSize)
      const visible = contratos.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize)
      return (
        <Stack gap="sm">
          <Typography variant="caption" as="p">
            Server-side: `manualPagination` ON, `pageCount={pageCount}` controla o total de páginas.
            Página atual: <strong>{pageIndex + 1}</strong> de {pageCount}.
          </Typography>
          <DataTable
            columns={columns}
            data={visible}
            sortableColumns={["numero", "cliente", "vencimento", "valor"]}
            manualPagination
            pageIndex={pageIndex}
            pageCount={pageCount}
            pagination={{ pageSize }}
            onPaginationChange={(updater) => {
              const next =
                typeof updater === "function"
                  ? (updater as (old: PaginationState) => PaginationState)({
                      pageIndex,
                      pageSize,
                    })
                  : updater
              setPageIndex(next.pageIndex)
            }}
            rowCount={total}
            showRowCount
          />
        </Stack>
      )
    }
    return <Wrapper />
  },
  parameters: {
    docs: {
      description: {
        story:
          "Server-side: o backend devolve uma página por vez. Passe `manualPagination`, `pageIndex`, `onPaginationChange` e o total do servidor em `rowCount` (o rodapé mostra esse total e a contagem de páginas sai dele; `pageCount` continua aceito). Sem `fetchAll`/`fetchFiltered`, a exportação oferece só a página atual.",
      },
    },
  },
}

export const English: Story = {
  decorators: [frame({ padding: 24 })],
  render: () => (
    <DataTable
      columns={columns}
      data={contratos.slice(0, 8)}
      searchableColumns={["numero", "cliente"]}
      sortableColumns={["numero", "cliente", "vencimento", "valor"]}
      pagination={{ pageSize: 5 }}
      downloadable
      labels={{
        search: "Search...",
        searchAriaLabel: "Search the table",
        empty: "No results.",
        loading: "Loading data…",
        paginationPrevious: "Previous page",
        paginationNext: "Next page",
        rowCount: (filtered, total) =>
          filtered === total
            ? `${total} record${total === 1 ? "" : "s"}`
            : `${filtered} of ${total} records`,
        pagination: {
          pageOf: (page, total) => `Page ${page} of ${total}`,
          range: (from, to, total) => `${from}–${to} of ${total}`,
        },
        sortBy: (h) => `Sort by ${h}`,
        exportTrigger: "Export to Excel",
        exportFiltered: "Export filtered data",
        exportPage: "Export current page",
        exportAll: "Export all data",
      }}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Full en-US override via the `labels` prop. Defaults are pt-BR; pass `labels={{ ... }}` to translate or rewrite copy per instance.",
      },
    },
  },
}

export const CustomLabels: Story = {
  decorators: [frame({ padding: 24 })],
  render: () => (
    <DataTable
      columns={columns}
      data={contratos.slice(0, 6)}
      searchableColumns={["numero", "cliente"]}
      sortableColumns={["numero", "cliente", "vencimento", "valor"]}
      showRowCount
      labels={{
        search: "Procurar contrato...",
        empty: "Sem contratos cadastrados.",
        rowCount: (filtered, total) =>
          filtered === total
            ? `${total} contrato${total === 1 ? "" : "s"} no total`
            : `Exibindo ${filtered} de ${total} contratos`,
      }}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Sobrescreva os textos padrão via `labels`. `rowCount` recebe a quantidade filtrada e total, e retorna a string completa.",
      },
    },
  },
}

export const WithRowCount: Story = {
  decorators: [frame({ padding: 24 })],
  render: () => (
    <DataTable
      columns={columns}
      data={contratos.slice(0, 8)}
      sortableColumns={["numero", "cliente", "vencimento", "valor"]}
      showRowCount
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Passe `showRowCount` para exibir a contagem total de registros no canto **inferior esquerdo**. Quando há filtro ativo a string vira `<filtrados> de <total> registros`. Independente de paginação — funciona em qualquer modo.",
      },
    },
  },
}

interface Pedido {
  numero: string
  cliente: string
  /** ISO date-only — vai ser exibida como `dd/MM/yyyy`. */
  vencimento: string
  /** ISO datetime — vai ser exibida como `dd/MM/yyyy HH:mm`. */
  criadoEm: string
}

const pedidos: Pedido[] = [
  {
    numero: "P-001",
    cliente: "Empresa A",
    vencimento: "2026-06-15",
    criadoEm: "2026-05-19T14:30:00",
  },
  {
    numero: "P-002",
    cliente: "Empresa B",
    vencimento: "2025-12-20",
    criadoEm: "2026-05-18T09:15:00",
  },
  {
    numero: "P-003",
    cliente: "Empresa C",
    vencimento: "2026-01-10",
    criadoEm: "2026-05-19T08:00:00",
  },
  {
    numero: "P-004",
    cliente: "Empresa D",
    vencimento: "2026-08-01",
    criadoEm: "2026-05-17T17:45:00",
  },
  {
    numero: "P-005",
    cliente: "Empresa E",
    vencimento: "2025-11-05",
    criadoEm: "2026-05-19T11:20:00",
  },
]

const pedidoColumns: ColumnDef<Pedido>[] = [
  { accessorKey: "numero", header: "Número" },
  { accessorKey: "cliente", header: "Cliente" },
  dateColumn<Pedido>({ accessorKey: "vencimento", header: "Vencimento" }),
  dateColumn<Pedido>({ accessorKey: "criadoEm", header: "Criado em" }),
]

export const WithDateColumns: Story = {
  decorators: [frame({ padding: 24 })],
  render: () => (
    <Stack gap="sm">
      <Typography variant="caption" as="p">
        Coluna <strong>Vencimento</strong> usa ISO date-only (`2026-06-15`) → renderiza
        `dd/MM/yyyy`. <strong>Criado em</strong> usa ISO datetime → renderiza `dd/MM/yyyy HH:mm`.
        Clique nos headers para ordenar — o sort compara timestamps, não strings, então a ordenação
        cronológica é correta mesmo quando a string formatada não está em ordem alfabética.
      </Typography>
      <DataTable
        columns={pedidoColumns}
        data={pedidos}
        sortableColumns={["vencimento", "criadoEm"]}
        showRowCount
      />
    </Stack>
  ),
  parameters: {
    docs: {
      description: {
        story: [
          '`dateColumn<TData>({ accessorKey, header })` cuida de formatação + sort. Detecta automaticamente se a linha tem hora/minuto (mode `"auto"`, default).',
          "",
          "```tsx",
          'import { dateColumn, DataTable } from "@amfernandesinc/ui"',
          "",
          "const cols: ColumnDef<Pedido>[] = [",
          '  { accessorKey: "numero", header: "Número" },',
          '  dateColumn<Pedido>({ accessorKey: "vencimento", header: "Vencimento" }),',
          '  dateColumn<Pedido>({ accessorKey: "criadoEm", header: "Criado em", showTime: true }),',
          "]",
          "```",
          "",
          'Aceita `Date`, ISO string, string BR (`19/05/2026 14:30`) ou epoch (number). `showTime` pode ser `"auto"` (default), `true` ou `false`. Instantes aparecem em `timeZone` (padrão `America/Sao_Paulo`; use `"UTC"` para datas gravadas como meia-noite UTC).',
        ].join("\n"),
      },
    },
  },
}

export const WithRowClick: Story = {
  decorators: [frame({ padding: 24 })],
  render: () => {
    function Wrapper() {
      const [selected, setSelected] = useState<Contrato | null>(null)
      return (
        <Stack gap="sm">
          <Typography variant="caption" as="p">
            Clique em uma linha (ou Tab até o número + Enter) para selecionar o contrato.
            {selected ? (
              <>
                {" "}
                Selecionado:{" "}
                <strong>
                  {selected.numero} — {selected.cliente}
                </strong>
              </>
            ) : (
              " Nenhum selecionado."
            )}
          </Typography>
          <DataTable
            columns={columns}
            data={contratos.slice(0, 8)}
            sortableColumns={["numero", "cliente", "vencimento", "valor"]}
            onRowClick={(row) => setSelected(row)}
          />
        </Stack>
      )
    }
    return <Wrapper />
  },
  parameters: {
    docs: {
      description: {
        story:
          "Passe `onRowClick={(row) => ...}` para tornar a linha inteira clicável com o mouse. Para o teclado e o leitor de tela, o conteúdo da primeira célula vira um `<button>` com o mesmo nome (Tab, Enter, Espaço); a linha e as células continuam sendo linha e células da tabela.",
      },
    },
  },
}

export const WithRowClickAndActions: Story = {
  decorators: [frame({ padding: 24 })],
  render: () => {
    function Wrapper() {
      const [opened, setOpened] = useState<string | null>(null)
      const [action, setAction] = useState<string | null>(null)
      const actionColumns: ColumnDef<Contrato>[] = [
        ...columns.slice(0, 2),
        {
          id: "acoes",
          header: "Ações",
          cell: ({ row }) => (
            <DropdownMenu
              align="end"
              trigger={
                <IconButton
                  icon={<MoreHorizontal />}
                  label={`Ações de ${row.original.numero}`}
                  size="sm"
                  tooltip={false}
                />
              }
              items={[
                { label: "Editar", onSelect: () => setAction(`Editar ${row.original.numero}`) },
                {
                  label: "Arquivar",
                  onSelect: () => setAction(`Arquivar ${row.original.numero}`),
                },
              ]}
            />
          ),
        },
      ]
      return (
        <Stack gap="sm">
          <Typography variant="caption" as="p" data-testid="row-click-state">
            Linha aberta: <strong>{opened ?? "nenhuma"}</strong>. Ação:{" "}
            <strong>{action ?? "nenhuma"}</strong>.
          </Typography>
          <DataTable
            columns={actionColumns}
            data={contratos.slice(0, 4)}
            onRowClick={(row) => setOpened(row.numero)}
          />
        </Stack>
      )
    }
    return <Wrapper />
  },
  parameters: {
    docs: {
      description: {
        story:
          "Linha clicável com um menu de ações por linha. Abrir o menu e escolher um item, com o mouse ou o teclado, não abre a linha: o clique e as teclas que começam num controle da linha são do controle.",
      },
    },
  },
}

export const WithRowColoring: Story = {
  decorators: [frame({ padding: 24 })],
  render: () => (
    <DataTable
      columns={columns}
      data={contratos.slice(0, 10)}
      sortableColumns={["numero", "cliente", "vencimento", "valor"]}
      rowTone={(row) => (row.status === "vencido" ? "muted" : undefined)}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          '`rowTone(row, index)` pinta a superfície da linha com um tom fechado (`muted` / `accent`). Aqui as linhas `vencido` usam `"muted"`; quem diz o status é o ponto colorido da célula. Retorne `undefined` ou `"default"` para o estilo padrão.',
      },
    },
  },
}

export const ClickableAndColored: Story = {
  decorators: [frame({ padding: 24 })],
  render: () => {
    function Wrapper() {
      const [selected, setSelected] = useState<string | null>(null)
      return (
        <Stack gap="sm">
          <Typography variant="caption" as="p">
            Combinação: linhas coloridas por status + clique para selecionar.
            {selected ? (
              <>
                {" "}
                Selecionado: <strong>{selected}</strong>
              </>
            ) : null}
          </Typography>
          <DataTable
            columns={columns}
            data={contratos.slice(0, 8)}
            sortableColumns={["numero", "cliente", "vencimento", "valor"]}
            onRowClick={(row) => setSelected(row.numero)}
            rowTone={(row) => {
              if (row.numero === selected) return "accent"
              if (row.status === "vencido") return "muted"
              return undefined
            }}
          />
        </Stack>
      )
    }
    return <Wrapper />
  },
  parameters: {
    docs: {
      description: {
        story:
          '`onRowClick` e `rowTone` se combinam: a linha selecionada usa `"accent"`, e as vencidas `"muted"`.',
      },
    },
  },
}

// An archived row is `muted`, the colour of a `secondary` badge.
const archivedColumns: ColumnDef<Contrato>[] = [
  { accessorKey: "numero", header: "Número" },
  { accessorKey: "cliente", header: "Cliente" },
  {
    id: "situacao",
    header: "Situação",
    cell: ({ row }) =>
      row.original.status === "vencido" ? (
        <Badge variant="secondary">Arquivado</Badge>
      ) : (
        <Badge variant="success">Ativo</Badge>
      ),
  },
]

export const MutedRowWithBadge: Story = {
  decorators: [frame({ padding: 24 })],
  render: () => (
    <DataTable
      columns={archivedColumns}
      data={contratos.slice(0, 6)}
      rowTone={(row) => (row.status === "vencido" ? "muted" : undefined)}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Numa linha `"muted"`, um `Badge variant="secondary"` teria a cor da própria linha: ele ganha o fundo do cartão e continua com cara de selo.',
      },
    },
  },
  play: async ({ canvasElement }) => {
    const badge = within(canvasElement).getAllByText("Arquivado")[0] as HTMLElement
    const row = badge.closest("tr") as HTMLElement
    const root = document.documentElement
    const still = document.createElement("style")
    still.textContent = "*,*::before,*::after{transition:none!important}"
    document.head.append(still)
    try {
      for (const dark of [false, true]) {
        root.classList.toggle("dark", dark)
        await expect(getComputedStyle(badge).backgroundColor).not.toBe(
          getComputedStyle(row).backgroundColor,
        )
      }
    } finally {
      root.classList.remove("dark")
      still.remove()
    }
  },
}

export const WithDownload: Story = {
  decorators: [frame({ padding: 24 })],
  render: () => (
    <Stack gap="lg">
      <Stack gap="sm">
        <Typography variant="caption" as="p">
          <strong>Toolbar com busca + download</strong> — busca à esquerda, botão `Exportar para
          Excel` (outline) à direita. Clique pra abrir o menu com os escopos.
        </Typography>
        <DataTable
          columns={columns}
          data={contratos}
          searchableColumns={["numero", "cliente"]}
          sortableColumns={["numero", "cliente", "vencimento", "valor"]}
          pagination={{ pageSize: 5 }}
          showRowCount
          downloadable={{
            filename: "contratos.xlsx",
            sheetName: "Contratos",
          }}
        />
      </Stack>

      <Stack gap="sm">
        <Typography variant="caption" as="p">
          <strong>Só download (sem busca)</strong> — botão ainda fica à direita; o lado esquerdo do
          toolbar fica vazio.
        </Typography>
        <DataTable
          columns={columns}
          data={contratos.slice(0, 6)}
          sortableColumns={["numero", "cliente", "vencimento", "valor"]}
          downloadable
        />
      </Stack>
    </Stack>
  ),
  parameters: {
    docs: {
      description: {
        story: [
          "Passe `downloadable` para expor um botão `Exportar para Excel` (variante outline, ícone Download) à direita do toolbar.",
          "",
          "O click abre um menu (`DropdownMenu`) com até 3 itens:",
          "1. **Exportar dados filtrados** — todas as linhas que passam pela busca (`getFilteredRowModel`), ignorando paginação.",
          "2. **Exportar página atual** — só as linhas visíveis no momento (`getRowModel` — após filtro + paginação).",
          "3. **Exportar todos os dados** — o array `data` original, sem filtros nem paginação.",
          "",
          '**Geração do arquivo**: usa `write-excel-file` **lazy-loaded** via `await import("write-excel-file/browser")` — o package só é baixado no primeiro clique de export. Datas saem como datas do Excel, no mesmo dia do calendário que a tabela mostra; o cabeçalho fica em negrito e congelado. Default: 1 sheet ("Dados"), 1 linha por registro e o que a tela mostra: 1 coluna por coluna com dado, na ordem, com o valor do acessor (chave aninhada e `accessorFn` inclusive) e o `header` como título (ou o id). Colunas sem dado (ações) ficam de fora; `meta.export: false` tira uma coluna e `meta.export: (row, value) => valor` troca o valor; `dateColumn` sai como data. "Exportar dados filtrados" mantém a ordenação da tela. Se a exportação falhar, `onExportError(error)` é chamado e a mensagem `labels.exportError` aparece sob a barra.',
          "",
          "**Customização (objeto)**: `downloadable={{ filename, sheetName, rowToRecord }}`.",
          '- `filename` — default `"export.xlsx"`.',
          '- `sheetName` — default `"Dados"`.',
          "- `rowToRecord(row)` — mapping custom de cada linha pro objeto exportado. Use pra renomear colunas, formatar valores (BRL, datas), ou omitir campos.",
          "",
          "```tsx",
          'import { DataTable } from "@amfernandesinc/ui"',
          "",
          "<DataTable",
          "  columns={columns}",
          "  data={contratos}",
          '  searchableColumns={["numero", "cliente"]}',
          "  pagination={{ pageSize: 10 }}",
          "  downloadable={{",
          '    filename: "contratos.xlsx",',
          '    sheetName: "Contratos",',
          "    rowToRecord: (r) => ({",
          "      Número: r.numero,",
          "      Cliente: r.cliente,",
          "      Valor: brl.format(r.valor),",
          "    }),",
          "  }}",
          "/>",
          "```",
          "",
          "Botão fica `disabled` quando `data.length === 0`. Em `loading=true` vira skeleton.",
        ].join("\n"),
      },
    },
  },
}

const groupedColumns: ColumnDef<Contrato>[] = [
  { accessorKey: "numero", header: "Número" },
  {
    id: "contrato",
    header: "Contrato",
    columns: [
      { accessorKey: "cliente", header: "Cliente" },
      { accessorKey: "vencimento", header: "Vencimento" },
    ],
  },
  {
    accessorKey: "valor",
    header: "Valor",
    cell: ({ row }) => brl.format(row.original.valor),
  },
]

export const GroupedHeaders: Story = {
  decorators: [frame({ padding: 24 })],
  render: () => (
    <DataTable
      aria-label="Contratos"
      columns={groupedColumns}
      data={contratos.slice(0, 5)}
      sortableColumns={["numero", "cliente", "valor"]}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Uma coluna com `columns` vira um cabeçalho de grupo que ocupa as suas colunas (`colSpan`, `scope="colgroup"`). Só os cabeçalhos das colunas finais ordenam.',
      },
    },
  },
}

const totalColumns: ColumnDef<Contrato>[] = [
  { accessorKey: "numero", header: "Número", footer: "Total" },
  { accessorKey: "cliente", header: "Cliente" },
  {
    accessorKey: "valor",
    header: "Valor",
    cell: ({ row }) => brl.format(row.original.valor),
    footer: ({ table }) =>
      brl.format(
        table
          .getFilteredRowModel()
          .rows.reduce((sum, row) => sum + (row.getValue("valor") as number), 0),
      ),
  },
]

export const WithTotals: Story = {
  decorators: [frame({ padding: 24 })],
  render: () => (
    <DataTable
      aria-label="Contratos"
      columns={totalColumns}
      data={contratos.slice(0, 5)}
      searchableColumns={["numero", "cliente"]}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "O `footer` de cada coluna aparece num `<tfoot>`: totais, médias, contagens. Ele recebe o contexto do TanStack (`table`, `column`), então pode somar as linhas filtradas.",
      },
    },
  },
}

interface Assinatura {
  numero: string
  assinadoEm: Date
}

const assinaturas: Assinatura[] = [
  { numero: "C-2026-001", assinadoEm: new Date(2026, 4, 19) },
  { numero: "C-2026-002", assinadoEm: new Date(2026, 4, 20, 14, 30) },
]

const assinaturaColumns: ColumnDef<Assinatura>[] = [
  { accessorKey: "numero", header: "Número" },
  {
    accessorKey: "assinadoEm",
    header: "Assinado em",
    cell: ({ row }) =>
      row.original.assinadoEm.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }),
  },
]

export const ExportDates: Story = {
  decorators: [frame({ padding: 24 })],
  render: () => (
    <DataTable
      columns={assinaturaColumns}
      data={assinaturas}
      downloadable={{ filename: "assinaturas.xlsx" }}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Datas (`Date`) saem no `.xlsx` como datas do Excel, no mesmo dia e hora que a tabela mostra, em qualquer fuso do navegador.",
      },
    },
  },
}

const csvContratos: Contrato[] = [
  ...contratos.slice(0, 3),
  {
    numero: "C-2026-099",
    cliente: "=SOMA(A1:A2)",
    vencimento: "2026-10-01",
    valor: 1234.56,
    status: "pendente",
  },
]

export const ExportCsv: Story = {
  decorators: [frame({ padding: 24 })],
  render: () => (
    <DataTable columns={columns} data={csvContratos} downloadable={{ filename: "contratos.csv" }} />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Com `filename` terminado em `.csv`, a própria lib escreve o arquivo para o Excel brasileiro: UTF-8 com BOM, `;` entre as células, vírgula decimal, datas em `dd/mm/aaaa` e `'` na frente de texto que começa com `=`, `+`, `-` ou `@` (o Excel o rodaria como fórmula).",
      },
    },
  },
}

export const WithError: Story = {
  decorators: [frame({ padding: 24 })],
  render: () => {
    function Wrapper() {
      const [state, setState] = useState<"error" | "loading" | "ready">("error")
      return (
        <DataTable
          columns={columns}
          data={state === "ready" ? contratos.slice(0, 5) : []}
          loading={state === "loading"}
          error={state === "error" ? "Não foi possível carregar os contratos." : undefined}
          onRetry={() => {
            setState("loading")
            window.setTimeout(() => setState("ready"), 1200)
          }}
          pagination={{ pageSize: 5 }}
        />
      )
    }
    return <Wrapper />
  },
  parameters: {
    docs: {
      description: {
        story:
          '`error` mostra a falha no corpo da tabela (como alerta), no lugar de "Nenhum resultado."; com `onRetry`, um botão "Tentar de novo" (`labels.retry`). `error={true}` usa o texto de `labels.error`.',
      },
    },
  },
}

export const Loading: Story = {
  decorators: [frame({ padding: 24 })],
  render: () => (
    <Stack gap="lg">
      <Stack gap="sm">
        <Typography variant="caption" as="p">
          <strong>Loading básico</strong> — sem busca, sem paginação. Renderiza 5 linhas skeleton
          (default).
        </Typography>
        <DataTable
          columns={columns}
          data={[]}
          loading
          sortableColumns={["numero", "cliente", "vencimento", "valor"]}
        />
      </Stack>

      <Stack gap="sm">
        <Typography variant="caption" as="p">
          <strong>Com busca + paginação</strong> — o input de busca continua utilizável (o ícone
          pulsa); o número de linhas vem de `pagination.pageSize` (aqui 8); a paginação fica
          desabilitada; a contagem no footer vira skeleton.
        </Typography>
        <DataTable
          columns={columns}
          data={[]}
          loading
          searchableColumns={["numero", "cliente"]}
          sortableColumns={["numero", "cliente", "vencimento", "valor"]}
          pagination={{ pageSize: 8 }}
          showRowCount
        />
      </Stack>
    </Stack>
  ),
  parameters: {
    docs: {
      description: {
        story: [
          "Passe `loading` (boolean) para exibir um estado skeleton enquanto os dados carregam. O componente:",
          "",
          "- Renderiza tantas linhas skeleton quanto o tamanho de página atual (5 sem paginação), cada uma com `columns.length` células (larguras variando entre 5 valores pra parecer natural).",
          '- Anuncia `labels.loading` ("Carregando dados…") pela região de status da tabela, que fica no DOM desde o início.',
          "- O campo de busca continua montado e utilizável (quem digita não perde o foco); só o ícone de busca pulsa.",
          "- Footer: a contagem (`showRowCount`) vira skeleton e a paginação fica desabilitada. O botão de exportar (`downloadable`) também vira skeleton.",
          "- Cabeçalho permanece — colunas são conhecidas estaticamente.",
          '- `aria-busy="true"` no wrapper externo para assistive tech anunciar uma única vez.',
          "",
          "```tsx",
          'import { DataTable } from "@amfernandesinc/ui"',
          "",
          "<DataTable",
          "  columns={columns}",
          "  data={data ?? []}",
          "  loading={isLoading}",
          '  searchableColumns={["numero", "cliente"]}',
          "  pagination={{ pageSize: 10 }}",
          "  showRowCount",
          "/>",
          "```",
        ].join("\n"),
      },
    },
  },
}
