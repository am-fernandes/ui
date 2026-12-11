import type { Meta, StoryObj } from "@storybook/react-vite"

import { frame } from "../../.storybook/frame"
import { createTheme } from "../hooks/use-theme"
import { Button } from "../primitives/button"
import { Stack } from "../primitives/stack"
import { Typography } from "../primitives/typography"
import { toast } from "./sonner"
import { UIProvider } from "./ui-provider"

const meta: Meta<typeof UIProvider> = {
  title: "Overlays/UIProvider",
  component: UIProvider,
  tags: ["autodocs"],
  decorators: [frame({ maxWidth: 448 })],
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
          "- **`titleTooltips`** — `true` (padrão) ou `false` (volta o `title` nativo).",
          '- **`themeStorageKey`** — chave onde a escolha claro/escuro fica salva (padrão `"amf-ui:theme"`), para o app que já a salvava com a própria chave: a forma simples de `theme`. Use a mesma no `themeInitScript`. Ignorada quando `theme` é dado.',
          "- **`renderLink`** — o link do seu roteador para todo link da lib (`TextLink`, `Button`/`Badge`/`Token` com `href`, `Breadcrumb`, `Pagination`, os itens do `AppShell`): o clique navega sem recarregar a página. Sem ele, os links são `<a>` comuns.",
          "- **`labels`** — textos do app inteiro, uma chave por componente (`validation`, `dataTable`, `pagination`…). O `labels` do próprio componente ainda vence.",
          "- **`children`** — a árvore do app.",
          "",
          "Não há `className` / `style`.",
          "",
          "O `LinkProvider` (exportado) dá o `renderLink` só aos links da lib dentro dele. O `UIProvider` já o monta; use-o sozinho só se você monta as peças do provider soltas.",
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
          "// Com o link do React Router:",
          "<UIProvider renderLink={({ href, ...props }) => <Link to={href} {...props} />}>",
          "  {children}",
          "</UIProvider>",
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
      description: "`true` ou `false`.",
      table: {
        type: { summary: "boolean" },
        defaultValue: { summary: "true" },
      },
    },
    themeStorageKey: {
      control: false,
      description:
        "Chave onde a escolha claro/escuro fica salva. A mesma do `themeInitScript`. Ignorada quando `theme` é dado.",
      table: { type: { summary: "string" }, defaultValue: { summary: '"amf-ui:theme"' } },
    },
    renderLink: {
      control: false,
      description: "O link do seu roteador, para todo link da lib. Sem ele, `<a>` comum.",
      table: { type: { summary: "(props: RenderLinkProps) => ReactElement" } },
    },
    labels: {
      control: false,
      description:
        "Textos do app inteiro, uma chave por componente (`validation`, `dataTable`…). O `labels` do componente ainda vence.",
      table: { type: { summary: "UIProviderLabels" } },
    },
  },
}
export default meta
type Story = StoryObj<typeof UIProvider>

export const Default: Story = {
  render: () => (
    <UIProvider>
      <Stack>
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
      </Stack>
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
      <Stack>
        <Typography variant="subtitle">theme=false</Typography>
        <Typography variant="body" tone="muted">
          Use quando `next-themes` (ou outro) já alterna a classe `dark` no{" "}
          <Typography variant="caption" mono>
            &lt;html&gt;
          </Typography>
          . O AppShell já esconde o seletor de tema dele.
        </Typography>
        <Button onClick={() => toast("Toaster continua ativo")}>Toast</Button>
      </Stack>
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
        <Stack>
          <Typography variant="subtitle">createTheme + toaster config</Typography>
          <Typography variant="body" tone="muted">
            Storage key customizada e toaster com{" "}
            <Typography variant="caption" mono>
              richColors
            </Typography>{" "}
            + botão de fechar.
          </Typography>
          <Button onClick={() => toast.success("Toast rico")}>Toast success</Button>
        </Stack>
      </UIProvider>
    )
  },
}

export const PiecesOff: Story = {
  render: () => (
    <UIProvider toaster={false} titleTooltips={false}>
      <Stack>
        <Typography variant="subtitle">Peças desligadas</Typography>
        <Typography variant="body" tone="muted">
          <Typography variant="caption" mono>
            toaster=false
          </Typography>{" "}
          e{" "}
          <Typography variant="caption" mono>
            titleTooltips=false
          </Typography>
          : monte{" "}
          <Typography variant="caption" mono>
            &lt;Toaster /&gt;
          </Typography>{" "}
          /{" "}
          <Typography variant="caption" mono>
            &lt;TitleTooltips /&gt;
          </Typography>{" "}
          à mão se precisar, ou omita de propósito.
        </Typography>
      </Stack>
    </UIProvider>
  ),
}
