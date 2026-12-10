import type { Meta, StoryObj } from "@storybook/react-vite"

import { Badge } from "../primitives/badge"
import { Card } from "./card"
import { DescriptionList } from "./description-list"

const meta: Meta<typeof DescriptionList> = {
  title: "Data/DescriptionList",
  component: DescriptionList,
  parameters: {
    docs: {
      description: {
        component: [
          "Os dados de um registro, cada rótulo sobre o seu valor, no lugar de um `<dl>` com `grid` e `text-muted-foreground`.",
          "",
          "- `columns` (padrão 2) segue a largura da própria lista: num `Sheet`, uma coluna.",
          "- `wide` põe um item numa linha só dele (e-mail, endereço).",
          '- Valor vazio aparece como "—"; números se alinham (`tabular-nums`).',
        ].join("\n"),
      },
    },
  },
}

export default meta
type Story = StoryObj<typeof DescriptionList>

export const InACard: Story = {
  render: () => (
    <Card title="Dados pessoais" headingLevel={2}>
      <DescriptionList
        items={[
          { label: "CPF", value: "123.456.789-09" },
          { label: "Telefone", value: "(11) 98765-4321" },
          { label: "Renda familiar", value: "R$ 12.500,00" },
          { label: "Status", value: <Badge variant="success">Aprovado</Badge> },
          { label: "Profissão", value: null },
          { label: "E-mail", value: "ana.souza@exemplo.com.br", wide: true },
        ]}
      />
    </Card>
  ),
}
