import type { Meta, StoryObj } from "@storybook/react-vite"

import { frame } from "../../.storybook/frame"
import { FilledSurface } from "../../.storybook/stand-ins"
import { Stack } from "./stack"
import { Typography } from "./typography"

const meta: Meta<typeof Typography> = {
  title: "Primitives/Typography",
  component: Typography,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: [
          "Componente polimórfico com 7 variantes semânticas. Cada variante mapeia para um elemento HTML padrão; sobrescreva com `as`.",
          "",
          "**Mapeamento padrão:**",
          "- `heading` → `<h1>` — text-3xl (30px), semibold, tracking-tight",
          "- `title` → `<h2>` — text-2xl (24px), semibold, tracking-tight",
          "- `subtitle` → `<h3>` — text-xl (20px), medium",
          "- `section` → `<h3>` — text-lg (18px), semibold — o título de `Card`, `Dialog`, `Sheet` e `AlertDialog`",
          "- `lead` → `<p>` — text-base (16px), leading-7 — parágrafo introdutório",
          "- `body` → `<p>` — text-sm (14px), leading-6 (default)",
          "- `caption` → `<span>` — text-xs (12px), muted",
          "",
          "**API:**",
          "- `variant` — estilo tipográfico.",
          "- `as` — sobrescreve o elemento HTML renderizado.",
          "- `tone` — `inherit` · `muted` · `destructive`. Sem `tone`, a cor segue a variante: todas herdam a cor em volta, menos `caption`, que sai `muted`. `inherit` força herdar, até no `caption`.",
          "- `align` — `start` · `center` · `end`.",
          "- `weight` — `normal` · `medium` · `semibold`.",
          "- `tabular` — números monoespaçados (`tabular-nums`).",
          "- `mono` — Geist Mono, para o que se lê caractere por caractere: um ID, um número de contrato, um hash, um código.",
          "- `truncate` — uma linha com reticências.",
          '- `loading` — o texto ainda carrega: as palavras dos `children` viram barras de skeleton, com a fonte e o tamanho da variante. A barra fica escondida do leitor de tela; um título (`h1` a `h6`) se chama "Carregando…" enquanto isso (`labels.skeleton.loading` no `UIProvider`).',
          '- `htmlFor` — com `as="label"`, o `id` do controle que o texto nomeia.',
          "- Não há `className` / `style`.",
          "",
          "**Exemplo:**",
          "",
          "```tsx",
          'import { Typography } from "@amfernandesinc/ui"',
          "",
          '<Typography variant="heading">AM Fernandes</Typography>',
          '<Typography variant="title" as="h1">Título principal da página</Typography>',
          '<Typography variant="body" tone="muted" truncate>Texto longo…</Typography>',
          '<Typography variant="body" tabular>R$ 12.345,67</Typography>',
          "```",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["heading", "title", "subtitle", "section", "lead", "body", "caption"],
      description: "Estilo tipográfico.",
      table: {
        type: {
          summary: "'heading' | 'title' | 'subtitle' | 'section' | 'lead' | 'body' | 'caption'",
        },
        defaultValue: { summary: "'body'" },
      },
    },
    as: {
      control: "select",
      options: [
        "div",
        "span",
        "p",
        "h1",
        "h2",
        "h3",
        "h4",
        "h5",
        "h6",
        "label",
        "small",
        "blockquote",
      ],
      description: "Elemento HTML renderizado (sobrescreve o padrão da variante).",
      table: {
        type: {
          summary:
            "'div' | 'span' | 'p' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'label' | 'small' | 'blockquote'",
        },
      },
    },
    tone: {
      control: "inline-radio",
      options: ["inherit", "muted", "destructive"],
      description:
        "Cor do texto. Sem `tone`, segue a variante (`caption` sai `muted`); `inherit` força herdar a cor em volta.",
      table: {
        type: { summary: '"inherit" | "muted" | "destructive"' },
      },
    },
    align: {
      control: "inline-radio",
      options: ["start", "center", "end"],
      description: "Alinhamento horizontal.",
      table: { type: { summary: '"start" | "center" | "end"' } },
    },
    weight: {
      control: "inline-radio",
      options: ["normal", "medium", "semibold"],
      description: "Peso tipográfico.",
      table: { type: { summary: '"normal" | "medium" | "semibold"' } },
    },
    tabular: {
      control: "boolean",
      description: "Números monoespaçados.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } },
    },
    truncate: {
      control: "boolean",
      description: "Uma linha com reticências.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } },
    },
    children: {
      control: "text",
      description: "Conteúdo (texto ou JSX).",
      table: { type: { summary: "ReactNode" } },
    },
  },
}
export default meta
type Story = StoryObj<typeof Typography>

const COPY = "AM Fernandes Incorporadora."

export const Default: Story = {
  args: { variant: "body", children: COPY },
}

export const Heading: Story = {
  args: { variant: "heading", children: COPY },
  parameters: {
    docs: {
      description: { story: "Maior escala — renderiza `<h1>`. Use para hero/heading principal." },
    },
  },
}

export const Title: Story = {
  args: { variant: "title", children: COPY },
  parameters: {
    docs: { description: { story: "Título de seção — renderiza `<h2>`." } },
  },
}

export const Subtitle: Story = {
  args: { variant: "subtitle", children: COPY },
  parameters: {
    docs: { description: { story: "Subtítulo de bloco — renderiza `<h3>`." } },
  },
}

