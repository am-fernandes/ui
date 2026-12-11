import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"

import { frame } from "../../.storybook/frame"
import { Card } from "../data/card"
import { FormLayout } from "../forms/form-layout"
import { Button } from "../primitives/button"
import { Input } from "../primitives/input"
import { Stack } from "../primitives/stack"
import { Typography } from "../primitives/typography"
import { Collapsible } from "./collapsible"

const meta: Meta<typeof Collapsible> = {
  title: "Overlays/Collapsible",
  component: Collapsible,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: [
          "Bloco expansível com trigger embutido (chevron) ou customizado. Animação inline (sem portal).",
          "",
          "**Props principais:**",
          "- `title?: ReactNode` — texto no trigger padrão (mutuamente exclusivo com `trigger`).",
          "- `trigger?: ReactNode` — substitui o trigger padrão (botão custom).",
          "- `triggerSide?: 'left' | 'right'` — posição do chevron. Default `'right'`.",
          "- `triggerLabel?: string` — `aria-label` do botão quando sem `title`. Default `'Alternar seção'`.",
          "- `defaultOpen?: boolean` — uncontrolled inicial.",
          "- `open` / `onOpenChange` — controlled mode.",
          "- `disabled?: boolean` — trava a seção: o trigger fica desabilitado e uma seção aberta continua legível.",
          "- `keepMounted?: boolean` — mantém o conteúdo no DOM quando fechada, para os campos não perderem o que foi digitado.",
          "",
          "**Exemplo:**",
          "",
          "```tsx",
          'import { Collapsible } from "@amfernandesinc/ui"',
          "",
          '<Collapsible title="Detalhes">',
          "  <p>Conteúdo recolhível</p>",
          "</Collapsible>",
          "```",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    title: { control: "text" },
    triggerSide: { control: "inline-radio", options: ["left", "right"] },
    triggerLabel: { control: "text" },
    defaultOpen: { control: "boolean" },
    open: { control: "boolean" },
  },
  decorators: [frame({ width: 448 })],
}
export default meta
type Story = StoryObj<typeof Collapsible>

export const Default: Story = {
  args: {
    title: "Detalhes técnicos",
    children: (
      <Card padding="compact">
        <Typography>Versão: 8.1.0</Typography>
        <Typography>Build: a1b2c3</Typography>
        <Typography>Ambiente: production</Typography>
      </Card>
    ),
  },
}

export const TriggerLeft: Story = {
  args: {
    title: "Chevron à esquerda",
    triggerSide: "left",
    children: (
      <Card padding="compact">
        <Typography>O chevron fica antes do texto via `flex-row-reverse`.</Typography>
      </Card>
    ),
  },
}

export const DefaultOpen: Story = {
  args: {
    title: "Aberto por padrão",
    defaultOpen: true,
    children: (
      <Card padding="compact">
        <Typography>Esta seção começa expandida.</Typography>
      </Card>
    ),
  },
}

export const CustomTrigger: Story = {
  args: {
    trigger: <Button variant="outline">Trigger customizado</Button>,
    children: (
      <Card padding="compact">
        <Typography>Trigger substituído via prop `trigger`.</Typography>
      </Card>
    ),
  },
  parameters: {
    docs: {
      description: {
        story:
          "Use `trigger` quando precisar de visual totalmente custom (ícones, badges, layout).",
      },
    },
  },
}

export const Controlled: Story = {
  render: () => {
    const [open, setOpen] = useState(false)
    return (
      <Stack gap="sm">
        <Typography tone="muted">open = {String(open)}</Typography>
        <Collapsible title="Seção controlada" open={open} onOpenChange={setOpen}>
          <Card padding="compact">
            <Typography>
              Você pode abrir/fechar por código — útil para sincronizar com URL/state global.
            </Typography>
          </Card>
        </Collapsible>
        <Button variant="outline" onClick={() => setOpen(!open)}>
          {open ? "Fechar" : "Abrir"} programaticamente
        </Button>
      </Stack>
    )
  },
  parameters: {
    docs: { description: { story: "Modo controlled via `open` + `onOpenChange`." } },
  },
}

export const Nested: Story = {
  render: () => (
    <Collapsible title="Seção pai" defaultOpen>
      <Card padding="compact">
        <Stack gap="sm">
          <Collapsible title="Subseção A">
            <Typography>Conteúdo A</Typography>
          </Collapsible>
          <Collapsible title="Subseção B">
            <Typography>Conteúdo B</Typography>
          </Collapsible>
        </Stack>
      </Card>
    </Collapsible>
  ),
  parameters: {
    docs: { description: { story: "Collapsibles aninhados — cada nível tem estado próprio." } },
  },
}

export const KeepMounted: Story = {
  decorators: [frame({ width: 384 })],
  render: () => (
    <Collapsible title="Dados do comprador" keepMounted defaultOpen>
      <FormLayout columns={1}>
        <Input label="Nome" />
        <Input label="E-mail" type="email" />
      </FormLayout>
    </Collapsible>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`keepMounted`: fechada, a seção continua no DOM (escondida e fora do Tab), então o que foi digitado nos campos não controlados não se perde. Sem ele, o conteúdo desmonta ao fechar.",
      },
    },
  },
}
