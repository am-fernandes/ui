import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, userEvent, within } from "@storybook/test"
import { EyeIcon, EyeOffIcon, MailIcon, SearchIcon } from "lucide-react"
import { useState } from "react"

import { StoryFrame, frame } from "../../.storybook/frame"
import { FormLayout } from "../forms/form-layout"
import { Button } from "./button"
import { IconButton } from "./icon-button"
import { Inline } from "./inline"
import { Input } from "./input"
import { Stack } from "./stack"

const meta: Meta<typeof Input> = {
  title: "Primitives/Input",
  component: Input,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: [
          "Input de texto com label/description/error embutidos via FieldShell.",
          "",
          "**Posições do label:** `up` (default), `left`, `hidden` (sr-only para a11y sem visual).",
          "**Slots:** `leadingIcon` (esquerda) e `trailingIcon` (direita).",
          "**Tamanhos:** `size` — `sm` (32px), `md` (40px, padrão) ou `lg` (44px). É a altura da caixa com a borda, igual à de um `Button` do mesmo tamanho.",
          '**Largura:** o campo ocupa a largura do lugar onde está: a coluna do `FormLayout`, o filtro da `FilterBar` (224px), o `PageLayout width="narrow"`. Não há `className`, `wrapperClassName` nem `fieldClassName`.',
          "**Somente leitura:** `readOnly` mostra um valor que não se edita (calculado, travado, já enviado). O campo ganha fundo `muted` e perde o anel de hover, mas continua focável, copiável e vai no envio do formulário. Não use `disabled` para isso: o valor sai do `FormData` e fica apagado.",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    label: { control: "text" },
    labelPosition: { control: "select", options: ["up", "left", "hidden"] },
    description: { control: "text" },
    error: { control: "text" },
    required: { control: "boolean" },
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg"],
      description: "Altura da caixa, borda incluída: 32, 40 ou 44px.",
      table: { type: { summary: "'sm' | 'md' | 'lg'" }, defaultValue: { summary: "'md'" } },
    },
    type: {
      control: "select",
      options: ["text", "email", "password", "number", "tel", "url", "search", "date"],
    },
    placeholder: { control: "text" },
    disabled: { control: "boolean" },
    readOnly: { control: "boolean" },
  },
}
export default meta
type Story = StoryObj<typeof Input>

export const Default: Story = {
  args: { label: "Nome completo", placeholder: "Digite seu nome", onChange: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByLabelText("Nome completo") as HTMLInputElement
    await expect(input).toHaveValue("")
    await userEvent.type(input, "Matheus")
    await expect(input).toHaveValue("Matheus")
    await expect(args.onChange).toHaveBeenCalled()
  },
}

export const WithDescription: Story = {
  args: {
    label: "E-mail",
    description: "Não compartilharemos com terceiros.",
    placeholder: "voce@exemplo.com",
    type: "email",
  },
}

export const WithError: Story = {
  args: { label: "E-mail", defaultValue: "abc", error: "Formato inválido", type: "email" },
}

export const Required: Story = {
  args: { label: "Nome", required: true, placeholder: "Obrigatório" },
}

export const LabelLeft: Story = {
  args: { label: "Nome", labelPosition: "left", placeholder: "Layout inline" },
}

export const LabelLeftWithMessages: Story = {
  decorators: [frame({ width: 448 })],
  render: () => (
    <FormLayout columns={1}>
      <Input
        label="Nome"
        labelPosition="left"
        size="sm"
        description="Como no documento."
        placeholder="sm"
      />
      <Input
        label="E-mail"
        labelPosition="left"
        description="Usado para o login."
        error="Formato inválido"
        defaultValue="ana@"
      />
      <Input label="Telefone" labelPosition="left" size="lg" error="Obrigatório" />
    </FormLayout>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Com `labelPosition="left"` o rótulo fica na altura da caixa, não no meio do bloco com descrição e erro. Dentro de um `FormLayout`, os rótulos à esquerda se alinham numa coluna de 160px, sem largura definida no app.',
      },
    },
  },
}

export const LabelHidden: Story = {
  args: { label: "Buscar", labelPosition: "hidden", placeholder: "Buscar..." },
  parameters: {
    docs: {
      description: { story: "Label sr-only para leitores de tela mas escondido visualmente." },
    },
  },
}

