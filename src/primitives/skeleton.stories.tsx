import type { Meta, StoryObj } from "@storybook/react-vite"

import { Card as LibraryCard } from "../data/card"
import { skeletonSizes } from "./_internal/skeleton-sizes"
import { Avatar } from "./avatar"
import { Badge } from "./badge"
import { Skeleton, SkeletonGroup, SkeletonText } from "./skeleton"
import { Typography } from "./typography"

const meta: Meta<typeof Skeleton> = {
  title: "Primitives/Skeleton",
  component: Skeleton,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: [
          'Placeholder pulsante para conteúdo em carregamento. Cada `Skeleton` é só desenho: um `<div>` com `animate-pulse` e `aria-hidden="true"`.',
          "",
          '**Acessibilidade:** ponha os blocos de uma área que carrega dentro de um `SkeletonGroup`. Ele é o único `role="status"` da área e diz "Carregando…" uma vez ao leitor de tela, em vez de um status vazio por bloco. O texto vem de `labels.loading` (padrão em `defaultSkeletonLabels`).',
          "",
          "**API:**",
          "- `width` / `height` — escala fechada (`3`…`96`, frações, `full`).",
          "- `shape` — `rect` (padrão) ou `circle` (avatar).",
          '- `SkeletonGroup` — um `role="status"` por área; `labels.loading` (pt-BR).',
          "- `SkeletonText` — barra na largura do texto futuro (dentro de `Typography`).",
          "- Não há `className` / `style` — layout do conjunto fica no wrapper do app.",
          "",
          "**Exemplo:**",
          "",
          "```tsx",
          'import { Skeleton, SkeletonGroup } from "@amfernandesinc/ui"',
          "",
          '<SkeletonGroup labels={{ loading: "Carregando contatos…" }}>',
          '  <div className="flex items-center gap-4">',
          '    <Skeleton width="12" height="12" shape="circle" />',
          '    <div className="space-y-2">',
          '      <Skeleton height="4" width="48" />',
          '      <Skeleton height="4" width="32" />',
          "    </div>",
          "  </div>",
          "</SkeletonGroup>",
          "```",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    width: {
      control: "select",
      options: [...skeletonSizes],
      description: "Largura na escala fechada.",
    },
    height: {
      control: "select",
      options: [...skeletonSizes],
      description: "Altura na escala fechada.",
    },
    shape: {
      control: "inline-radio",
      options: ["rect", "circle"],
      description: "Retângulo ou círculo.",
      table: {
        type: { summary: '"rect" | "circle"' },
        defaultValue: { summary: '"rect"' },
      },
    },
  },
}
export default meta
type Story = StoryObj<typeof Skeleton>

export const Playground: Story = {
  args: { width: "48", height: "4", shape: "rect" },
}

export const Default: Story = {
  render: () => <Skeleton height="4" width="48" />,
  parameters: {
    docs: { description: { story: "Skeleton retangular padrão para uma linha de texto." } },
  },
}

export const Circle: Story = {
  render: () => <Skeleton width="12" height="12" shape="circle" />,
  parameters: {
    docs: {
      description: {
        story: '`shape="circle"` — placeholder de avatar (mesmo `width`/`height`).',
      },
    },
  },
}

export const TextBlock: Story = {
  render: () => (
    <SkeletonGroup>
      <Skeleton height="5" width="32" />
      <Skeleton height="4" width="full" />
      <Skeleton height="4" width="full" />
      <Skeleton height="4" width="2/3" />
    </SkeletonGroup>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Bloco de texto: um título mais alto seguido de linhas de corpo, com a última encurtada para parecer natural.",
      },
    },
  },
}

export const Text: Story = {
  render: () => (
    <SkeletonGroup>
      <Typography variant="title" as="h2">
        <SkeletonText>Propostas da semana</SkeletonText>
      </Typography>
      <Typography as="p">
        <SkeletonText>
          Acompanhe as propostas enviadas e o que falta para fechar cada uma.
        </SkeletonText>
      </Typography>
    </SkeletonGroup>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`SkeletonText`: o próprio texto, transparente, sobre o fundo do skeleton. A barra tem a largura do texto e quebra onde ele quebraria, sem largura à mão. É um `<span>`, então cabe dentro de `<p>`, título, rótulo e botão; use dentro do mesmo elemento do texto real (a mesma variante de `Typography`).",
      },
    },
  },
}

