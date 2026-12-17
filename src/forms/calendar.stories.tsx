import type { Meta, StoryObj } from "@storybook/react-vite"
import { addDays, subDays } from "date-fns"
import { useState } from "react"

import { Stack } from "../primitives/stack"
import { Typography } from "../primitives/typography"
import { Calendar } from "./calendar"

/** What `mode="range"` selects: the first day, then the last once it is chosen. */
type DateRange = { from: Date | undefined; to?: Date | undefined }

const meta = {
  title: "Forms/Calendar",
  component: Calendar,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: [
          "Wrapper sobre `react-day-picker` v9 com defaults da AM Fernandes (locale **pt-BR** fixo, chevrons `ghost`, tokens do design system). Não há `className` nem `buttonVariant` — a navegação é da lib.",
          "Repassa ao `DayPicker` só uma lista fechada de props (seleção, meses, dias desligados ou marcados, `labels`, `aria-*` e `data-*`) e adiciona um helper `disabledDays` com **presets declarativos**.",
          "",
          "**Props principais:**",
          "- `mode: 'single' | 'range' | 'multiple'` — discriminated union do react-day-picker.",
          "- `selected` / `onSelect` — controle externo (tipo depende de `mode`).",
          "- `numberOfMonths` — quantos meses renderizar lado a lado (útil em `range`).",
          "- `disabledDays` — `Date | 'past' | 'future' | 'today' | 'weekends' | 'weekdays' | Array<Date | preset> | (d: Date) => boolean`. Tem precedência sobre `disabled` do react-day-picker.",
          "- `today` — dia de referência (padrão: hoje em `America/Sao_Paulo`).",
          "",
          "**Exemplo de uso:**",
          "",
          "```tsx",
          'import { Calendar } from "@amfernandesinc/ui"',
          'import { useState } from "react"',
          "",
          "const [date, setDate] = useState<Date | undefined>()",
          "",
          '<Calendar mode="single" selected={date} onSelect={setDate} />',
          "```",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    mode: {
      control: "select",
      options: ["single", "range", "multiple"],
      description: "Modo de seleção. Define o shape de `selected` / `onSelect`.",
      table: { type: { summary: "'single' | 'range' | 'multiple'" } },
    },
    numberOfMonths: {
      control: { type: "number", min: 1, max: 3 },
      description: "Quantos meses renderizar lado a lado.",
      table: { type: { summary: "number" }, defaultValue: { summary: "1" } },
    },
    showOutsideDays: {
      control: "boolean",
      description: "Mostrar dias dos meses adjacentes em cinza.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "true" } },
    },
  },
} satisfies Meta<typeof Calendar>

export default meta
type Story = StoryObj<typeof meta>

const FIXED_MONTH = new Date(2025, 5, 15) // June 2025 — stable snapshot baseline.

export const Single: Story = {
  name: "Single",
  args: { mode: "single" },
  render: () => {
    const [date, setDate] = useState<Date | undefined>(FIXED_MONTH)
    return (
      <Stack>
        <Calendar mode="single" selected={date} onSelect={setDate} defaultMonth={FIXED_MONTH} />
        <Typography variant="caption" as="p" tabular>
          Selecionado: {date ? date.toLocaleDateString("pt-BR") : "(nenhum)"}
        </Typography>
      </Stack>
    )
  },
}

export const Range: Story = {
  name: "Range",
  args: { mode: "range", numberOfMonths: 2 },
  render: () => {
    const [range, setRange] = useState<DateRange | undefined>({
      from: FIXED_MONTH,
      to: addDays(FIXED_MONTH, 7),
    })
    return (
      <Stack>
        <Calendar
          mode="range"
          selected={range}
          onSelect={setRange}
          numberOfMonths={2}
          defaultMonth={FIXED_MONTH}
        />
        <Typography variant="caption" as="p" tabular>
          De {range?.from?.toLocaleDateString("pt-BR") ?? "(?)"} até{" "}
          {range?.to?.toLocaleDateString("pt-BR") ?? "(?)"}
        </Typography>
      </Stack>
    )
  },
}

export const Multiple: Story = {
  name: "Multiple",
  args: { mode: "multiple" },
  render: () => {
    const [days, setDays] = useState<Date[] | undefined>([
      FIXED_MONTH,
      addDays(FIXED_MONTH, 2),
      addDays(FIXED_MONTH, 5),
    ])
    return (
      <Stack>
        <Calendar mode="multiple" selected={days} onSelect={setDays} defaultMonth={FIXED_MONTH} />
        <Typography variant="caption" as="p" tabular>
          {days?.length ?? 0} dia(s) selecionado(s).
        </Typography>
      </Stack>
    )
  },
}

