import type { Meta, StoryObj } from "@storybook/react-vite"
import { DownloadIcon, PlusIcon } from "lucide-react"

import { Card } from "../data/card"
import { FormLayout } from "../forms/form-layout"
import { Button } from "../primitives/button"
import { Input } from "../primitives/input"
import { Typography } from "../primitives/typography"
import { PageLayout } from "./page-layout"

const meta: Meta<typeof PageLayout> = {
  title: "Navigation/PageLayout",
  component: PageLayout,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: [
          "A moldura de uma página dentro do `AppShell`: a trilha ou o link de volta, o título como o `h1` da página, com descrição e ações, e embaixo o conteúdo, um bloco sob o outro, a 24px. No lugar de um `header` com `flex justify-between` e de um `space-y-6` em volta da página.",
          "",
          "- `title` é o único `h1` da página; `description` é uma linha sob ele, dizendo para que a página serve.",
          "- `actions` ficam à direita do título, num `ButtonGroup` da própria lib: passe os `Button` soltos, num fragmento. Numa tela estreita, descem para baixo do título.",
          "- `breadcrumb` (onde a página está) **ou** `back` (um link para a lista de onde se veio), não os dois: a trilha já leva de volta. Os links passam pelo `renderLink` do `UIProvider`.",
          "- `avatar` põe o rosto do registro à esquerda do título: um cliente, um corretor.",
          '- `width="narrow"` (até 768px) para formulário e configurações; `full` (o padrão) para tabelas, painéis e calendários.',
          "",
          "Os filhos já ficam um sob o outro, a 24px: não precisa de um `Stack` em volta. Dentro de cada bloco, `Stack`, `Grid` ou `FormLayout`. O menu e o respiro da tela vêm do `AppShell`.",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    title: {
      control: "text",
      description: "O nome da página: o seu único `h1`.",
      table: { type: { summary: "ReactNode" } },
    },
    description: {
      control: "text",
      description: "Uma linha sob o título: para que a página serve.",
      table: { type: { summary: "ReactNode" } },
    },
    actions: {
      control: false,
      description:
        'As ações da página ("Novo lead"), à direita do título, num `ButtonGroup`; embaixo dele numa tela estreita.',
      table: { type: { summary: "ReactNode" } },
    },
    breadcrumb: {
      control: "object",
      description:
        'A trilha acima do título ("Leads › Ana Souza"), do início até a página atual. Use esta **ou** `back`.',
      table: { type: { summary: "BreadcrumbItemData[]" } },
    },
    back: {
      control: "object",
      description:
        "Um link de volta acima do título, com uma seta, para uma página aberta a partir de uma lista (um lead, uma proposta). Use este **ou** `breadcrumb`. Um `href` com protocolo inseguro (`javascript:`) não vira link.",
      table: { type: { summary: "{ href: string; label: string }" } },
    },
    avatar: {
      control: "object",
      description:
        "O rosto do registro, à esquerda do título: `alt` com o nome, `fallback` com as iniciais e `src` com a foto, opcional.",
      table: { type: { summary: "{ src?: string; alt: string; fallback: string }" } },
    },
    width: {
      control: "inline-radio",
      options: ["full", "narrow"],
      description:
        "`narrow` limita a página a 768px, para formulário e configurações, que ficam ruins de ler esticados num monitor largo; `full` ocupa a largura toda (tabelas, painéis, calendários).",
      table: { type: { summary: '"full" | "narrow"' }, defaultValue: { summary: '"full"' } },
    },
    children: {
      control: false,
      description: "O conteúdo: os blocos, um sob o outro, a 24px.",
      table: { type: { summary: "ReactNode" } },
    },
  },
}

export default meta
type Story = StoryObj<typeof PageLayout>

export const ListPage: Story = {
  args: {
    title: "Leads",
    description: "Contatos dos portais, do site e do plantão.",
    width: "full",
    actions: (
      <>
        <Button variant="outline" icon={<DownloadIcon />}>
          Exportar
        </Button>
        <Button icon={<PlusIcon />}>Novo lead</Button>
      </>
    ),
  },
  render: (args) => (
    <PageLayout {...args}>
      <Card title="Filtros">
        <Typography tone="muted">Aqui entram os filtros.</Typography>
      </Card>
      <Card title="Tabela">
        <Typography tone="muted">Aqui entra a DataTable.</Typography>
      </Card>
    </PageLayout>
  ),
}

export const DetailWithBack: Story = {
  render: () => (
    <PageLayout
      title="Ana Souza"
      description="Lead do portal desde 12/03/2026."
      back={{ href: "#leads", label: "Leads" }}
      actions={<Button>Agendar visita</Button>}
    >
      <Card title="Contato">
        <Typography>ana@exemplo.com · (11) 99999-0000</Typography>
      </Card>
    </PageLayout>
  ),
}

export const NarrowForm: Story = {
  render: () => (
    <PageLayout
      title="Novo lead"
      width="narrow"
      breadcrumb={[{ label: "Leads", href: "#leads" }, { label: "Novo lead" }]}
    >
      <form noValidate onSubmit={(event) => event.preventDefault()}>
        <FormLayout actions={<Button type="submit">Salvar lead</Button>}>
          <Input label="Nome" />
          <Input label="E-mail" />
        </FormLayout>
      </form>
    </PageLayout>
  ),
}

export const WithAvatar: Story = {
  render: () => (
    <PageLayout
      title="Ana Souza"
      description="Cliente desde 12/03/2024"
      avatar={{ alt: "Ana Souza", fallback: "AS" }}
      breadcrumb={[{ label: "Clientes", href: "/clientes" }, { label: "Ana Souza" }]}
      actions={<Button variant="outline">Editar</Button>}
    >
      <Card title="Dados pessoais" headingLevel={2}>
        <Typography>CPF 123.456.789-09</Typography>
      </Card>
    </PageLayout>
  ),
  parameters: {
    docs: {
      description: {
        story: "`avatar` põe o rosto do registro à esquerda do título: um cliente, um corretor.",
      },
    },
  },
}
