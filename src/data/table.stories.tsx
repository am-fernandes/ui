import type { Meta, StoryObj } from "@storybook/react-vite"

import { formatBRL } from "@/lib/currency"
import { Card } from "./card"
import { Table } from "./table"

type Parcela = { n: number; vencimento: string; valor: number }
const parcelas: Parcela[] = [
  { n: 1, vencimento: "10/01/2027", valor: 1250 },
  { n: 2, vencimento: "10/02/2027", valor: 1250 },
  { n: 3, vencimento: "10/03/2027", valor: 1312.5 },
]

const meta: Meta<typeof Table<Parcela>> = {
  title: "Data/Table",
  component: Table,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: [
          "Uma tabela pequena, só para ler: as parcelas de uma proposta, um resumo num `Card`. O mesmo visual da `DataTable` (linhas, cabeçalho, números à direita), no lugar de uma `<table>` com classes.",
          "",
          "- `columns`: `header` (o título da coluna, único na tabela), `cell` (o que a célula mostra, já formatado com `formatBRL`, `formatDate`) e `numeric` (à direita, dígitos alinhados de uma linha para a outra).",
          '- `rows` são os seus registros; `getRowId` devolve o id estável de cada um. Sem linhas, a tabela diz "Nenhum resultado." sob o cabeçalho, como a `DataTable` (o texto é o `dataTable.empty` do `UIProvider`).',
          '- Dê um nome à tabela com `aria-label` ("Parcelas da proposta") ou com `caption`, uma nota que aparece sob as linhas.',
          '- `density="compact"` para um painel denso.',
          '- Num `Card padding="none"`, a tabela vai de uma borda à outra do card.',
          "",
          "Busca, ordenação, páginas, linhas clicáveis ou export: `DataTable`. Registros sem colunas para comparar: `List`.",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    columns: {
      control: false,
      description:
        "As colunas, da esquerda para a direita: `{ header, cell, numeric? }`. O `header` é a chave da coluna: não repita.",
      table: { type: { summary: "TableColumn<Row>[]" } },
    },
    rows: {
      control: "object",
      description: "As linhas, de cima para baixo: os seus registros.",
      table: { type: { summary: "Row[]" } },
    },
    getRowId: {
      control: false,
      description: "O id estável de cada linha (o id do registro), para o React manter cada uma.",
      table: { type: { summary: "(row: Row) => string" } },
    },
    caption: {
      control: "text",
      description: 'Uma nota sob as linhas, que também dá nome à tabela ("Valores em reais").',
      table: { type: { summary: "ReactNode" } },
    },
    density: {
      control: "inline-radio",
      options: ["default", "compact"],
      description: "`compact` para uma tabela num painel denso: linhas mais baixas.",
      table: { type: { summary: '"default" | "compact"' }, defaultValue: { summary: '"default"' } },
    },
    "aria-label": {
      control: "text",
      description: 'Nome da tabela para o leitor de tela ("Parcelas da proposta").',
      table: { type: { summary: "string" } },
    },
    "aria-labelledby": {
      control: false,
      description: "O `id` do título que nomeia a tabela, no lugar de `aria-label`.",
      table: { type: { summary: "string" } },
    },
  },
}

export default meta
type Story = StoryObj<typeof Table<Parcela>>

export const Parcelas: Story = {
  args: {
    "aria-label": "Parcelas da proposta",
    density: "default",
    columns: [
      { header: "Parcela", cell: (p) => `${p.n} de 3` },
      { header: "Vencimento", cell: (p) => p.vencimento },
      { header: "Valor", cell: (p) => formatBRL(p.valor), numeric: true },
    ],
    rows: parcelas,
    getRowId: (p) => String(p.n),
  },
  render: (args) => (
    <Card title="Parcelas da proposta" headingLevel={2} padding="none">
      <Table {...args} />
    </Card>
  ),
}

export const Empty: Story = {
  args: { ...Parcelas.args, rows: [] },
  render: Parcelas.render,
  parameters: {
    docs: {
      description: {
        story:
          'Sem linhas, a tabela mantém o cabeçalho e diz "Nenhum resultado." numa linha só, como a `DataTable`. Para trocar o texto no app inteiro, `<UIProvider labels={{ dataTable: { empty } }}>`.',
      },
    },
  },
}
