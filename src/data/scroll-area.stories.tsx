import type { Meta, StoryObj } from "@storybook/react-vite"
import { ScrollArea } from "./scroll-area"

const meta = {
  title: "Data/ScrollArea",
  component: ScrollArea,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: [
          "Container com scroll customizado e barras estilizadas. Wrapper sobre [`@radix-ui/react-scroll-area`](https://www.radix-ui.com/primitives/docs/components/scroll-area) — substitui a scrollbar nativa do browser por uma barra padronizada que respeita o tema.",
          "",
          "**Props principais (encaminhadas para `ScrollArea.Root` do Radix):**",
          "- `className` — classes Tailwind do wrapper externo. Defina **altura/largura fixas aqui** (ex.: `h-[200px] w-[260px]`); o scroll só aparece quando o conteúdo excede o container.",
          "- `orientation` — `'vertical'` (padrão), `'horizontal'` ou `'both'`: quais barras aparecem.",
          "- `aria-label` / `aria-labelledby` — dão nome à área, que vira uma região. A área recebe foco e rola com as setas.",
          "- `type` — quando exibir a scrollbar: `'hover'` (padrão do Radix — ao passar o mouse), `'auto'` (sempre que há overflow), `'always'` ou `'scroll'` (durante a rolagem).",
          "- `scrollHideDelay` — tempo (ms) até esconder a barra após interação. Default `600`.",
          "- `dir` — direção de leitura (`'ltr'` / `'rtl'`).",
          "",
          'Para scroll horizontal, use `orientation="horizontal"` (ou `"both"`).',
          "",
          "**Exemplo de uso:**",
          "",
          "```tsx",
          'import { ScrollArea } from "@amfernandesinc/ui"',
          "",
          '<div className="h-[200px] w-[260px] rounded-md border">',
          "  <ScrollArea fill>",
          '  <div className="flex flex-col gap-2">',
          "    {items.map((item) => (",
          '      <p key={item.id} className="text-sm">',
          "        {item.label}",
          "      </p>",
          "    ))}",
          "  </div>",
          "  </ScrollArea>",
          "</div>",
          "```",
        ].join("\n"),
      },
    },
  },
  argTypes: {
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
  render: () => (
    <div className="h-[200px] w-[260px] overflow-hidden rounded-md border">
      <ScrollArea fill>
        <div className="flex flex-col gap-2 p-4">
          {Array.from({ length: 30 }, (_, i) => `item-${i + 1}`).map((id, i) => (
            <p key={id} className="text-sm">
              Item {i + 1} — linha de exemplo para rolagem.
            </p>
          ))}
        </div>
      </ScrollArea>
    </div>
  ),
}
