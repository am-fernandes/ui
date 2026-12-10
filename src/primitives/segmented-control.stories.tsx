import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, userEvent, waitFor, within } from "@storybook/test"
import { LayoutGrid, List, Rows3 } from "lucide-react"
import * as React from "react"

import { frame } from "../../.storybook/frame"
import { Card } from "../data/card"
import { Button } from "./button"
import { Inline } from "./inline"
import { SegmentedControl } from "./segmented-control"
import { Stack } from "./stack"
import { Typography } from "./typography"

const periods = [
  { value: "dia", label: "Dia" },
  { value: "semana", label: "Semana" },
  { value: "mes", label: "Mês" },
]

const views = [
  { value: "lista", label: "Lista", icon: List },
  { value: "grade", label: "Grade", icon: LayoutGrid },
  { value: "compacta", label: "Compacta", icon: Rows3 },
]

const meta = {
  title: "Primitives/SegmentedControl",
  component: SegmentedControl,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: [
          "Uma linha de 2 a 5 opções exclusivas, sempre visíveis, com exatamente uma marcada. É um **campo** (um grupo de rádio), não navegação.",
          "",
          "- Use para mudar **como o mesmo conteúdo aparece** (Lista | Grade, Dia | Semana | Mês) ou como escolha compacta num formulário (`name`).",
          "- Para trocar entre **conteúdos diferentes**, cada um com o seu painel, use `Tabs`.",
          "- Para um liga/desliga independente, use `Toggle`.",
          "",
          "`label` é obrigatório: é o nome do grupo para o leitor de tela (não aparece na tela). As quatro setas movem e selecionam (→ e ↓ avançam, ← e ↑ voltam); o grupo inteiro é uma parada só do Tab.",
        ].join("\n"),
      },
    },
  },
  args: {
    label: "Período",
    options: periods,
    defaultValue: "semana",
  },
} satisfies Meta<typeof SegmentedControl>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithIcons: Story = {
  args: { label: "Visualização", options: views, defaultValue: "lista" },
}

export const IconOnly: Story = {
  args: { label: "Visualização", options: views, defaultValue: "grade", iconOnly: true },
  parameters: {
    docs: {
      description: {
        story: "Só ícones: cada rótulo vira o nome acessível e um tooltip.",
      },
    },
  },
}

export const Small: Story = {
  args: { size: "sm" },
}

export const Sizes: Story = {
  render: (args) => (
    <Stack align="start">
      <SegmentedControl {...args} size="sm" />
      <SegmentedControl {...args} size="md" />
      <SegmentedControl {...args} size="lg" />
    </Stack>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`size` é a altura da trilha inteira: `sm` 32px, `md` 40px (padrão) e `lg` 44px, as mesmas de um `Button` ou `Input` do mesmo tamanho.",
      },
    },
  },
}

export const Fill: Story = {
  args: { fill: true },
  decorators: [frame({ width: 384, maxWidth: "100%" })],
}

export const Disabled: Story = {
  args: { disabled: true },
}

export const DisabledOption: Story = {
  args: {
    options: [periods[0]!, periods[1]!, { ...periods[2]!, disabled: true }],
  },
}

function SwitchingLayout() {
  const [view, setView] = React.useState("lista")
  const leads = ["Ana Souza", "Bruno Lima", "Carla Dias", "Diego Rocha"]
  const cards = leads.map((lead) => (
    <Card key={lead} padding="compact">
      <Typography>{lead}</Typography>
    </Card>
  ))
  return (
    <Stack>
      <Inline align="between">
        <Typography as="h3" weight="medium">
          Leads
        </Typography>
        <SegmentedControl
          label="Visualização"
          options={views.slice(0, 2)}
          value={view}
          onValueChange={setView}
          size="sm"
          iconOnly
        />
      </Inline>
      {view === "grade" ? <Inline>{cards}</Inline> : <Stack gap="sm">{cards}</Stack>}
    </Stack>
  )
}

