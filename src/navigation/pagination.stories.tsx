import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, within } from "storybook/test"

import { Pagination, type PaginationProps } from "./pagination"

function Controlled(props: Partial<PaginationProps> & { initialPage?: number }) {
  const { initialPage = 1, ...rest } = props
  const [page, setPage] = React.useState(initialPage)
  return <Pagination totalPages={10} {...rest} page={page} onPageChange={setPage} />
}

const meta = {
  title: "Navigation/Pagination",
  component: Pagination,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: [
          "Paginação independente, para listas, cards e tabelas paginadas no servidor.",
          "",
          "- **Total conhecido** — `totalItems` (+ `pageSize`) ou `totalPages`. Com `totalItems`, aparece o resumo “11–20 de 243”.",
          "- **Cursor** — sem total, use `hasMore`: só anterior/próxima.",
          '- `variant="pages"` (padrão) mostra números com reticências, sempre com o mesmo número de posições (o controle não muda de largura ao paginar). `variant="compact"` mostra “Página 3 de 10”.',
          "- `siblingCount` — quantas páginas vizinhas à atual aparecem antes das reticências.",
          "- `pageSizeOptions` + `onPageSizeChange` mostram o seletor de itens por página (o mesmo da `DataTable`); trocar o tamanho volta para a página 1.",
          "- `getPageHref` gera links de verdade (`?page=3`), que dá para abrir em nova aba; `onPageChange` continua sendo chamado. Com o `renderLink` do `UIProvider`, os links usam o `<Link>` do seu roteador.",
          "- `labels` — textos trocáveis (anterior/próxima, resumo, etc.); padrão em pt-BR (`defaultPaginationLabels`).",
          "- Não há `className` / `style`.",
          "",
          "A página é 1-based e controlada: guarde-a no estado (ou na URL) e atualize em `onPageChange`.",
        ].join("\n"),
      },
    },
  },
  args: { page: 1, totalPages: 10, onPageChange: () => {} },
  argTypes: {
    page: {
      control: { type: "number", min: 1 },
      description: "Página atual, 1-based.",
      table: { type: { summary: "number" } },
    },
    totalPages: {
      control: { type: "number", min: 1 },
      description: "Total de páginas quando o total de itens não é conhecido.",
      table: { type: { summary: "number" } },
    },
    totalItems: {
      control: { type: "number", min: 0 },
      description: "Total de itens; com `pageSize`, calcula as páginas e o resumo.",
      table: { type: { summary: "number" } },
    },
    pageSize: {
      control: { type: "number", min: 1 },
      description: "Itens por página quando `totalItems` é usado.",
      table: { type: { summary: "number" } },
    },
    pageSizeOptions: {
      control: "object",
      description: "Tamanhos do seletor de itens por página.",
      table: { type: { summary: "number[]" } },
    },
    siblingCount: {
      control: { type: "number", min: 0 },
      description: "Páginas vizinhas visíveis antes das reticências.",
      table: { type: { summary: "number" }, defaultValue: { summary: "1" } },
    },
    variant: {
      control: "inline-radio",
      options: ["pages", "compact"],
      description: "Números com reticências ou “Página X de Y”.",
      table: {
        type: { summary: '"pages" | "compact"' },
        defaultValue: { summary: '"pages"' },
      },
    },
    showFirstLast: {
      control: "boolean",
      description: "Atalhos para a primeira e a última página.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } },
    },
    hasMore: {
      control: "boolean",
      description: "Modo cursor: sem total, só anterior/próxima.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } },
    },
    size: {
      control: "inline-radio",
      options: ["sm", "md"],
      description: "Altura dos controles: 32px ou 40px.",
      table: {
        type: { summary: '"sm" | "md"' },
        defaultValue: { summary: '"md"' },
      },
    },
    disabled: {
      control: "boolean",
      description: "Desabilita todos os controles.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } },
    },
    getPageHref: {
      control: false,
      description: "Gera href por página; links reais com fallback seguro.",
      table: { type: { summary: "(page: number) => string" } },
    },
    labels: {
      control: false,
      description: "Textos da paginação.",
      table: { type: { summary: "Partial<PaginationLabels>" } },
    },
    onPageChange: {
      control: false,
      description: "Chamado com a nova página.",
      table: { category: "Eventos" },
    },
    onPageSizeChange: {
      control: false,
      description: "Chamado com o novo tamanho de página.",
      table: { category: "Eventos" },
    },
  },
} satisfies Meta<typeof Pagination>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => <Controlled />,
}

