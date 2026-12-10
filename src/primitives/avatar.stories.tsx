import type { Meta, StoryObj } from "@storybook/react-vite"
import { CrownIcon, UserIcon } from "lucide-react"

import { DEFAULT_ALLOWED_RESOURCE_PROTOCOLS } from "@/lib/url"
import { Avatar } from "./avatar"
import { Badge } from "./badge"
import { Inline } from "./inline"
import { Stack } from "./stack"
import { Typography } from "./typography"

// A 100×200 portrait in three bands (green, blue, red), so a squashed or a
// cropped photo is told apart at a glance and in tests/e2e/primitives.spec.ts.
const PORTRAIT = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="200"><rect width="100" height="50" fill="#16a34a"/><rect y="50" width="100" height="100" fill="#2563eb"/><rect y="150" width="100" height="50" fill="#dc2626"/></svg>',
)}`

const meta: Meta<typeof Avatar> = {
  title: "Primitives/Avatar",
  component: Avatar,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: [
          "Avatar redondo com imagem ou fallback (iniciais/ícone).",
          "",
          "**API:**",
          "- `src` — URL da imagem. Quando ausente ou inválida, renderiza `fallback`.",
          '- `alt` — obrigatório: é o nome do avatar inteiro (`role="img"`), com foto ou com fallback.',
          "- `fallback` — `string` (iniciais) ou `ReactNode` (ícone, qualquer JSX).",
          "- `size` — `xs` 24px · `sm` 32px · `md` 40px (padrão) · `lg` 48px · `xl` 64px. As iniciais acompanham (`35cqi`).",
          '- `allowedProtocols` — protocolos aceitos no `src`, padrão `http:` e `https:`. A lista substitui a padrão: para aceitar também `data:`, passe `[...DEFAULT_ALLOWED_RESOURCE_PROTOCOLS, "data:"]`.',
          "- Não há `className` / `style` — tamanho e formato vêm de `size`.",
          "",
          "**Exemplo:**",
          "```tsx",
          'import { Avatar } from "@amfernandesinc/ui"',
          "",
          '<Avatar src="https://github.com/shadcn.png" alt="@shadcn" fallback="CN" size="lg" />',
          "```",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    src: { control: "text", description: "URL da imagem do avatar." },
    alt: { control: "text", description: "Texto alternativo (obrigatório)." },
    fallback: { control: "text", description: "Conteúdo exibido quando src ausente/erro." },
    size: {
      control: "inline-radio",
      options: ["xs", "sm", "md", "lg", "xl"],
      description: "Diâmetro fechado: 24 / 32 / 40 / 48 / 64px.",
      table: {
        type: { summary: '"xs" | "sm" | "md" | "lg" | "xl"' },
        defaultValue: { summary: '"md"' },
      },
    },
  },
}
export default meta
type Story = StoryObj<typeof Avatar>

export const Default: Story = {
  args: { src: "https://github.com/shadcn.png", alt: "@shadcn", fallback: "CN" },
}

export const Fallback: Story = {
  args: { alt: "João Dias", fallback: "JD" },
}

export const FallbackIcon: Story = {
  args: { alt: "Anônimo", fallback: <UserIcon /> },
}

export const InvalidSrc: Story = {
  args: { src: "https://invalid.example/missing.png", alt: "Quebrado", fallback: "??" },
  parameters: {
    docs: {
      description: { story: "Quando o `src` falha, Radix mostra o `fallback` automaticamente." },
    },
  },
}

export const WithStatus: Story = {
  render: () => (
    <Inline gap="sm">
      <Avatar src="https://github.com/shadcn.png" alt="Ana Souza" fallback={<UserIcon />} />
      <Stack gap="xs" align="start">
        <Typography weight="medium">Ana Souza</Typography>
        <Badge variant="success" dot>
          Online
        </Badge>
      </Stack>
    </Inline>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "O status vai em texto, ao lado do nome (`Badge dot`), e não como um ponto sobre a foto: a cor sozinha não diz o status (WCAG 1.4.1), e o leitor de tela lê a palavra.",
      },
    },
  },
}

export const Sizes: Story = {
  render: () => (
    <Inline>
      <Avatar alt="Ana Souza" fallback="AS" size="xs" />
      <Avatar alt="Ana Souza" fallback="AS" size="sm" />
      <Avatar alt="Ana Souza" fallback="AS" size="md" />
      <Avatar alt="Ana Souza" fallback="AS" size="lg" />
      <Avatar alt="Ana Souza" fallback="AS" size="xl" />
    </Inline>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`size` na escala fechada (`xs`→`xl`). As iniciais acompanham (35% da largura: 14px no padrão de 40px).",
      },
    },
  },
}

export const PortraitPhoto: Story = {
  render: () => (
    <Avatar
      src={PORTRAIT}
      alt="Foto em retrato"
      fallback="FR"
      allowedProtocols={[...DEFAULT_ALLOWED_RESOURCE_PROTOCOLS, "data:"]}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Uma foto que não é quadrada (100×200) é recortada no centro, sem deformar (`object-cover`). Para aceitar `data:` além de http e https, some à lista padrão: `[...DEFAULT_ALLOWED_RESOURCE_PROTOCOLS, "data:"]`.',
      },
    },
  },
}

export const IconFallbacks: Story = {
  render: () => (
    <Inline>
      <Avatar alt="Usuário" fallback={<UserIcon />} />
      <Avatar alt="Premium" fallback={<CrownIcon />} />
    </Inline>
  ),
}