export const SameContentDifferentLayout: Story = {
  decorators: [frame({ width: 448, maxWidth: "100%" })],
  render: () => <SwitchingLayout />,
  parameters: {
    docs: {
      description: {
        story:
          "O caso típico: o conteúdo é o mesmo, só muda a forma de mostrar. Se cada opção tivesse um conteúdo próprio, seria `Tabs`.",
      },
    },
  },
}

function ControlledExample() {
  const [period, setPeriod] = React.useState("dia")
  const [changes, setChanges] = React.useState<string[]>([])
  return (
    <Stack align="start">
      <SegmentedControl
        label="Período"
        options={periods}
        value={period}
        onValueChange={(next) => {
          setPeriod(next)
          setChanges((current) => [...current, next])
        }}
      />
      <output data-testid="changes">
        <Typography as="span">
          onValueChange: {changes.length ? changes.join(", ") : "nenhum"}
        </Typography>
      </output>
    </Stack>
  )
}

export const Controlled: Story = {
  render: () => <ControlledExample />,
  parameters: {
    docs: {
      description: {
        story:
          "Modo controlado: `value` e `onValueChange`. Cada troca, por clique ou por seta, chama `onValueChange` uma vez só, então dá para buscar dados ou trocar de rota direto nele.",
      },
    },
  },
}

function FormExample() {
  const [sent, setSent] = React.useState<string | null>(null)
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        setSent(String(new FormData(event.currentTarget).get("pessoa")))
      }}
    >
      <Stack align="start">
        <SegmentedControl
          label="Tipo de cliente"
          labelPosition="up"
          name="pessoa"
          options={[
            { value: "pf", label: "Pessoa física" },
            { value: "pj", label: "Pessoa jurídica" },
          ]}
          defaultValue="pf"
        />
        <Button type="submit">Enviar</Button>
        {sent ? (
          <output>
            <Typography as="span">Enviado: {sent}</Typography>
          </output>
        ) : null}
      </Stack>
    </form>
  )
}

export const InForm: Story = {
  render: () => <FormExample />,
  parameters: {
    docs: {
      description: {
        story:
          'Com `name`, a escolha vai junto quando o formulário é enviado. `labelPosition="up"` desenha o rótulo, que nomeia o grupo.',
      },
    },
  },
}

export const AsField: Story = {
  decorators: [frame({ width: 384 })],
  render: () => (
    <Stack gap="lg">
      <SegmentedControl
        label="Período"
        labelPosition="up"
        description="Afeta o gráfico e a tabela."
        options={periods}
        defaultValue="semana"
      />
      <SegmentedControl
        label="Modalidade"
        labelPosition="left"
        error="Escolha a modalidade."
        options={[
          { value: "venda", label: "Venda" },
          { value: "locacao", label: "Locação" },
        ]}
      />
      <SegmentedControl
        label="Período (desabilitado)"
        labelPosition="up"
        options={periods}
        defaultValue="dia"
        disabled
      />
    </Stack>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Como campo de formulário: `labelPosition` (`"up"`, `"left"` ou `"hidden"`, o padrão), `description` e `error`, ligados ao grupo por `aria-labelledby` e `aria-describedby`. Desabilitado, o campo inteiro fica a 50% uma vez.',
      },
    },
  },
}

export const Interaction: Story = {
  parameters: {
    docs: {
      description: {
        story: "Teste de interação: clique e setas selecionam; o grupo é uma parada só do Tab.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("radio", { name: "Mês" }))
    await expect(canvas.getByRole("radio", { name: "Mês" })).toHaveAttribute("aria-checked", "true")
    await userEvent.keyboard("{ArrowLeft>}")
    await waitFor(() =>
      expect(canvas.getByRole("radio", { name: "Semana" })).toHaveAttribute("aria-checked", "true"),
    )
    await userEvent.keyboard("{/ArrowLeft}")
  },
}
