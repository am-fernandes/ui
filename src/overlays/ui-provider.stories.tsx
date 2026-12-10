import type { Meta, StoryObj } from "@storybook/react-vite"

import { createTheme } from "../hooks/use-theme"
import { Button } from "../primitives/button"
import { Typography } from "../primitives/typography"
import { toast } from "./sonner"
import { UIProvider } from "./ui-provider"

const meta: Meta<typeof UIProvider> = {
  title: "Overlays/UIProvider",
  component: UIProvider,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: [
          "# UIProvider",
          "",
          "Setup único na raiz do app: instala o tema (`installTheme`), monta `<Toaster />` e `<TitleTooltips />`, e compartilha o store de tema com o `AppShell` via contexto.",
          "",
          "## Por que existe",
          "",
          "Na 0.5 era comum montar as três peças à mão e esquecer uma. O provider fecha esse ritual — e permite desligar cada peça quando outro gerenciador (ex.: `next-themes`) já cuida do `dark`.",
          "",
          "## API",
          "",
          "- **`theme`** — store (`defaultTheme` / `createTheme({ storageKey })`) ou `false` para não instalar tema.",
          "- **`toaster`** — `true` (padrão), objeto de props do `Toaster` (`richColors`, `closeButton`, `labels`), ou `false`.",
          "- **`titleTooltips`** — `true` (padrão), `{ delayDuration }`, ou `false` (volta o `title` nativo).",
          "- **`children`** — a árvore do app.",
          "",
          "Não há `className` / `style`.",
          "",
          "## Exemplo",
          "",
          "```tsx",
          'import { UIProvider, AppShell, Button, toast } from "@amfernandesinc/ui"',
          "",
          "export function Providers({ children }: { children: React.ReactNode }) {",
          "  return <UIProvider>{children}</UIProvider>",
          "}",
          "",
          "// Com next-themes dono da classe dark:",
          "<UIProvider theme={false} toaster={{ richColors: true }}>",
          "  {children}",
          "</UIProvider>",
          "```",
          "",
          "As stories abaixo montam o provider localmente para mostrar o contrato da API. O Storybook global não monta um `UIProvider` (as stories que precisam de toaster/title tooltips o fazem por conta própria).",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    theme: {
      control: false,
      description: "Store de tema, ou `false` quando outro gerenciador controla `dark`.",
      table: { type: { summary: "Theme | false" }, defaultValue: { summary: "defaultTheme" } },
    },
    toaster: {
      control: false,
      description: "`true`, props do Toaster, ou `false`.",
      table: { type: { summary: "boolean | ToasterProps" }, defaultValue: { summary: "true" } },
    },
    titleTooltips: {
      control: false,
      description: "`true`, `{ delayDuration }`, ou `false`.",
      table: {
        type: { summary: "boolean | TitleTooltipsProps" },
        defaultValue: { summary: "true" },
      },
    },
  },
}
export default meta
type Story = StoryObj<typeof UIProvider>

export const Default: Story = {
  render: () => (
    <UIProvider>
      <div className="flex max-w-md flex-col gap-3">
        <Typography variant="subtitle">Raiz com UIProvider</Typography>
        <Typography variant="body" tone="muted">
          Tema instalado, toaster e title tooltips ativos. Dispare um toast:
        </Typography>
        <Button onClick={() => toast.success("Pronto — o Toaster veio do UIProvider")}>
          Mostrar toast
        </Button>
        <Typography variant="caption" tone="muted" title="Tooltip via TitleTooltips">
          Passe o mouse neste caption (title nativo vira Tooltip da lib).
        </Typography>
      </div>
    </UIProvider>
  ),
  parameters: {
    docs: {
      description: {
        story: "Setup padrão: `theme` + `toaster` + `titleTooltips` ligados.",
      },
    },
  },
}

export const WithoutTheme: Story = {
  render: () => (
    <UIProvider theme={false}>
      <div className="flex max-w-md flex-col gap-3">
        <Typography variant="subtitle">theme=false</Typography>
        <Typography variant="body" tone="muted">
          Use quando `next-themes` (ou outro) já alterna a classe `dark` no{" "}
          <code className="font-mono text-xs">&lt;html&gt;</code>. O AppShell deve receber{" "}
          <code className="font-mono text-xs">themeToggle=false</code>.
        </Typography>
        <Button onClick={() => toast("Toaster continua ativo")}>Toast</Button>
      </div>
    </UIProvider>
  ),
}

// Created once, in the module: inside render, each render would make a new store.
const demoTheme = createTheme({ storageKey: "storybook-demo:theme" })

export const CustomThemeKey: Story = {
  render: () => {
    const theme = demoTheme
    return (
      <UIProvider theme={theme} toaster={{ richColors: true, closeButton: true }}>
        <div className="flex max-w-md flex-col gap-3">
          <Typography variant="subtitle">createTheme + toaster config</Typography>
          <Typography variant="body" tone="muted">
            Storage key customizada e toaster com{" "}
            <code className="font-mono text-xs">richColors</code> + botão de fechar.
          </Typography>
          <Button onClick={() => toast.success("Toast rico")}>Toast success</Button>
        </div>
      </UIProvider>
    )
  },
}

export const PiecesOff: Story = {
  render: () => (
    <UIProvider toaster={false} titleTooltips={false}>
      <div className="flex max-w-md flex-col gap-3">
        <Typography variant="subtitle">Peças desligadas</Typography>
        <Typography variant="body" tone="muted">
          <code className="font-mono text-xs">toaster=false</code> e{" "}
          <code className="font-mono text-xs">titleTooltips=false</code>: monte{" "}
          <code className="font-mono text-xs">&lt;Toaster /&gt;</code> /{" "}
          <code className="font-mono text-xs">&lt;TitleTooltips /&gt;</code> à mão se precisar, ou
          omita de propósito.
        </Typography>
      </div>
    </UIProvider>
  ),
}