export const WithLeadingIcon: Story = {
  args: {
    label: "Buscar",
    placeholder: "Digite para buscar",
    leadingIcon: <SearchIcon />,
  },
}

export const WithTrailingIcon: Story = {
  args: {
    label: "E-mail",
    placeholder: "voce@exemplo.com",
    type: "email",
    trailingIcon: <MailIcon />,
  },
}

export const PasswordToggle: Story = {
  render: () => {
    const [show, setShow] = useState(false)
    return (
      <Input
        label="Senha"
        type={show ? "text" : "password"}
        placeholder="Digite a senha"
        trailingIcon={
          // 32 by 32px (`sm`), above the minimum target (WCAG 2.2, SC 2.5.8), around a 16px icon.
          <IconButton
            size="sm"
            icon={show ? <EyeOffIcon /> : <EyeIcon />}
            label={show ? "Ocultar senha" : "Mostrar senha"}
            onClick={() => setShow(!show)}
          />
        }
      />
    )
  },
  parameters: {
    docs: {
      description: {
        story:
          'Mostrar/ocultar a senha: um `IconButton size="sm"` no `trailingIcon`. São 32 por 32px em volta do ícone de 16px, acima do alvo mínimo de toque (WCAG 2.2, SC 2.5.8).',
      },
    },
  },
}

export const Disabled: Story = {
  args: { label: "Nome", disabled: true, value: "Não editável" },
}

export const ReadOnly: Story = {
  args: { label: "ID", readOnly: true, value: "user-123456" },
  parameters: {
    docs: {
      description: {
        story:
          "Fundo `muted` e sem anel de hover: o valor se lê, se copia e vai no envio, mas não se edita. Compare com o editável e o desabilitado em `ReadOnlyComparison`.",
      },
    },
  },
}

export const ReadOnlyComparison: Story = {
  decorators: [frame({ width: 320 })],
  render: () => (
    <Stack>
      <Input label="Editável" defaultValue="R$ 1.250.000,00" />
      <Input label="Somente leitura" readOnly defaultValue="R$ 1.250.000,00" />
      <Input label="Desabilitado" disabled defaultValue="R$ 1.250.000,00" />
    </Stack>
  ),
}

export const Sizes: Story = {
  decorators: [frame({ width: 320 })],
  render: () => (
    <Stack>
      <Input label="sm · 32px" size="sm" placeholder="Filtro de tabela" />
      <Input label="md · 40px" size="md" placeholder="Formulário" />
      <Input label="lg · 44px" size="lg" placeholder="Alvo de toque" />
      <Inline alignY="end">
        <StoryFrame width={224}>
          <Input label="Busca" size="sm" leadingIcon={<SearchIcon />} />
        </StoryFrame>
        <Button size="sm">Buscar</Button>
      </Inline>
    </Stack>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`size` define a altura da caixa com a borda. Um `Input` e um `Button` do mesmo tamanho ficam alinhados na mesma linha.",
      },
    },
  },
}

export const Types: Story = {
  decorators: [frame({ width: 320 })],
  render: () => (
    <Stack>
      <Input label="Texto" type="text" placeholder="text" />
      <Input label="E-mail" type="email" placeholder="email" />
      <Input label="Senha" type="password" placeholder="••••••••" />
      <Input label="Busca" type="search" placeholder="search" />
      <Input label="Telefone" type="tel" placeholder="(11) 99999-9999" />
      <Input label="URL" type="url" placeholder="https://" />
    </Stack>
  ),
}

export const Controlled: Story = {
  render: () => {
    const [value, setValue] = useState("")
    return (
      <Input
        label="Valor digitado"
        description={`Atual: "${value}" (${value.length} chars)`}
        value={value}
        onChange={(e) => setValue(e.target.value.toUpperCase())}
        placeholder="digite — convertemos para UPPER"
      />
    )
  },
}

export const FormExample: Story = {
  decorators: [frame({ width: 320 })],
  render: () => (
    <form>
      <FormLayout columns={1}>
        <Input label="Nome completo" required placeholder="João da Silva" />
        <Input label="E-mail" type="email" required placeholder="joao@exemplo.com" />
        <Input label="Telefone" type="tel" description="Com DDD" placeholder="(11) 99999-9999" />
      </FormLayout>
    </form>
  ),
}
