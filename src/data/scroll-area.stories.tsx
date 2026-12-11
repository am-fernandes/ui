import type { Meta, StoryObj } from "@storybook/react-vite"
import { frame } from "../../.storybook/frame"
import { Stack } from "../primitives/stack"
import { Typography } from "../primitives/typography"
import { ScrollArea, ScrollBar } from "./scroll-area"

const meta = {
  title: "Data/ScrollArea",
  component: ScrollArea,
  subcomponents: { ScrollBar },
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: [
          "Container com scroll customizado e barras estilizadas. Wrapper sobre [`@radix-ui/react-scroll-area`](https://www.radix-ui.com/primitives/docs/components/scroll-area) — substitui a scrollbar nativa do browser por uma barra padronizada que respeita o tema.",
          "",
          "**Props principais:**",
          "- `maxHeight` — limita a altura na escala fechada (`xs` 192px, `sm` 320px, `md` 576px, `lg` 768px): o conteúdo rola dentro. `xs` cabe numa lista curta num popover.",
          "- `fill` — ocupa a altura que sobra num pai em coluna; é o pai que limita essa altura. Sem `maxHeight` nem `fill`, dê à área um pai com altura. O scroll só aparece quando o conteúdo excede.",
          "- `orientation` — `'vertical'` (padrão), `'horizontal'` ou `'both'`: quais barras aparecem.",
          "- `aria-label` / `aria-labelledby` — dão nome à área, que vira uma região. A área recebe foco e rola com as setas.",
          "- `type` — quando exibir a scrollbar: `'hover'` (padrão), `'auto'`, `'always'` ou `'scroll'`.",
          "- `scrollHideDelay` — tempo (ms) até esconder a barra após interação. Default `600`.",
          "- `dir` — direção de leitura (`'ltr'` / `'rtl'`).",
          "- Não há `className` / `style`.",
          "",
          'Para scroll horizontal, use `orientation="horizontal"` (ou `"both"`).',
          "",
          "`ScrollBar` é a barra que o `ScrollArea` já desenha conforme `orientation`: não é preciso montá-la à mão.",
          "",
          "**Exemplo de uso:**",
          "",
          "```tsx",
          'import { List, ScrollArea } from "@amfernandesinc/ui"',
          "",
          '<ScrollArea aria-label="Histórico" maxHeight="sm">',
          "  <List items={items.map((item) => ({ id: item.id, title: item.label }))} />",
          "</ScrollArea>",
          "```",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    maxHeight: {
      control: "inline-radio",
      options: ["xs", "sm", "md", "lg"],
      description: "Limita a altura na escala fechada; o conteúdo rola dentro.",
      table: { type: { summary: '"xs" | "sm" | "md" | "lg"' } },
    },
    fill: {
      control: "boolean",
      description: "Ocupa a altura que sobra no pai. A altura em si fica no elemento em volta.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } },
    },
    type: {
      control: "inline-radio",
      options: ["auto", "always", "scroll", "hover"],
      description: "Quando exibir a scrollbar.",
      table: {
        type: { summary: "'auto' | 'always' | 'scroll' | 'hover'" },
        defaultValue: { summary: "'hover'" },
      },
    },
    scrollHideDelay: {
      control: { type: "number", min: 0, step: 50 },
      description:
        "Delay (ms) para esconder a barra após interação (válido com `type='scroll'` ou `'hover'`).",
      table: { type: { summary: "number" }, defaultValue: { summary: "600" } },
    },
    dir: {
      control: "inline-radio",
      options: ["ltr", "rtl"],
      description: "Direção de leitura.",
      table: { type: { summary: "'ltr' | 'rtl'" } },
    },
  },
} satisfies Meta<typeof ScrollArea>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  decorators: [frame({ width: 260, height: 200 })],
  render: () => (
    <ScrollArea fill>
      <Stack gap="sm">
        {Array.from({ length: 30 }, (_, i) => `item-${i + 1}`).map((id, i) => (
          <Typography key={id}>Item {i + 1} — linha de exemplo para rolagem.</Typography>
        ))}
      </Stack>
    </ScrollArea>
  ),
}