export const AvatarRow: Story = {
  render: () => (
    <SkeletonGroup>
      <Skeleton width="12" height="12" />
      <div className="flex flex-col gap-2">
        <Skeleton height="4" width="48" />
        <Skeleton height="4" width="32" />
      </div>
    </SkeletonGroup>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Avatar + duas linhas de texto — pattern muito comum em listas de usuários, comentários e contatos.",
      },
    },
  },
}

export const Card: Story = {
  render: () => (
    <SkeletonGroup>
      <Skeleton height="32" width="full" />
      <div className="flex flex-col gap-3 p-4">
        <Skeleton height="5" width="3/4" />
        <Skeleton height="4" width="full" />
        <Skeleton height="4" width="3/4" />
        <div className="mt-2 flex items-center gap-3">
          <Skeleton width="8" height="8" />
          <Skeleton height="3" width="24" />
        </div>
      </div>
    </SkeletonGroup>
  ),
  parameters: {
    docs: {
      description: {
        story: "Card com imagem, título, texto e autor — replicando layout real enquanto carrega.",
      },
    },
  },
}

export const TableRows: Story = {
  render: () => (
    <SkeletonGroup labels={{ loading: "Carregando usuários…" }}>
      <div className="grid grid-cols-[1fr_1fr_80px] gap-4 border-b bg-muted/30 px-4 py-2 text-xs font-medium text-muted-foreground">
        <span>Nome</span>
        <span>E-mail</span>
        <span>Plano</span>
      </div>
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: skeleton rows have no stable id
          key={i}
          className="grid grid-cols-[1fr_1fr_80px] items-center gap-4 border-b px-4 py-3 last:border-b-0"
        >
          <div className="flex items-center gap-2">
            <Skeleton width="6" height="6" />
            <Skeleton height="4" width="24" />
          </div>
          <Skeleton height="4" width="40" />
          <Skeleton height="5" width="12" />
        </div>
      ))}
    </SkeletonGroup>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Esqueleto de tabela com 4 linhas — ideal para data tables enquanto carregam. Os 12 blocos ficam escondidos do leitor de tela; o `SkeletonGroup` em volta diz "Carregando usuários…" uma vez.',
      },
    },
  },
}

export const ListItems: Story = {
  render: () => (
    <SkeletonGroup>
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: skeleton rows have no stable id
          key={i}
          className="flex items-center gap-3 rounded-md border p-3"
        >
          <Skeleton width="10" height="10" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton height="4" width="3/4" />
            <Skeleton height="3" width="1/2" />
          </div>
          <Skeleton width="6" height="6" />
        </div>
      ))}
    </SkeletonGroup>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Lista vertical de itens (thumbnail + label + descrição + ação à direita). Comum em feeds e inbox.",
      },
    },
  },
}

export const Variants: Story = {
  render: () => (
    <SkeletonGroup>
      <div className="flex w-96 flex-col gap-4">
        <Skeleton variant="title" />
        <Skeleton variant="text" lines={3} />
        <div className="flex items-center gap-3">
          <Skeleton variant="avatar" />
          <Skeleton variant="control" />
        </div>
        <Skeleton variant="button" />
        <Skeleton variant="block" />
      </div>
    </SkeletonGroup>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`variant` dá o tamanho pelo papel: `title`, `text` (com `lines`), `avatar`, `control`, `button`, `block`. `width`/`height` ficam para o que foge disso.",
      },
    },
  },
}

export const ComponentsLoading: Story = {
  render: () => (
    <div className="flex w-96 flex-col gap-4">
      <SkeletonGroup>
        <div className="flex items-center gap-3">
          <Avatar alt="Cliente" fallback="AS" loading />
          <div className="flex min-w-0 flex-col">
            <Typography weight="semibold" loading>
              Ana Souza
            </Typography>
            <Typography variant="caption" loading>
              Cliente desde 2024
            </Typography>
          </div>
          <Badge loading>Aprovado</Badge>
        </div>
      </SkeletonGroup>
      <LibraryCard title="Leads do mês" loading>
        <p>42</p>
      </LibraryCard>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          '`loading` em `Avatar`, `Typography`, `Badge` e `Card`: cada um desenha o próprio esqueleto, do tamanho certo. O `Card` mantém o título e diz "Carregando…" uma vez; os outros vão dentro de um `SkeletonGroup`.',
      },
    },
  },
}
