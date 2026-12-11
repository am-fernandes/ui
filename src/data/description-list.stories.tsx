import type { Meta, StoryObj } from "@storybook/react-vite"

import { Badge } from "../primitives/badge"
import { Card } from "./card"
import { DescriptionList } from "./description-list"

const meta: Meta<typeof DescriptionList> = {
  title: "Data/DescriptionList",
  component: DescriptionList,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: [
          "Os dados de um registro, cada rótulo sobre o seu valor: os detalhes de um lead num `Sheet`, os dados de um cliente num `Card`. No lugar de um `<dl>` com `grid` e `text-muted-foreground`.",
          "",
          "- `items`: `label`, `value` (já formatado, com `formatCPF`, `formatBRL`) e `wide`, que põe um item numa linha só dele (e-mail, endereço, observação).",
          "- `columns` (1, 2 ou 3; padrão 2) segue a largura da própria lista, não da tela: 2 colunas a partir de 512px, 3 a partir de 768px, uma abaixo disso. Num `Sheet` do tamanho padrão (384px), fica em uma coluna.",
          '- Valor vazio (`null`, `undefined`, `""`) aparece como "—", para o dado ausente se ler como ausente. Números se alinham (`tabular-nums`).',
          "",
          "Para vários registros, um sob o outro, `List`; para registros em colunas, `Table`. Para editar os dados, os campos num `FormLayout`.",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    items: {
      control: false,
      description: "Os dados, na ordem de leitura: `{ label, value, wide? }`.",
      table: { type: { summary: "DescriptionListItem[]" } },
    },
    columns: {
      control: "inline-radio",
      options: [1, 2, 3],
      description:
        "Quantas colunas, quando a lista tem espaço: 2 a partir de 512px da própria largura, 3 a partir de 768px; abaixo disso, uma.",
      table: { type: { summary: "1 | 2 | 3" }, defaultValue: { summary: "2" } },
    },
  },
}

export default meta
type Story = StoryObj<typeof DescriptionList>

export const InACard: Story = {
  args: {
    columns: 2,
    items: [
      { label: "CPF", value: "123.456.789-09" },
      { label: "Telefone", value: "(11) 98765-4321" },
      { label: "Renda familiar", value: "R$ 12.500,00" },
      { label: "Status", value: <Badge variant="success">Aprovado</Badge> },
      { label: "Profissão", value: null },
      { label: "E-mail", value: "ana.souza@exemplo.com.br", wide: true },
    ],
  },
  render: (args) => (
    <Card title="Dados pessoais" headingLevel={2}>
      <DescriptionList {...args} />
    </Card>
  ),
}