function PlaygroundDemo({
  page: pageProp,
  onPageChange,
  ...props
}: React.ComponentProps<typeof Pagination>) {
  const [page, setPage] = React.useState(pageProp)
  React.useEffect(() => {
    setPage(pageProp)
  }, [pageProp])
  return (
    <Pagination
      {...props}
      page={page}
      onPageChange={(next) => {
        setPage(next)
        onPageChange?.(next)
      }}
    />
  )
}

export const Playground: Story = {
  args: { page: 3, totalPages: 10 },
  render: (args) => <PlaygroundDemo {...args} />,
}

export const ManyPages: Story = {
  render: () => <Controlled totalPages={50} initialPage={25} showFirstLast />,
  parameters: {
    docs: {
      description: {
        story:
          "Com muitas páginas, as reticências substituem as que ficam longe da atual. `showFirstLast` adiciona os atalhos para a primeira e a última.",
      },
    },
  },
}

function WithTotalsDemo() {
  const [page, setPage] = React.useState(1)
  const [pageSize, setPageSize] = React.useState(10)
  return (
    <Pagination
      page={page}
      onPageChange={setPage}
      totalItems={243}
      pageSize={pageSize}
      pageSizeOptions={[10, 20, 50]}
      onPageSizeChange={setPageSize}
    />
  )
}

export const WithTotals: Story = {
  render: () => <WithTotalsDemo />,
  parameters: {
    docs: {
      description: {
        story: "`totalItems` mostra o resumo do intervalo; `pageSizeOptions` mostra o seletor.",
      },
    },
  },
}

export const Compact: Story = {
  render: () => <Controlled variant="compact" totalPages={12} initialPage={3} />,
}

function CursorDemo() {
  const [page, setPage] = React.useState(1)
  return <Pagination page={page} onPageChange={setPage} hasMore={page < 4} />
}

export const Cursor: Story = {
  render: () => <CursorDemo />,
  parameters: {
    docs: {
      description: {
        story:
          "APIs com cursor não sabem o total: passe `hasMore` e a próxima fica habilitada enquanto houver mais.",
      },
    },
  },
}

export const Links: Story = {
  render: () => <Controlled totalPages={8} getPageHref={(page) => `#pagina-${page}`} />,
  parameters: {
    docs: {
      description: {
        story:
          "Com `getPageHref`, cada página é um `<a>`: dá para abrir em nova aba e o buscador segue os links.",
      },
    },
  },
}

export const Small: Story = {
  render: () => <Controlled size="sm" totalPages={20} initialPage={10} />,
}

export const Disabled: Story = {
  args: { page: 3, totalPages: 10, disabled: true },
}

export const Interaction: Story = {
  render: () => <Controlled />,
  parameters: {
    docs: {
      description: {
        story: "Teste de interação: próxima página e clique num número movem a página atual.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("button", { name: "Próxima página" }))
    await expect(canvas.getByRole("button", { name: "Página 2" })).toHaveAttribute(
      "aria-current",
      "page",
    )
    await userEvent.click(canvas.getByRole("button", { name: "Página 10" }))
    await expect(canvas.getByRole("button", { name: "Página 10" })).toHaveAttribute(
      "aria-current",
      "page",
    )
    await expect(canvas.getByRole("button", { name: "Próxima página" })).toHaveAttribute(
      "aria-disabled",
      "true",
    )
  },
}