export const Lead: Story = {
  args: { variant: "lead", children: COPY },
  parameters: {
    docs: { description: { story: "Parágrafo introdutório (16px) — renderiza `<p>`." } },
  },
}

export const Body: Story = {
  args: { variant: "body", children: COPY },
  parameters: {
    docs: {
      description: { story: "Texto corrido — renderiza `<p>`. É o default da prop `variant`." },
    },
  },
}

export const Caption: Story = {
  args: { variant: "caption", children: COPY },
  parameters: {
    docs: {
      description: {
        story: "Texto auxiliar pequeno (`text-xs`, muted) — renderiza `<span>` por padrão.",
      },
    },
  },
}

export const AllVariants: Story = {
  decorators: [frame({ width: 480 })],
  render: () => (
    <Stack gap="lg">
      <Stack gap="xs">
        <Typography variant="caption">heading → h1</Typography>
        <Typography variant="heading">{COPY}</Typography>
      </Stack>
      <Stack gap="xs">
        <Typography variant="caption">title → h2</Typography>
        <Typography variant="title">{COPY}</Typography>
      </Stack>
      <Stack gap="xs">
        <Typography variant="caption">subtitle → h3</Typography>
        <Typography variant="subtitle">{COPY}</Typography>
      </Stack>
      <Stack gap="xs">
        <Typography variant="caption">section → h3 (título de Card e Dialog)</Typography>
        <Typography variant="section">{COPY}</Typography>
      </Stack>
      <Stack gap="xs">
        <Typography variant="caption">lead → p</Typography>
        <Typography variant="lead">{COPY}</Typography>
      </Stack>
      <Stack gap="xs">
        <Typography variant="caption">body → p</Typography>
        <Typography variant="body">{COPY}</Typography>
      </Stack>
      <Stack gap="xs">
        <Typography variant="caption">caption → span</Typography>
        <Typography variant="caption">{COPY}</Typography>
      </Stack>
    </Stack>
  ),
  parameters: {
    docs: {
      description: {
        story: "Hierarquia completa lado a lado, com a tag HTML padrão de cada variante.",
      },
    },
  },
}

export const PolymorphicAs: Story = {
  decorators: [frame({ width: 480 })],
  render: () => (
    <Stack>
      <Stack gap="xs">
        <Typography variant="caption">variant=&quot;title&quot; (default: &lt;h2&gt;)</Typography>
        <Typography variant="title">Aparece como h2</Typography>
      </Stack>
      <Stack gap="xs">
        <Typography variant="caption">variant=&quot;title&quot; as=&quot;h1&quot;</Typography>
        <Typography variant="title" as="h1">
          Mesmo estilo, mas como h1
        </Typography>
      </Stack>
      <Stack gap="xs">
        <Typography variant="caption">variant=&quot;title&quot; as=&quot;h6&quot;</Typography>
        <Typography variant="title" as="h6">
          Mesmo estilo, mas como h6
        </Typography>
      </Stack>
      <Stack gap="xs">
        <Typography variant="caption">
          variant=&quot;body&quot; as=&quot;blockquote&quot;
        </Typography>
        <Typography variant="body" as="blockquote">
          “Design is not just what it looks like and feels like. Design is how it works.”
        </Typography>
      </Stack>
      <Stack gap="xs">
        <Typography variant="caption">variant=&quot;caption&quot; as=&quot;small&quot;</Typography>
        <Typography variant="caption" as="small">
          Renderizado como &lt;small&gt; (semântica de texto auxiliar/legenda).
        </Typography>
      </Stack>
    </Stack>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Separe estilo (variant) de semântica (as). Mantém o visual de `title` mas adapta o nível do heading conforme o contexto da página.",
      },
    },
  },
}

export const OnFilledSurface: Story = {
  // The surface is a lib component's in an app (a selected row, a banner).
  decorators: [
    (Story) => (
      <FilledSurface>
        <Story />
      </FilledSurface>
    ),
  ],
  render: () => (
    <Stack gap="xs">
      <Typography variant="subtitle">Proposta aprovada</Typography>
      <Typography variant="body">O texto acompanha a cor da superfície em volta.</Typography>
    </Stack>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Sem cor própria, a `Typography` herda a cor do texto em volta: sobre um fundo cheio (primário, status, linha selecionada) fica com o `-foreground` dele. Só a `caption` tem cor (`muted-foreground`).",
      },
    },
  },
}

export const ToneAndAlign: Story = {
  decorators: [frame({ width: 480 })],
  render: () => (
    <Stack>
      <Typography variant="body" tone="muted">
        Texto secundário
      </Typography>
      <Typography variant="body" tone="destructive">
        Texto destrutivo
      </Typography>
      <Typography variant="body" align="center">
        Centralizado
      </Typography>
    </Stack>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`tone` troca a cor (`muted`, `destructive`). `align` alinha (`start`, `center`, `end`). Não há `className`.",
      },
    },
  },
}

export const WeightTabularTruncate: Story = {
  decorators: [frame({ width: 224 })],
  render: () => (
    <Stack>
      <Typography variant="body" weight="semibold">
        Semibold
      </Typography>
      <Typography variant="body" tabular>
        R$ 12.345,67
      </Typography>
      <Typography variant="body" truncate>
        Residencial Bosque das Araucárias — Torre Norte · Unidade 1204
      </Typography>
    </Stack>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`weight` ajusta o peso. `tabular` alinha colunas de números. `truncate` corta em uma linha (o container precisa ter largura limitada).",
      },
    },
  },
}
