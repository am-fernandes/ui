import type { Meta, StoryObj } from "@storybook/react-vite"

import { formatBRL } from "@/lib/currency"
import { Card } from "./card"
import { Table } from "./table"

const meta: Meta<typeof Table> = {
  title: "Data/Table",
  component: Table,
  parameters: {
    docs: {
      description: {
        component: [
          "Uma tabela pequena, só para ler: as parcelas de uma proposta, um resumo num `Card`. O mesmo visual da `DataTable`, no lugar de uma `<table>` com classes.",
          "",
          "- `columns`: `header`, `cell` (o que a célula mostra, já formatado) e `numeric` (à direita, dígitos alinhados).",
          '- `density="compact"` para um painel denso. Busca, ordenação, páginas ou export: `DataTable`.',
        ].join("\n"),
      },
    },
  },
}

export default meta

type Parcela = { n: number; vencimento: string; valor: number }
const parcelas: Parcela[] = [
  { n: 1, vencimento: "10/01/2027", valor: 1250 },
  { n: 2, vencimento: "10/02/2027", valor: 1250 },
  { n: 3, vencimento: "10/03/2027", valor: 1312.5 },
]

export const Parcelas: StoryObj = {
  render: () => (
    <Card title="Parcelas da proposta" headingLevel={2} padding="none">
      <Table
        aria-label="Parcelas da proposta"
        columns={[
          { header: "Parcela", cell: (p: Parcela) => `${p.n} de 3` },
          { header: "Vencimento", cell: (p: Parcela) => p.vencimento },
          { header: "Valor", cell: (p: Parcela) => formatBRL(p.valor), numeric: true },
        ]}
        rows={parcelas}
        getRowId={(p) => String(p.n)}
      />
    </Card>
  ),
}
