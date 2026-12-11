import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, userEvent, within } from "@storybook/test"
import * as React from "react"

import { frame } from "../../.storybook/frame"
import { Card } from "../data/card"
import { FormLayout } from "../forms/form-layout"
import { Button } from "../primitives/button"
import { ButtonGroup } from "../primitives/button-group"
import { Input } from "../primitives/input"
import { Stack } from "../primitives/stack"
import { Typography } from "../primitives/typography"
import { Stepper, type StepperStep } from "./stepper"

const steps: StepperStep[] = [
  { label: "Dados pessoais", description: "Nome e CPF" },
  { label: "Endereço", description: "CEP e número" },
  { label: "Documentos", optional: true },
  { label: "Revisão" },
]

const meta = {
  title: "Navigation/Stepper",
  component: Stepper,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: [
          "Sequência numerada de etapas para fluxos longos (cadastro, proposta). Mostra onde a pessoa está, o que já foi feito e o que falta.",
          "",
          '- `steps` — `{ id?, label, description?, optional?, disabled?, status?: "error" | "warning", content? }`. Dê `id` quando etapas entram e saem.',
          "- `activeStep` (a partir de 0): as anteriores ficam concluídas. `activeStep={steps.length}` marca todas como concluídas.",
          "- `onStepClick` deixa as etapas clicáveis (navegação não linear).",
          '- `orientation="vertical"` empilha as etapas e mostra o `content` da etapa atual embaixo dela.',
          "- `labels` — textos trocáveis do resumo compacto; padrão em pt-BR (`defaultStepperLabels`).",
          "- Não há `className` / `style`.",
          "",
          "Na horizontal, quando o espaço não cabe as etapas, o Stepper vira um resumo “Etapa 2 de 4 · Endereço” com uma barra de progresso.",
        ].join("\n"),
      },
    },
  },
  args: { steps, activeStep: 1 },
} satisfies Meta<typeof Stepper>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Completed: Story = {
  args: { activeStep: steps.length },
}

export const WithStatus: Story = {
  args: {
    activeStep: 2,
    steps: [
      { label: "Dados pessoais" },
      { label: "Endereço", status: "error", description: "CEP inválido" },
      { label: "Documentos", status: "warning", description: "RG vencido" },
      { label: "Revisão" },
    ],
  },
  parameters: {
    docs: {
      description: {
        story: "`status` pinta a etapa com erro ou alerta, independente do progresso.",
      },
    },
  },
}

function ClickableStepper() {
  const [active, setActive] = React.useState(1)
  return (
    <Stepper
      steps={[...steps.slice(0, 3), { label: "Revisão", disabled: active < 2 }]}
      activeStep={active}
      onStepClick={setActive}
    />
  )
}

export const Clickable: Story = {
  render: () => <ClickableStepper />,
  parameters: {
    docs: {
      description: {
        story:
          "Com `onStepClick`, as etapas viram botões. Etapas `disabled` não podem ser escolhidas.",
      },
    },
  },
}

function BackOnlyStepper() {
  const [active, setActive] = React.useState(2)
  return (
    <Stack>
      <Stepper
        steps={steps}
        activeStep={active}
        onStepClick={setActive}
        isStepClickable={(index) => index < active}
      />
      <ButtonGroup>
        <Button onClick={() => setActive((a) => Math.min(a + 1, steps.length - 1))}>
          Continuar
        </Button>
      </ButtonGroup>
    </Stack>
  )
}

export const BackOnly: Story = {
  render: () => <BackOnlyStepper />,
  parameters: {
    docs: {
      description: {
        story:
          "O assistente comum: dá para voltar a uma etapa concluída, não pular adiante. `isStepClickable={(i) => i < activeStep}` faz só as etapas anteriores virarem botões; as próximas aparecem normais, sem o esmaecido de `disabled`.",
      },
    },
  },
}

