import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"

import { TimePicker } from "./time-picker"

const meta = {
  title: "Forms/TimePicker",
  component: TimePicker,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: [
          'Picker de horário **24h** com dois inputs (horas / minutos). Não usa `<input type="time">` para garantir formato 24h consistente em qualquer locale do navegador.',
          "",
          "**Comportamento:**",
          "- Digitar 2 dígitos em horas avança o foco automaticamente para minutos.",
          "- `ArrowUp` / `ArrowDown` incrementa/decrementa o campo focado (clamp em 0–23 / 0–59).",
          "- `:` em horas pula para minutos **apenas quando horas já tem 2 dígitos** — caso contrário é ignorado (evita o pad silencioso de `1` → `01` ao digitar `1:11`).",
          "- Valores fora do range são clampados ao perder o foco.",
          "",
          "**Props principais:**",
          "- `value` — string `HH:MM` (24h) ou `''` para vazio.",
          "- `onValueChange(value)` (antes `onChange`, que segue funcionando) — emite `HH:MM` quando ambos os campos têm 2 dígitos válidos; emite `''` quando incompleto.",
          "- `label`, `description`, `error`, `labelPosition`, `required` — wiring de `FieldShell`.",
          "- `disabled` — desabilita ambos os inputs.",
          "- `id` — encaminhado ao input de horas (FieldShell associa internamente com a `label`).",
          "- `aria-label` — label do `<fieldset>` (default `'Horário'`).",
          "- `labels` — textos trocáveis (horas/minutos); padrão em pt-BR (`defaultTimePickerLabels`).",
          "- Não há `className` / `style`.",
          "",
          "**Exemplo de uso:**",
          "",
          "```tsx",
          'import { TimePicker } from "@amfernandesinc/ui"',
          'import { useState } from "react"',
          "",
          'const [value, setValue] = useState("09:30")',
          "",
          '<TimePicker label="Horário de início" value={value} onValueChange={setValue} />',
          "```",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    value: {
      control: "text",
      description: "Horário em formato `HH:MM` (24h). Vazio para nenhum valor.",
      table: { type: { summary: "string" } },
    },
    disabled: {
      control: "boolean",
      description: "Desabilita os dois inputs.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } },
    },
    id: {
      control: "text",
      description: "Encaminhado ao input de horas (FieldShell associa com a `label` internamente).",
      table: { type: { summary: "string" } },
    },
    "aria-label": {
      control: "text",
      description: "Label do `<fieldset>` (acessibilidade).",
      table: { type: { summary: "string" }, defaultValue: { summary: "'Horário'" } },
    },
    onValueChange: { control: false, table: { category: "Eventos" } },
    onChange: { control: false, table: { category: "Eventos", disable: true } },
  },
} satisfies Meta<typeof TimePicker>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {
  args: {
    value: "09:30",
    disabled: false,
    id: "playground-time",
    "aria-label": "Horário",
  },
  render: (args) => {
    const [value, setValue] = useState(args.value ?? "")
    return (
      <div className="flex flex-col gap-2">
        <TimePicker
          id={args.id}
          label="Horário"
          value={value}
          onValueChange={setValue}
          disabled={args.disabled}
          aria-label={args["aria-label"]}
        />
        <span className="text-xs text-muted-foreground">Valor: {value || "(vazio)"}</span>
      </div>
    )
  },
}

export const Default: Story = {
  render: () => {
    const [value, setValue] = useState("09:30")
    return (
      <div className="flex flex-col gap-2">
        <TimePicker
          id="start-time"
          label="Horário de início"
          value={value}
          onValueChange={setValue}
        />
        <span className="text-xs text-muted-foreground">Valor: {value || "(vazio)"}</span>
      </div>
    )
  },
}

export const Sizes: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "`size` dá a altura da caixa: `sm` 32 px, `md` 40 px (padrão) e `lg` 44 px, a mesma de um botão ou campo do mesmo tamanho.",
      },
    },
  },
  render: () => (
    <div className="flex flex-col gap-4">
      {(["sm", "md", "lg"] as const).map((size) => (
        <TimePicker key={size} size={size} label={`Tamanho ${size}`} value="09:30" />
      ))}
    </div>
  ),
}

export const Disabled: Story = {
  render: () => <TimePicker label="Encerramento" value="18:00" disabled />,
}

export const ReadOnly: Story = {
  name: "Read Only",
  parameters: {
    docs: {
      description: {
        story:
          "`readOnly` mostra o horário num fundo esmaecido, sem reação ao hover: os campos recebem foco e vão junto no envio do formulário, mas digitar, as setas e colar não mudam nada.",
      },
    },
  },
  render: () => <TimePicker label="Encerramento" value="18:00" readOnly />,
}

export const Empty: Story = {
  render: () => {
    const [value, setValue] = useState("")
    return (
      <div className="flex flex-col gap-2">
        <TimePicker id="empty-time" label="Horário" value={value} onValueChange={setValue} />
        <span className="text-xs text-muted-foreground">Valor: {value || "(vazio)"}</span>
      </div>
    )
  },
}
