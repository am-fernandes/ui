import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { Controller, useForm } from "react-hook-form"

import { frame } from "../../.storybook/frame"
import { Button } from "../primitives/button"
import { ButtonGroup } from "../primitives/button-group"
import { Stack } from "../primitives/stack"
import { Typography } from "../primitives/typography"
import { DateRangePicker, type DateRangeValue } from "./date-range-picker"

const meta = {
  title: "Forms/DateRangePicker",
  component: DateRangePicker,
  tags: ["autodocs"],
  decorators: [frame({ width: 360 })],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: [
          "Seletor de **intervalo de datas** com popover de `Calendar` mostrando dois meses lado a lado por default.",
          "Valor é um objeto `{ from, to }` com strings ISO (`YYYY-MM-DD`). Exibição em pt-BR (`DD/MM/AAAA — DD/MM/AAAA`).",
          "Os cliques no calendário marcam o período, mas ele só vale ao clicar em **Confirmar**, que fecha o popover; **Limpar** esvazia o período. Fechar sem confirmar descarta a escolha.",
          "",
          "**Props principais:**",
          "- `value: { from: string; to: string }` — extremos em ISO ou vazios.",
          "- `onValueChange(value)` — recebe `{ from, to }` ao confirmar ou limpar, não a cada clique.",
          "- `numberOfMonths` — quantos meses renderizar (default `2`).",
          "- `label`, `description`, `error`, `required`, `labelPosition`, `disabled` — wiring de `FieldShell`.",
          "- `placeholder` — texto exibido quando `from` e `to` estão vazios.",
          "- `labels` — textos trocáveis (ex.: limpar); padrão em pt-BR (`defaultDateRangePickerLabels`).",
          "- Não há `className` / `style`.",
          "",
          "**Exemplo de uso:**",
          "",
          "```tsx",
          'import { DateRangePicker, type DateRangeValue } from "@amfernandesinc/ui"',
          'import { useState } from "react"',
          "",
          'const [range, setRange] = useState<DateRangeValue>({ from: "", to: "" })',
          "",
          '<DateRangePicker label="Período" value={range} onValueChange={setRange} />',
          "```",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    value: {
      control: "object",
      description: "Objeto `{ from, to }` com strings ISO (`YYYY-MM-DD`).",
      table: { type: { summary: "{ from: string; to: string }" } },
    },
    placeholder: {
      control: "text",
      description: "Texto exibido quando nenhum extremo está preenchido.",
      table: {
        type: { summary: "string" },
        defaultValue: { summary: "'Selecione um período'" },
      },
    },
    numberOfMonths: {
      control: { type: "number", min: 1, max: 3 },
      description: "Quantos meses lado a lado.",
      table: { type: { summary: "number" }, defaultValue: { summary: "2" } },
    },
    label: { control: "text" },
    description: { control: "text" },
    error: { control: "text" },
    required: { control: "boolean" },
    labelPosition: {
      control: "select",
      options: ["up", "left", "hidden"],
      table: { defaultValue: { summary: "'up'" } },
    },
    disabled: {
      control: "boolean",
      description: "Desabilita o trigger.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } },
    },
    readOnly: {
      control: "boolean",
      description: "Mostra o período sem abrir o calendário; o valor segue no formulário.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } },
    },
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg"],
      description: "Altura do gatilho.",
      table: { type: { summary: "'sm' | 'md' | 'lg'" }, defaultValue: { summary: "'md'" } },
    },
    defaultValue: {
      control: "object",
      description: "Período inicial do modo não controlado.",
      table: { type: { summary: "DateRangeValue" } },
    },
    min: { control: "text", description: "Menor data permitida (`YYYY-MM-DD`)." },
    max: { control: "text", description: "Maior data permitida (`YYYY-MM-DD`)." },
    disabledDays: {
      control: "text",
      description: "Preset, data ou lista de dias desabilitados.",
      table: { type: { summary: "DisabledDays" } },
    },
    name: {
      control: "text",
      description: "Nome dos campos no `FormData` (`name-from` e `name-to`).",
    },
    form: { control: "text", description: "Id de um `<form>` externo." },
    onValueChange: { control: false, table: { category: "Eventos" } },
  },
} satisfies Meta<typeof DateRangePicker>

export default meta
type Story = StoryObj<typeof DateRangePicker>

export const Playground: Story = {
  args: {
    value: { from: "", to: "" },
    label: "Período",
    placeholder: "Selecione um período",
    numberOfMonths: 2,
    disabled: false,
  },
  render: (args) => {
    const [range, setRange] = useState<DateRangeValue>(args.value ?? { from: "", to: "" })
    return (
      <Stack gap="sm">
        <DateRangePicker {...args} value={range} onValueChange={setRange} />
        <Typography variant="caption" mono>
          ISO: {range.from || "(vazio)"} → {range.to || "(vazio)"}
        </Typography>
      </Stack>
    )
  },
}

export const Default: Story = {
  args: { value: { from: "", to: "" } },
  render: () => {
    const [range, setRange] = useState<DateRangeValue>({ from: "", to: "" })
    return <DateRangePicker label="Período" value={range} onValueChange={setRange} />
  },
}

