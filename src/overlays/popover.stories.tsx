import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, userEvent, waitFor, within } from "@storybook/test"
import { SettingsIcon } from "lucide-react"
import { useState } from "react"

import { List } from "../data/list"
import { ScrollArea } from "../data/scroll-area"
import { Button } from "../primitives/button"
import { IconButton } from "../primitives/icon-button"
import { Inline } from "../primitives/inline"
import { Input } from "../primitives/input"
import { Stack } from "../primitives/stack"
import { Typography } from "../primitives/typography"
import { Dialog } from "./dialog"
import { Popover } from "./popover"
import { Sheet } from "./sheet"

const meta: Meta<typeof Popover> = {
  title: "Overlays/Popover",
  component: Popover,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: [
          "Float container ancorado a um trigger. Diferente do `Tooltip`, é interativo (pode conter inputs, botões, links).",
          "",
          "**Props principais:**",
          "- `trigger?: ReactNode` — elemento âncora.",
          "- `children?: ReactNode` — conteúdo do popover.",
          "- `align?: 'start' | 'center' | 'end'` — alinhamento relativo ao trigger. Default `'center'`.",
          "- `side?: 'top' | 'right' | 'bottom' | 'left'` — lado de aparição. Default `'bottom'`.",
          "- `width?: 'sm' | 'md' | 'lg' | 'auto' | 'trigger'` — largura fechada do painel.",
          "- `padding?: 'default' | 'compact' | 'none'` — padding interno.",
          "- `modal?: boolean` — quando `true`, bloqueia interação com o resto da página.",
          "- `open` / `onOpenChange` — controlled mode.",
          "- Não há `className` / `style`.",
          "",
          "**Exemplo:**",
          "",
          "```tsx",
          'import { Popover, Button } from "@amfernandesinc/ui"',
          "",
          '<Popover trigger={<Button>Abrir</Button>} width="md" padding="compact">',
          "  <p>Conteúdo do popover</p>",
          "</Popover>",
          "```",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    align: { control: "inline-radio", options: ["start", "center", "end"] },
    side: { control: "inline-radio", options: ["top", "right", "bottom", "left"] },
    width: {
      control: "inline-radio",
      options: ["sm", "md", "lg", "auto", "trigger"],
      description: "Largura do painel.",
      table: { type: { summary: '"sm" | "md" | "lg" | "auto" | "trigger"' } },
    },
    padding: {
      control: "inline-radio",
      options: ["default", "compact", "none"],
      description: "Padding interno.",
      table: {
        type: { summary: '"default" | "compact" | "none"' },
        defaultValue: { summary: '"default"' },
      },
    },
    modal: { control: "boolean" },
    open: { control: "boolean" },
  },
}
export default meta
type Story = StoryObj<typeof Popover>