export const ManySteps: Story = {
  args: {
    activeStep: 3,
    steps: [
      { label: "Lead" },
      { label: "Simulação" },
      { label: "Dados do comprador" },
      { label: "Documentos do cônjuge e comprovantes" },
      { label: "Análise de crédito" },
      { label: "Proposta" },
      { label: "Contrato" },
      { label: "Assinatura" },
      { label: "Entrega das chaves" },
    ],
  },
  parameters: {
    docs: {
      description: {
        story:
          "Com muitas etapas, o limiar para virar resumo cresce junto (~8rem por etapa). Um rótulo cortado mostra o texto inteiro no tooltip, pelo mouse ou pelo teclado.",
      },
    },
  },
}

const manySteps: StepperStep[] = [
  { label: "Lead" },
  { label: "Simulação" },
  { label: "Dados do comprador" },
  { label: "Documentos do cônjuge e comprovantes" },
  { label: "Análise de crédito" },
  { label: "Proposta" },
  { label: "Contrato" },
  { label: "Assinatura" },
  { label: "Entrega das chaves" },
]

function ManyClickableStepper() {
  const [active, setActive] = React.useState(3)
  return <Stepper steps={manySteps} activeStep={active} onStepClick={setActive} />
}

export const ManyStepsClickable: Story = {
  render: () => <ManyClickableStepper />,
  parameters: {
    docs: {
      description: {
        story:
          "Etapas clicáveis com rótulo cortado: o botão da etapa é a parada do Tab, e o foco do teclado nele mostra o texto inteiro.",
      },
    },
  },
}

function Wizard() {
  const [active, setActive] = React.useState(0)
  const wizardSteps: StepperStep[] = [
    {
      label: "Dados pessoais",
      content: (
        <FormLayout>
          <Input label="Nome completo" />
          <Input label="CPF" />
        </FormLayout>
      ),
    },
    {
      label: "Endereço",
      content: (
        <FormLayout>
          <Input label="CEP" />
          <Input label="Número" />
        </FormLayout>
      ),
    },
    {
      label: "Revisão",
      content: <Typography>Confira os dados antes de enviar.</Typography>,
    },
  ]
  return (
    <Stack>
      <Stepper steps={wizardSteps} activeStep={active} orientation="vertical" keepMounted />
      <ButtonGroup>
        <Button variant="outline" disabled={active === 0} onClick={() => setActive((a) => a - 1)}>
          Voltar
        </Button>
        <Button onClick={() => setActive((a) => Math.min(a + 1, wizardSteps.length))}>
          {active >= wizardSteps.length - 1 ? "Enviar" : "Continuar"}
        </Button>
      </ButtonGroup>
    </Stack>
  )
}

export const Vertical: Story = {
  decorators: [frame({ maxWidth: 576 })],
  render: () => <Wizard />,
  parameters: {
    docs: {
      description: {
        story:
          "Na vertical, o `content` da etapa atual aparece embaixo dela — bom para formulários em etapas. Com `keepMounted`, o conteúdo das outras etapas fica no DOM, escondido: ao voltar, o que foi digitado continua lá.",
      },
    },
  },
}

export const NarrowContainer: Story = {
  decorators: [frame({ width: 288 })],
  render: (args) => (
    <Card padding="compact">
      <Stepper {...args} onStepClick={() => {}} />
    </Card>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Em espaço estreito, a lista vira um resumo com barra de progresso (e setas, quando há `onStepClick`). O corte depende do contêiner, não da tela.",
      },
    },
  },
}

export const Interaction: Story = {
  render: () => <ClickableStepper />,
  parameters: {
    docs: {
      description: {
        story: "Teste de interação: escolhe uma etapa pelo teclado e confere a etapa atual.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const list = canvas.getByRole("list", { name: "Progresso" })
    const buttons = within(list).getAllByRole("button")
    await expect(buttons[1]).toHaveAttribute("aria-current", "step")
    buttons[2]!.focus()
    await userEvent.keyboard("{Enter}")
    await expect(within(list).getAllByRole("button")[2]).toHaveAttribute("aria-current", "step")
    await expect(within(list).getAllByRole("button")[3]).toBeEnabled()
  },
}
