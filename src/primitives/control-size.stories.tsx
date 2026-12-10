import type { Meta, StoryObj } from "@storybook/react-vite"
import { Pencil, SearchIcon, Star, Trash2 } from "lucide-react"

import { StoryFrame } from "../../.storybook/frame"
import { ScrollArea } from "../data/scroll-area"
import type { ControlSize } from "./_internal/control-size"
import { Button } from "./button"
import { IconButton } from "./icon-button"
import { Inline } from "./inline"
import { Input } from "./input"
import { SegmentedControl } from "./segmented-control"
import { Stack } from "./stack"
import { Textarea } from "./textarea"
import { Toggle } from "./toggle"
import { Typography } from "./typography"

const meta: Meta = {
  title: "Primitives/Control Size",
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: [
          "Todo controle que fica numa linha com outros tem um de três tamanhos, pela prop `size`:",
          "",
          "| `size` | altura | uso |",
          "|---|---|---|",
          "| `sm` | 32px | linhas densas: ações de tabela, barras de filtro |",
          "| `md` (padrão) | 40px | formulários e barras de ação |",
          "| `lg` | 44px | alvo de toque |",
          "",
          "A altura é a da caixa inteira, borda incluída, e vem dos tokens `--spacing-control-*` (`h-control-md`). Por isso um botão com borda, um sem borda e um campo do mesmo tamanho ficam exatamente alinhados.",
        ].join("\n"),
      },
    },
  },
}
export default meta
type Story = StoryObj

const SIZES: ControlSize[] = ["sm", "md", "lg"]
const VIEWS = [
  { value: "lista", label: "Lista" },
  { value: "grade", label: "Grade" },
]
const BUTTON_VARIANTS = ["default", "destructive", "outline", "secondary", "ghost", "link"] as const

function Row({ size }: { size: ControlSize }) {
  return (
    <Stack gap="xs">
      <Typography variant="caption">{size}</Typography>
      {/* One line, never wrapped (the frame around the rows is as wide as the
          widest): the test compares the centre of every box. */}
      <Inline data-testid={`row-${size}`}>
        {BUTTON_VARIANTS.map((variant) => (
          <Button key={variant} variant={variant} size={size}>
            {variant}
          </Button>
        ))}
        <IconButton icon={<Pencil />} label="Editar" size={size} variant="outline" />
        <IconButton icon={<Trash2 />} label="Excluir" size={size} />
        <Toggle size={size}>
          <Star />
          Favorito
        </Toggle>
        <Toggle size={size} variant="success" defaultPressed>
          Ativo
        </Toggle>
        <StoryFrame width={128}>
          <Input size={size} aria-label="Nome" placeholder="Nome" />
        </StoryFrame>
        <StoryFrame width={144}>
          <Input size={size} aria-label="Busca" placeholder="Buscar" leadingIcon={<SearchIcon />} />
        </StoryFrame>
        <StoryFrame width={128}>
          <Textarea size={size} rows={1} aria-label="Observação" placeholder="Uma linha" />
        </StoryFrame>
        <SegmentedControl size={size} label="Visualização" options={VIEWS} defaultValue="lista" />
      </Inline>
    </Stack>
  )
}

export const Alignment: Story = {
  render: () => (
    <ScrollArea orientation="horizontal">
      <StoryFrame width="max-content">
        <Stack gap="lg">
          {SIZES.map((size) => (
            <Row key={size} size={size} />
          ))}
        </Stack>
      </StoryFrame>
    </ScrollArea>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Cada linha junta controles do mesmo `size`. Todos têm a mesma altura e o mesmo centro, com ou sem borda.",
      },
    },
  },
}
