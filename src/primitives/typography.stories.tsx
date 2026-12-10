import type { Meta, StoryObj } from "@storybook/react-vite"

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
          "- `tone` — `inherit` (padrão) · `muted` · `destructive`.",
          "- `align` — `start` · `center` · `end`.",
          "- `weight` — `normal` · `medium` · `semibold`.",
          "- `tabular` — números monoespaçados (`tabular-nums`).",
          "- `truncate` — uma linha com reticências.",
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
      description: "Cor do texto.",
      table: {
        type: { summary: '"inherit" | "muted" | "destructive"' },
        defaultValue: { summary: '"inherit"' },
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
  render: () => (
    <div className="flex w-120 flex-col gap-6">
      <div className="flex flex-col gap-1">
        <span className="text-xs text-muted-foreground">heading → h1</span>
        <Typography variant="heading">{COPY}</Typography>
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-xs text-muted-foreground">title → h2</span>
        <Typography variant="title">{COPY}</Typography>
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-xs text-muted-foreground">subtitle → h3</span>
        <Typography variant="subtitle">{COPY}</Typography>
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-xs text-muted-foreground">
          section → h3 (título de Card e Dialog)
        </span>
        <Typography variant="section">{COPY}</Typography>
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-xs text-muted-foreground">lead → p</span>
        <Typography variant="lead">{COPY}</Typography>
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-xs text-muted-foreground">body → p</span>
        <Typography variant="body">{COPY}</Typography>
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-xs text-muted-foreground">caption → span</span>
        <Typography variant="caption">{COPY}</Typography>
      </div>
    </div>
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
  render: () => (
    <div className="flex w-120 flex-col gap-4">
      <div className="flex flex-col gap-1">
        <span className="text-xs text-muted-foreground">
          variant=&quot;title&quot; (default: &lt;h2&gt;)
        </span>
        <Typography variant="title">Aparece como h2</Typography>
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-xs text-muted-foreground">
          variant=&quot;title&quot; as=&quot;h1&quot;
        </span>
        <Typography variant="title" as="h1">
          Mesmo estilo, mas como h1
        </Typography>
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-xs text-muted-foreground">
          variant=&quot;title&quot; as=&quot;h6&quot;
        </span>
        <Typography variant="title" as="h6">
          Mesmo estilo, mas como h6
        </Typography>
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-xs text-muted-foreground">
          variant=&quot;body&quot; as=&quot;blockquote&quot;
        </span>
        <Typography variant="body" as="blockquote">
          “Design is not just what it looks like and feels like. Design is how it works.”
        </Typography>
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-xs text-muted-foreground">
          variant=&quot;caption&quot; as=&quot;small&quot;
        </span>
        <Typography variant="caption" as="small">
          Renderizado como &lt;small&gt; (semântica de texto auxiliar/legenda).
        </Typography>
      </div>
    </div>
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
  render: () => (
    <div
      data-testid="surface"
      className="flex flex-col gap-1 rounded-container bg-primary p-4 text-primary-foreground"
    >
      <Typography variant="subtitle">Proposta aprovada</Typography>
      <Typography variant="body">O texto acompanha a cor da superfície em volta.</Typography>
    </div>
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
  render: () => (
    <div className="flex w-120 flex-col gap-3">
      <Typography variant="body" tone="muted">
        Texto secundário
      </Typography>
      <Typography variant="body" tone="destructive">
        Texto destrutivo
      </Typography>
      <Typography variant="body" align="center">
        Centralizado
      </Typography>
    </div>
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
  render: () => (
    <div className="flex w-56 flex-col gap-3">
      <Typography variant="body" weight="semibold">
        Semibold
      </Typography>
      <Typography variant="body" tabular>
        R$ 12.345,67
      </Typography>
      <Typography variant="body" truncate>
        Residencial Bosque das Araucárias — Torre Norte · Unidade 1204
      </Typography>
    </div>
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
