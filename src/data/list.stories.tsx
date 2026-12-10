import type { Meta, StoryObj } from "@storybook/react-vite"

import { formatBRL } from "@/lib/currency"
import { Badge } from "../primitives/badge"
import { Card } from "./card"
import { List } from "./list"

const meta: Meta<typeof List> = {
  title: "Data/List",
  component: List,
  parameters: {
    docs: {
      description: {
        component: [
          "Registros um sob o outro, com uma linha entre eles: os contratos de um cliente, um histórico curto. No lugar de um `<ul>` com `divide-y` e de um `<button>` clicável seu.",
          "",
          "- Cada item: `title`, `description` (segunda linha), `meta` (à direita: valor, data, `Badge`).",
          "- `href` faz da linha um link (pelo roteador do `UIProvider`); `onSelect`, um botão. As duas ganham a seta, o hover e o foco do sistema.",
          '- Dentro de um `Card padding="none"`, a lista perde a própria caixa e se alinha com o título do card.',
        ].join("\n"),
      },
    },
  },
}

export default meta
type Story = StoryObj<typeof List>

export const Contratos: Story = {
  render: () => (
    <List
      aria-label="Contratos"
      items={[
        {
          id: "1",
          title: "Unidade 101",
          description: "Residencial Bosque",
          meta: formatBRL(320000),
        },
        { id: "2", title: "Unidade 204", description: "Jardins do Lago", meta: formatBRL(415500) },
      ]}
    />
  ),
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
