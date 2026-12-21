import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { expect, fn, userEvent, within } from "storybook/test"

import { Button } from "./button"
import { CheckboxGroup } from "./checkbox-group"
import { Stack } from "./stack"
import { Typography } from "./typography"

const meta: Meta<typeof CheckboxGroup> = {
  title: "Primitives/CheckboxGroup",
  component: CheckboxGroup,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: [
          'Várias escolhas numa lista curta ("Interesses: Apartamento, Casa, Terreno"): o par do `RadioGroup` para marcar mais de uma, com o mesmo `label`, `description`, `error` e `orientation`. Um sim ou não sozinho ("Aceito os termos") continua `Checkbox`; mais de uns seis itens, `Combobox multiple`.',
          "",
          "- `options`: cada uma com `value`, `label` e, opcionais, `description` e `disabled`.",
          "- `value` / `defaultValue` / `onValueChange`: `string[]`, na ordem das opções.",
          "- `selectAll`: o texto de uma caixa acima das opções que marca ou limpa todas, com o estado misto enquanto só parte está marcada. As opções ficam recuadas sob ela, e ela não vai no envio.",
          '- `required`: pelo menos uma. O grupo é anunciado como obrigatório, e o formulário nativo para com "Marque pelo menos uma opção." embaixo dele.',
          "- `name`: cada opção marcada vai no envio, como `name=value`.",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    label: { control: "text" },
    description: { control: "text" },
    error: { control: "text" },
    selectAll: { control: "text" },
    orientation: { control: "select", options: ["vertical", "horizontal"] },
    disabled: { control: "boolean" },
    required: { control: "boolean" },
  },
}
export default meta
type Story = StoryObj<typeof CheckboxGroup>

const TIPOS = [
  { value: "apto", label: "Apartamento" },
  { value: "casa", label: "Casa" },
  { value: "terreno", label: "Terreno" },
  { value: "sala", label: "Sala comercial" },
]

const PERMISSOES = [
  { value: "ver", label: "Ver propostas", description: "Todo usuário vê.", disabled: true },
  { value: "criar", label: "Criar propostas" },
  { value: "aprovar", label: "Aprovar propostas", description: "Libera desconto acima de 5%." },
  { value: "excluir", label: "Excluir propostas" },
]

export const Default: Story = {
  args: { label: "Interesses", options: TIPOS, onValueChange: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole("group", { name: "Interesses" })).toBeInTheDocument()
    await userEvent.click(canvas.getByRole("checkbox", { name: "Terreno" }))
    await userEvent.click(canvas.getByRole("checkbox", { name: "Apartamento" }))
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["apto", "terreno"])
  },
}

export const WithDescriptions: Story = {
  args: {
    label: "Permissões",
    description: "O que este perfil pode fazer nas propostas.",
    options: PERMISSOES,
    defaultValue: ["ver", "criar"],
  },
  parameters: {
    docs: {
      description: {
        story:
          "Cada opção pode ter uma `description`, lida junto com a caixa. Uma opção `disabled` fica como está, marcada ou não.",
      },
    },
  },
}

export const SelectAll: Story = {
  args: {
    label: "Permissões",
    selectAll: "Todas as permissões",
    options: PERMISSOES,
    defaultValue: ["ver", "criar"],
  },
  parameters: {
    docs: {
      description: {
        story:
          "`selectAll` põe uma caixa acima das opções: marca todas as que podem mudar, ou limpa todas. Com só parte marcada, ela fica no estado misto (um traço). A opção desabilitada não muda.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const todas = canvas.getByRole("checkbox", { name: "Todas as permissões" })
    await expect(todas).toHaveAttribute("aria-checked", "mixed")
    await userEvent.click(todas)
    await expect(todas).toHaveAttribute("aria-checked", "true")
    await expect(canvas.getByRole("checkbox", { name: "Excluir propostas" })).toHaveAttribute(
      "aria-checked",
      "true",
    )
    await userEvent.click(todas)
    await expect(todas).toHaveAttribute("aria-checked", "false")
    await expect(canvas.getByRole("checkbox", { name: "Ver propostas" })).toHaveAttribute(
      "aria-checked",
      "true",
    )
  },
}

export const Horizontal: Story = {
  args: {
    label: "Quartos",
    orientation: "horizontal",
    options: [
      { value: "1", label: "1" },
      { value: "2", label: "2" },
      { value: "3", label: "3" },
      { value: "4", label: "4 ou mais" },
    ],
  },
}

export const WithError: Story = {
  args: {
    label: "Interesses",
    error: "Escolha pelo menos um tipo de imóvel.",
    required: true,
    options: TIPOS,
  },
}

export const Disabled: Story = {
  args: { label: "Interesses", disabled: true, defaultValue: ["casa"], options: TIPOS },
}

export const ReadOnly: Story = {
  args: {
    label: "Interesses",
    readOnly: true,
    defaultValue: ["casa"],
    options: TIPOS,
  },
  parameters: {
    docs: {
      description: {
        story:
          "Só leitura: as opções mostram o estado, recebem foco e vão no formulário, mas nenhum clique muda o valor.",
      },
    },
  },
}

export const InForm: Story = {
  render: () => {
    const [sent, setSent] = useState<string | null>(null)
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault()
          setSent(new FormData(event.currentTarget).getAll("tipo").map(String).join(", "))
        }}
      >
        <Stack align="start">
          <CheckboxGroup label="Interesses" name="tipo" required options={TIPOS} />
          <Button type="submit">Enviar</Button>
          {sent ? (
            <output>
              <Typography as="span">Enviado: {sent}</Typography>
            </output>
          ) : null}
        </Stack>
      </form>
    )
  },
  parameters: {
    docs: {
      description: {
        story:
          'Com `name`, cada opção marcada vai no envio (`tipo=casa&tipo=terreno`). Com `required`, o formulário não é enviado sem nenhuma: "Marque pelo menos uma opção." aparece embaixo do grupo, e o foco vai para a primeira caixa.',
      },
    },
  },
}

export const Controlled: Story = {
  render: () => {
    const [value, setValue] = useState<string[]>(["casa"])
    return (
      <Stack>
        <CheckboxGroup
          label="Interesses"
          selectAll="Todos os tipos"
          options={TIPOS}
          value={value}
          onValueChange={setValue}
        />
        <Typography tone="muted">
          Selecionados: {value.length > 0 ? value.join(", ") : "nenhum"}
        </Typography>
      </Stack>
    )
  },
}
