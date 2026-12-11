import type { Meta, StoryObj } from "@storybook/react-vite"

import { formatBRL } from "@/lib/currency"
import { Badge } from "../primitives/badge"
import { Card } from "./card"
import { List } from "./list"

const meta: Meta<typeof List> = {
  title: "Data/List",
  component: List,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: [
          "Registros um sob o outro, com uma linha entre eles: os contratos de um cliente, um histórico curto, os últimos leads. No lugar de um `<ul>` com `divide-y` e de um `<button>` clicável seu.",
          "",
          "- Cada item: `id`, `title` (numa linha só, cortado com reticências), `description` (segunda linha, em texto secundário) e `meta` (à direita: valor, data, `Badge`; os números se alinham de uma linha para a outra).",
          "- `href` faz da linha inteira um link (pelo `renderLink` do `UIProvider`); `onSelect`, um botão. As duas ganham a seta, o hover e o foco do sistema. Com os dois, vale o `href`.",
          '- `density="compact"` para uma lista longa ou densa: linhas de uns 40px.',
          '- Dentro de um `Card padding="none"`, a lista perde a própria caixa e se alinha com o título do card.',
          '- Sem um título logo acima, dê um nome à lista com `aria-label` ("Contratos").',
          "",
          "Para comparar colunas (vencimento, valor, status), `Table`; com busca, ordenação ou páginas, `DataTable`. Para os dados de um único registro, `DescriptionList`.",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    items: {
      control: "object",
      description:
        "As linhas, de cima para baixo: `{ id, title, description?, meta?, href?, onSelect? }`.",
      table: { type: { summary: "ListItemData[]" } },
    },
    density: {
      control: "inline-radio",
      options: ["default", "compact"],
      description: "`compact` para uma lista longa ou densa: linhas de uns 40px.",
      table: { type: { summary: '"default" | "compact"' }, defaultValue: { summary: '"default"' } },
    },
    "aria-label": {
      control: "text",
      description: 'Nome da lista ("Contratos"), quando não há um título logo acima dela.',
      table: { type: { summary: "string" } },
    },
    "aria-labelledby": {
      control: false,
      description: "O `id` do título que nomeia a lista, no lugar de `aria-label`.",
      table: { type: { summary: "string" } },
    },
  },
}

export default meta
type Story = StoryObj<typeof List>

export const Contratos: Story = {
  args: {
    "aria-label": "Contratos",
    density: "default",
    items: [
      {
        id: "1",
        title: "Unidade 101",
        description: "Residencial Bosque",
        meta: formatBRL(320000),
      },
      { id: "2", title: "Unidade 204", description: "Jardins do Lago", meta: formatBRL(415500) },
    ],
  },
}

export const Clickable: Story = {
  render: () => (
    <Card title="Últimos leads" headingLevel={2} padding="none">
      <List
        items={[
          {
            id: "1",
            title: "Ana Souza",
            description: "Portal",
            href: "/leads/1",
            meta: <Badge variant="info">Novo</Badge>,
          },
          { id: "2", title: "Bruno Lima", description: "Site", onSelect: () => {} },
          { id: "3", title: "Carla Dias", description: "Plantão", onSelect: () => {} },
        ]}
      />
    </Card>
  ),
}
