import type { Meta, StoryObj } from "@storybook/react-vite"

import { frame } from "../../.storybook/frame"
import { Card as LibraryCard } from "../data/card"
import { Table } from "../data/table"
import { skeletonSizes } from "./_internal/skeleton-sizes"
import { Avatar } from "./avatar"
import { Badge } from "./badge"
import { Inline } from "./inline"
import { Skeleton, SkeletonGroup, SkeletonText } from "./skeleton"
import { Stack } from "./stack"
import { Typography } from "./typography"

const meta: Meta<typeof Skeleton> = {
  title: "Primitives/Skeleton",
  component: Skeleton,
  subcomponents: { SkeletonGroup, SkeletonText },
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
          "- `variant` — o que o bloco representa, no tamanho da lib: `text` (uma linha de texto), `title`, `avatar` (círculo de 40px), `control` (um campo, 40px), `button` ou `block` (gráfico, imagem, 160px).",
          '- `lines` — com `variant="text"`, quantas linhas; a última sai mais curta, como o fim de um parágrafo.',
          "- `width` / `height` — escala fechada (`3`…`96`, frações, `full`); sobrescrevem o tamanho da `variant`.",
          '- `shape` — `rect` (padrão) ou `circle` (padrão com `variant="avatar"`).',
          "",
          "**Junto com o `Skeleton`** (as props de cada um estão na tabela abaixo):",
          '- `SkeletonGroup` — um `role="status"` por área; `labels.loading` (pt-BR).',
          "- `SkeletonText` — barra na largura do texto futuro (dentro de `Typography`).",
          "- Não há `className` / `style` — o conjunto se arruma com `Stack` e `Inline`.",
          "",
          "**Exemplo:**",
          "",
          "```tsx",
          'import { Inline, Skeleton, SkeletonGroup, Stack } from "@amfernandesinc/ui"',
          "",
          '<SkeletonGroup labels={{ loading: "Carregando contatos…" }}>',
          '  <Inline gap="md">',
          '    <Skeleton variant="avatar" />',
          '    <Stack gap="sm">',
          '      <Skeleton height="4" width="48" />',
          '      <Skeleton height="4" width="32" />',
          "    </Stack>",
          "  </Inline>",
          "</SkeletonGroup>",
          "```",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    variant: {
      control: "select",
      options: ["text", "title", "avatar", "control", "button", "block"],
      description: "O que o bloco representa, no tamanho da lib. `width`/`height` o sobrescrevem.",
      table: {
        type: { summary: '"text" | "title" | "avatar" | "control" | "button" | "block"' },
      },
    },
    lines: {
      control: "number",
      description: 'Com `variant="text"`, quantas linhas; a última sai mais curta.',
      table: { type: { summary: "number" }, defaultValue: { summary: "1" } },
    },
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
  decorators: [frame({ width: 320 })],
  render: () => (
    <SkeletonGroup>
      <Stack gap="sm">
        <Skeleton height="5" width="32" />
        <Skeleton height="4" width="full" />
        <Skeleton height="4" width="full" />
        <Skeleton height="4" width="2/3" />
      </Stack>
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
          "`SkeletonText`: o próprio texto, escondido (não transparente), sobre o fundo do skeleton. A barra tem a largura do texto e quebra onde ele quebraria, sem largura à mão. É um `<span>`, então cabe dentro de `<p>`, título, rótulo e botão; use dentro do mesmo elemento do texto real (a mesma variante de `Typography`).",
      },
    },
  },
}

export const AvatarRow: Story = {
  render: () => (
    <SkeletonGroup>
      <Inline gap="md">
        <Skeleton variant="avatar" />
        <Stack gap="sm">
          <Skeleton height="4" width="48" />
          <Skeleton height="4" width="32" />
        </Stack>
      </Inline>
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
      <Stack>
        <Skeleton height="32" width="full" />
        <Skeleton height="5" width="3/4" />
        <Skeleton height="4" width="full" />
        <Skeleton height="4" width="3/4" />
        <Inline>
          <Skeleton width="8" height="8" />
          <Skeleton height="3" width="24" />
        </Inline>
      </Stack>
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
      <Table
        aria-label="Usuários"
        columns={[
          {
            header: "Nome",
            cell: () => (
              <Inline>
                <Skeleton width="6" height="6" />
                <Skeleton height="4" width="24" />
              </Inline>
            ),
          },
          { header: "E-mail", cell: () => <Skeleton height="4" width="40" /> },
          { header: "Plano", cell: () => <Skeleton height="5" width="12" /> },
        ]}
        rows={["1", "2", "3", "4"]}
        getRowId={(row) => row}
      />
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
      <Stack gap="sm">
        {Array.from({ length: 3 }).map((_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: skeleton rows have no stable id
          <LibraryCard key={i} padding="compact">
            <Inline align="between">
              <Inline>
                <Skeleton width="10" height="10" />
                <Stack gap="sm">
                  <Skeleton height="4" width="48" />
                  <Skeleton height="3" width="32" />
                </Stack>
              </Inline>
              <Skeleton width="6" height="6" />
            </Inline>
          </LibraryCard>
        ))}
      </Stack>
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
  decorators: [frame({ width: 384 })],
  render: () => (
    <SkeletonGroup>
      <Stack>
        <Skeleton variant="title" />
        <Skeleton variant="text" lines={3} />
        <Skeleton variant="avatar" />
        <Skeleton variant="control" />
        <Skeleton variant="button" />
        <Skeleton variant="block" />
      </Stack>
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
  decorators: [frame({ width: 384 })],
  render: () => (
    <Stack>
      <SkeletonGroup>
        <Inline>
          <Avatar alt="Cliente" fallback="AS" loading />
          <Stack gap="xs">
            <Typography weight="semibold" loading>
              Ana Souza
            </Typography>
            <Typography variant="caption" loading>
              Cliente desde 2024
            </Typography>
          </Stack>
          <Badge loading>Aprovado</Badge>
        </Inline>
      </SkeletonGroup>
      <LibraryCard title="Leads do mês" loading>
        <Typography>42</Typography>
      </LibraryCard>
    </Stack>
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