export const DisabledPast: Story = {
  name: "Disabled past",
  parameters: {
    docs: {
      description: {
        story: "Preset `past` desabilita qualquer dia anterior a hoje.",
      },
    },
  },
  render: () => {
    const [date, setDate] = useState<Date | undefined>()
    return (
      <Calendar
        mode="single"
        selected={date}
        onSelect={setDate}
        disabledDays="past"
        defaultMonth={FIXED_MONTH}
      />
    )
  },
}

export const DisabledFuture: Story = {
  name: "Disabled future",
  parameters: {
    docs: {
      description: {
        story: "Preset `future` desabilita qualquer dia posterior a hoje.",
      },
    },
  },
  render: () => {
    const [date, setDate] = useState<Date | undefined>()
    return (
      <Calendar
        mode="single"
        selected={date}
        onSelect={setDate}
        disabledDays="future"
        defaultMonth={FIXED_MONTH}
      />
    )
  },
}

export const DisabledWeekends: Story = {
  name: "Disabled weekends",
  parameters: {
    docs: {
      description: {
        story: "Preset `weekends` bloqueia sábados e domingos. Útil para business days.",
      },
    },
  },
  render: () => {
    const [date, setDate] = useState<Date | undefined>()
    return (
      <Calendar
        mode="single"
        selected={date}
        onSelect={setDate}
        disabledDays="weekends"
        defaultMonth={FIXED_MONTH}
      />
    )
  },
}

export const DisabledMixed: Story = {
  name: "Disabled mixed (presets + dates)",
  parameters: {
    docs: {
      description: {
        story:
          "`disabledDays` aceita um array misto de presets e instâncias de `Date`. Exemplo: `['past', date1, date2]`.",
      },
    },
  },
  render: () => {
    const [date, setDate] = useState<Date | undefined>()
    const today = new Date()
    const holiday1 = addDays(today, 5)
    const holiday2 = addDays(today, 9)
    return (
      <Stack>
        <Calendar
          mode="single"
          selected={date}
          onSelect={setDate}
          disabledDays={["past", holiday1, holiday2]}
        />
        <Typography variant="caption" as="p" tabular>
          Bloqueado: dias passados + {holiday1.toLocaleDateString("pt-BR")} +{" "}
          {holiday2.toLocaleDateString("pt-BR")}.
        </Typography>
      </Stack>
    )
  },
}

export const CustomPredicate: Story = {
  name: "Custom predicate",
  parameters: {
    docs: {
      description: {
        story:
          "Escape hatch: passe uma função `(date: Date) => boolean` para qualquer regra customizada (aqui: bloquear dias 13).",
      },
    },
  },
  render: () => {
    const [date, setDate] = useState<Date | undefined>()
    return (
      <Calendar
        mode="single"
        selected={date}
        onSelect={setDate}
        disabledDays={(d) => d.getDate() === 13}
        defaultMonth={FIXED_MONTH}
      />
    )
  },
}

export const TwoMonthsCompact: Story = {
  name: "Two months side-by-side",
  parameters: {
    docs: {
      description: {
        story: "Renderiza dois meses lado a lado — base do `DateRangePicker`.",
      },
    },
  },
  render: () => {
    const [range, setRange] = useState<DateRange | undefined>({
      from: subDays(FIXED_MONTH, 3),
      to: addDays(FIXED_MONTH, 10),
    })
    return (
      <Calendar
        mode="range"
        selected={range}
        onSelect={setRange}
        numberOfMonths={2}
        defaultMonth={FIXED_MONTH}
      />
    )
  },
}

export const QuickNavYearMonth: Story = {
  name: "Quick nav (ano/mês pelo título)",
  parameters: {
    docs: {
      description: {
        story:
          'Clicar no título ("junho 2025") abre a seleção rápida de **ano** e depois de **mês** — sem precisar avançar mês a mês. Ativo por padrão em `Calendar`, `DateInput` e `DateRangePicker`; `Esc` volta para os dias. Com `startMonth`/`endMonth`, só os anos/meses dentro do intervalo ficam disponíveis.',
      },
    },
  },
  render: () => {
    const [date, setDate] = useState<Date | undefined>()
    return <Calendar mode="single" selected={date} onSelect={setDate} defaultMonth={FIXED_MONTH} />
  },
}