export const WithError: Story = {
  args: {
    value: { from: "", to: "" },
    error: "Selecione um período antes de continuar.",
    required: true,
  },
  render: () => {
    const [range, setRange] = useState<DateRangeValue>({ from: "", to: "" })
    return (
      <DateRangePicker
        label="Período de validade"
        required
        error="Selecione um período antes de continuar."
        value={range}
        onValueChange={setRange}
      />
    )
  },
}

export const Disabled: Story = {
  args: { value: { from: "2025-01-01", to: "2025-01-15" }, disabled: true },
  render: () => (
    <DateRangePicker
      label="Período"
      value={{ from: "2025-01-01", to: "2025-01-15" }}
      onValueChange={() => {}}
      disabled
    />
  ),
}

export const ReadOnly: Story = {
  name: "Read Only",
  args: { value: { from: "", to: "" } },
  parameters: {
    docs: {
      description: {
        story:
          "`readOnly` mostra o período num fundo esmaecido, sem reação ao hover: o gatilho recebe foco e é lido, mas o calendário não abre, e o período vai junto no envio do formulário (com `name`).",
      },
    },
  },
  render: () => (
    <DateRangePicker label="Período" value={{ from: "2025-01-01", to: "2025-01-15" }} readOnly />
  ),
}

export const Sizes: Story = {
  args: { value: { from: "", to: "" } },
  parameters: {
    docs: {
      description: {
        story: "`size` dá a altura do gatilho: `sm` 32 px, `md` 40 px (padrão) e `lg` 44 px.",
      },
    },
  },
  render: () => (
    <Stack>
      {(["sm", "md", "lg"] as const).map((size) => (
        <DateRangePicker
          key={size}
          size={size}
          label={`Tamanho ${size}`}
          defaultValue={{ from: "2025-01-01", to: "2025-01-15" }}
        />
      ))}
    </Stack>
  ),
}

export const OneMonth: Story = {
  args: { value: { from: "", to: "" }, numberOfMonths: 1 },
  parameters: {
    docs: {
      description: { story: "Layout compacto com um único mês no popover (`numberOfMonths={1}`)." },
    },
  },
  render: () => {
    const [range, setRange] = useState<DateRangeValue>({ from: "", to: "" })
    return (
      <DateRangePicker
        label="Período (1 mês)"
        numberOfMonths={1}
        value={range}
        onValueChange={setRange}
      />
    )
  },
}

export const MinMax: Story = {
  name: "Min Max",
  args: { value: { from: "", to: "" } },
  parameters: {
    docs: {
      description: {
        story:
          '`min` e `max` (ISO) desligam os dias fora do intervalo e param a navegação nos limites; `disabledDays` aceita os mesmos presets do `Calendar` (aqui, `"future"` para um período que já aconteceu).',
      },
    },
  },
  render: () => {
    const [range, setRange] = useState<DateRangeValue>({ from: "2025-03-03", to: "2025-03-07" })
    return (
      <DateRangePicker
        label="Período de apuração"
        description="A partir de 01/01/2025, sem datas futuras."
        min="2025-01-01"
        disabledDays="future"
        value={range}
        onValueChange={setRange}
      />
    )
  },
}

export const Controlled: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Demonstração do controle externo: presets de range emitidos via botões reescrevendo o estado.",
      },
    },
  },
  render: () => {
    const [range, setRange] = useState<DateRangeValue>({ from: "", to: "" })
    return (
      <Stack gap="sm">
        <DateRangePicker
          label="Período"
          description={`ISO: ${range.from || "(vazio)"} → ${range.to || "(vazio)"}`}
          value={range}
          onValueChange={setRange}
        />
        <ButtonGroup>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setRange({ from: "2025-01-01", to: "2025-01-31" })}
          >
            Janeiro/2025
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setRange({ from: "2025-06-01", to: "2025-06-30" })}
          >
            Junho/2025
          </Button>
          <Button size="sm" variant="outline" onClick={() => setRange({ from: "", to: "" })}>
            Limpar
          </Button>
        </ButtonGroup>
      </Stack>
    )
  },
}

export const WithRHF: Story = {
  name: "react-hook-form integration",
  parameters: {
    docs: {
      description: {
        story:
          "Integração com `react-hook-form` via `<Controller>`. O valor é objeto `{ from, to }` — passe direto para `field.value`/`field.onChange`.",
      },
    },
  },
  render: () => {
    type FormValues = { period: DateRangeValue }
    const { control, handleSubmit } = useForm<FormValues>({
      defaultValues: { period: { from: "", to: "" } },
    })
    const [submitted, setSubmitted] = useState<FormValues | null>(null)
    return (
      <form onSubmit={handleSubmit((data) => setSubmitted(data))}>
        <Stack>
          <Controller
            name="period"
            control={control}
            rules={{
              validate: (v) => {
                if (!v.from || !v.to) return "Selecione início e fim do período"
                return true
              },
            }}
            render={({ field, fieldState }) => (
              <DateRangePicker
                label="Período de vigência"
                required
                value={field.value}
                onValueChange={field.onChange}
                error={fieldState.error?.message}
              />
            )}
          />
          <ButtonGroup>
            <Button type="submit">Enviar</Button>
          </ButtonGroup>
          {submitted ? (
            <Typography variant="caption" as="p" mono>
              Submitted: {JSON.stringify(submitted)}
            </Typography>
          ) : null}
        </Stack>
      </form>
    )
  },
}
