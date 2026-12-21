import type { Meta, StoryObj } from "@storybook/react-vite"

import { StoryFrame, frame } from "../../.storybook/frame"
import { Card } from "../data/card"
import { CurrencyInput } from "../domain/currency-input"
import { Button } from "../primitives/button"
import { Checkbox } from "../primitives/checkbox"
import { Input } from "../primitives/input"
import { Stack } from "../primitives/stack"
import { Textarea } from "../primitives/textarea"
import { Typography } from "../primitives/typography"
import { FormLayout, FormRow } from "./form-layout"
import { Select } from "./select"

const meta: Meta<typeof FormLayout> = {
  title: "Forms/FormLayout",
  component: FormLayout,
  subcomponents: { FormRow },
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: [
          "A grade de um formulário, dentro do seu `<form>`: campos em colunas com espaço fixo, campos largos numa linha só deles, os botões no fim, à direita.",
          "",
          "- **Colunas pela largura do formulário**, não da tela: 2 a partir de 512px, 3 a partir de 768px. Num `Dialog`, fica em uma coluna mesmo num monitor largo.",
          "- `Textarea` e `FileUpload` ocupam a linha inteira sozinhos; `FormRow` faz o mesmo com qualquer coisa.",
          "- `actions`: os botões do formulário, a secundária antes da principal. Num `Dialog`/`Sheet`, deixe `actions` de fora: passe ao modal um `primaryAction` com `form` (o `id` do seu `<form>`) e um `secondaryAction`.",
          "- `stickyActions`: num formulário longo de página, os botões ficam no rodapé da tela enquanto os campos rolam, a partir de 640px.",
        ].join("\n"),
      },
    },
  },
}

export default meta
type Story = StoryObj<typeof FormLayout>

function LeadFields() {
  return (
    <>
      <Input label="Nome" required />
      <Input label="E-mail" type="email" />
      <Select
        label="Origem"
        options={[
          { value: "portal", label: "Portal" },
          { value: "site", label: "Site" },
          { value: "plantao", label: "Plantão" },
        ]}
      />
      <CurrencyInput label="Renda mensal" />
      <Textarea label="Observações" />
      <FormRow>
        <Checkbox label="Aceita contato por WhatsApp" />
      </FormRow>
    </>
  )
}

export const Default: Story = {
  render: () => (
    <form noValidate onSubmit={(event) => event.preventDefault()}>
      <FormLayout
        actions={
          <>
            <Button variant="outline" type="reset">
              Limpar
            </Button>
            <Button type="submit">Salvar lead</Button>
          </>
        }
      >
        <LeadFields />
      </FormLayout>
    </form>
  ),
  decorators: [frame({ maxWidth: 768 })],
}

export const FollowsItsOwnWidth: Story = {
  render: () => (
    <Stack gap="xl">
      <StoryFrame width={800} maxWidth="100%">
        <Stack as="section" aria-label="Largo" gap="sm">
          <Typography variant="caption">800px: duas colunas</Typography>
          <FormLayout aria-label="Formulário largo">
            <Input label="Nome" />
            <Input label="E-mail" />
            <Textarea label="Observações" />
          </FormLayout>
        </Stack>
      </StoryFrame>
      <StoryFrame width={400} maxWidth="100%">
        <Stack as="section" aria-label="Estreito" gap="sm">
          <Typography variant="caption">400px (um Dialog): uma coluna</Typography>
          <FormLayout aria-label="Formulário estreito">
            <Input label="Cidade" />
            <Input label="UF" />
          </FormLayout>
        </Stack>
      </StoryFrame>
    </Stack>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "O mesmo `columns={2}` em dois containers: as colunas seguem a largura do formulário, não da tela.",
      },
    },
  },
}

export const ThreeColumns: Story = {
  render: () => (
    <FormLayout columns={3}>
      <Input label="CEP" />
      <Input label="Rua" />
      <Input label="Número" />
      <Input label="Bairro" />
      <Input label="Cidade" />
      <Input label="UF" />
    </FormLayout>
  ),
}

export const StickyActions: Story = {
  render: () => (
    <Card title="Dados da licitação">
      <form noValidate onSubmit={(event) => event.preventDefault()}>
        <FormLayout
          columns={1}
          stickyActions
          actions={
            <>
              <Button variant="outline" type="reset">
                Limpar
              </Button>
              <Button type="submit">Salvar licitação</Button>
            </>
          }
        >
          <Input label="Órgão" required />
          <Input label="Número do edital" />
          <Input label="Modalidade" />
          <Input label="Objeto" />
          <CurrencyInput label="Valor estimado" />
          <Input label="Cidade" />
          <Input label="Responsável comercial" />
          <Input label="Prazo de execução" />
          <Input label="Garantia" />
          <Input label="Data de abertura" />
          <Textarea label="Observações" />
        </FormLayout>
      </form>
    </Card>
  ),
  decorators: [frame({ maxWidth: 768 })],
  parameters: {
    docs: {
      description: {
        story:
          "`stickyActions`: num formulário longo, a linha de `actions` fica no rodapé da tela enquanto os campos rolam (a partir de 640px) e para sob o último campo. Dentro de um `Card`, a barra tem a cor do card.",
      },
    },
  },
}
