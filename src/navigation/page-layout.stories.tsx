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
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: [
          "A moldura de uma página dentro do `AppShell`: trilha ou link de volta, o título como o `h1` da página com descrição e ações, e o conteúdo, um bloco embaixo do outro, a 24px.",
          "",
          "- `actions` à direita do título; embaixo dele numa tela estreita.",
          '- `width="narrow"` (até 768px) para formulário e configurações; `full` para tabelas e painéis.',
          "- `breadcrumb` **ou** `back`, não os dois.",
        ].join("\n"),
      },
    },
  },
}

export default meta
type Story = StoryObj<typeof PageLayout>

export const ListPage: Story = {
  render: () => (
    <PageLayout
      title="Leads"
      description="Contatos dos portais, do site e do plantão."
      actions={
        <>
          <Button variant="outline" icon={<DownloadIcon />}>
            Exportar
          </Button>
          <Button icon={<PlusIcon />}>Novo lead</Button>
        </>
      }
    >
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