export const Default: Story = {
  args: {
    "aria-label": "Informações do popover",
    trigger: <Button variant="outline">Abrir popover</Button>,
    children: (
      <Stack gap="sm">
        <Typography weight="medium">Olá!</Typography>
        <Typography tone="muted">
          Este é um popover básico, centralizado abaixo do trigger.
        </Typography>
      </Stack>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const trigger = canvas.getByRole("button", { name: "Abrir popover" })
    await userEvent.click(trigger)
    const body = within(document.body)
    await waitFor(() => expect(body.getByText("Olá!")).toBeInTheDocument())
    await expect(trigger).toHaveAttribute("aria-expanded", "true")
  },
}

export const AlignStart: Story = {
  args: {
    "aria-label": "Popover alinhado ao início",
    trigger: <Button variant="outline">align=start</Button>,
    align: "start",
    children: <Typography>Alinhado ao início do trigger.</Typography>,
  },
}

export const AlignEnd: Story = {
  args: {
    "aria-label": "Popover alinhado ao fim",
    trigger: <Button variant="outline">align=end</Button>,
    align: "end",
    children: <Typography>Alinhado ao fim do trigger.</Typography>,
  },
}

export const SideTop: Story = {
  args: {
    "aria-label": "Popover acima",
    trigger: <Button variant="outline">side=top</Button>,
    side: "top",
    children: <Typography>Aparece acima.</Typography>,
  },
}

export const SideBottom: Story = {
  args: {
    "aria-label": "Popover abaixo",
    trigger: <Button variant="outline">side=bottom (default)</Button>,
    side: "bottom",
    children: <Typography>Aparece abaixo (default).</Typography>,
  },
}

export const WithForm: Story = {
  args: {
    "aria-labelledby": "popover-form-title",
    trigger: <IconButton variant="outline" icon={<SettingsIcon />} label="Configurações" />,
    children: (
      <form
        onSubmit={(e) => {
          e.preventDefault()
          console.log("submitted")
        }}
      >
        <Stack>
          <Typography as="h4" id="popover-form-title" weight="medium">
            Renomear documento
          </Typography>
          <Input label="Nome" labelPosition="hidden" placeholder="Novo nome..." />
          <Button type="submit">Salvar</Button>
        </Stack>
      </form>
    ),
  },
  parameters: {
    docs: {
      description: {
        story:
          "Popovers podem conter formulários completos — o foco é gerenciado automaticamente pelo Radix.",
      },
    },
  },
}

export const ControlledOpen: Story = {
  render: () => {
    const [open, setOpen] = useState(false)
    return (
      <Inline>
        <Popover
          open={open}
          onOpenChange={setOpen}
          aria-label="Popover controlado"
          trigger={<Button variant="outline">Trigger</Button>}
        >
          <Typography>open = {String(open)}</Typography>
        </Popover>
        <Button variant="ghost" onClick={() => setOpen(!open)}>
          Toggle externo
        </Button>
      </Inline>
    )
  },
  parameters: {
    docs: {
      description: {
        story: "Modo controlled via `open` + `onOpenChange`.",
      },
    },
  },
}

const cities = Array.from({ length: 40 }, (_, i) => `Cidade ${i + 1}`)

function CityPicker() {
  const [city, setCity] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      align="start"
      aria-label="Cidades"
      trigger={<Button variant="outline">{city ?? "Escolher cidade"}</Button>}
    >
      <ScrollArea data-testid="city-list" maxHeight="xs">
        <List
          aria-label="Cidades"
          density="compact"
          items={cities.map((name) => ({
            id: name,
            title: name,
            onSelect: () => {
              setCity(name)
              setOpen(false)
            },
          }))}
        />
      </ScrollArea>
    </Popover>
  )
}

export const Anchored: Story = {
  render: () => {
    const [open, setOpen] = useState(false)
    return (
      <Stack align="start">
        <Popover
          open={open}
          onOpenChange={setOpen}
          align="start"
          aria-label="Detalhes da unidade"
          anchor={
            <Typography as="span" weight="medium">
              Unidade 101 · Bloco A
            </Typography>
          }
        >
          <Typography>3 quartos, 92 m², vaga coberta.</Typography>
        </Popover>
        <Button variant="outline" onClick={() => setOpen(true)}>
          Ver detalhes
        </Button>
      </Stack>
    )
  },
  parameters: {
    docs: {
      description: {
        story:
          "Quando outra coisa abre o popover (um botão, um atalho), `anchor` diz para onde ele aponta. Sem `trigger` nem `anchor` ele não tem onde se posicionar: a lib avisa no console em desenvolvimento.",
      },
    },
  },
}

export const TallContent: Story = {
  render: () => (
    <Popover
      trigger={<Button variant="outline">Colunas visíveis</Button>}
      aria-label="Colunas visíveis"
      align="start"
    >
      <Stack gap="sm">
        {Array.from({ length: 40 }, (_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: static story content
          <Typography key={i}>Coluna {i + 1}</Typography>
        ))}
      </Stack>
    </Popover>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Conteúdo mais alto que o espaço até a borda da tela: o popover para no espaço disponível (menos os 8px que a lib deixa livres) e rola.",
      },
    },
  },
}

export const InsideDialog: Story = {
  render: () => (
    <Dialog
      trigger={<Button>Abrir dialog</Button>}
      title="Filtrar leads"
      description="A lista abre dentro do diálogo e rola com a roda do mouse e com o dedo."
    >
      <CityPicker />
    </Dialog>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Dentro de um `Dialog`, `AlertDialog` ou `Sheet`, o popover é renderizado dentro do conteúdo do modal (e não no `<body>`): a lista rola, um clique nela não fecha o modal e ela acompanha a animação dele.",
      },
    },
  },
}

export const InsideSheet: Story = {
  render: () => (
    <Sheet trigger={<Button>Abrir sheet</Button>} title="Filtrar leads" description="Por cidade.">
      <CityPicker />
    </Sheet>
  ),
}
