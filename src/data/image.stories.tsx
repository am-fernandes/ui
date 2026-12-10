import type { Meta, StoryObj } from "@storybook/react-vite"

import { Image } from "./image"

const meta = {
  title: "Data/Image",
  component: Image,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: [
          'Componente de imagem otimizado: lazy-load nativo, placeholder configurável, estado "sem imagem" e `alt` obrigatório.',
          "",
          "**Props principais:**",
          "- `src` — URL da imagem. Vazio, `null` ou `undefined` = sem imagem: mostra o `fallback` como estado normal, não como erro (imóvel sem foto).",
          "- `alt` — texto alternativo (obrigatório por acessibilidade). Continua com o leitor de tela quando a imagem falha, é recusada ou não existe: o fallback recebe esse nome.",
          "- `aspectRatio` — proporção numa escala fechada: `'1:1'`, `'4:3'`, `'3:2'`, `'16:9'`, `'3:4'`, `'9:16'`. Reserva o espaço e evita layout shift.",
          "- `placeholder` — `'skeleton'` (default, usa `<Skeleton>` do DS), `'blur'` ou `'none'`. `'blur'` mostra `blurDataURL` (uma miniatura `data:image/…`) borrada até a imagem chegar; sem `blurDataURL`, é só um bloco `bg-muted`.",
          "- `objectFit` — como a imagem preenche o wrapper: `'cover'` (default), `'contain'`, `'fill'`, `'none'`, `'scale-down'`.",
          "- `rounded` — borda arredondada: `'none'` (default), `'sm'`, `'md'`, `'lg'`, `'full'` (para avatares).",
          "- `loading` — `'lazy'` (default) ou `'eager'`. Mapeia direto para o atributo nativo do `<img>`.",
          '- `fallback` — o que aparece no lugar da imagem sem `src`, com endereço recusado ou com erro de carga. Padrão: ícone + texto de `labels` (`empty` "Sem imagem", `error` "Falha ao carregar imagem"); o texto some em caixas com menos de 8rem.',
          '- `allowedProtocols` — **substitui** a lista padrão (`http:`, `https:`): `["data:"]` aceita só data URI. Para acrescentar, espalhe a padrão: `[...DEFAULT_ALLOWED_RESOURCE_PROTOCOLS, "data:"]`.',
          "- Uma imagem que já estava carregada quando o React montou (SSR com cache) aparece direto, sem ficar transparente.",
          "",
          "**Exemplo de uso:**",
          "",
          "```tsx",
          'import { Image } from "@amfernandesinc/ui"',
          "",
          "<Image",
          '  src="https://example.com/foto.jpg"',
          '  alt="Workspace com laptop e caderno"',
          '  aspectRatio="16:9"',
          '  rounded="md"',
          "/>",
          "```",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    src: {
      control: "text",
      description: "URL da imagem.",
      table: { type: { summary: "string" } },
    },
    alt: {
      control: "text",
      description: "Texto alternativo. Obrigatório por acessibilidade.",
      table: { type: { summary: "string" } },
    },
    aspectRatio: {
      control: "select",
      options: ["1:1", "4:3", "3:2", "16:9", "3:4", "9:16"],
      description: "Proporção, numa escala fechada. Reserva espaço e evita layout shift.",
      table: { type: { summary: "AspectRatio" } },
    },
    placeholder: {
      control: "inline-radio",
      options: ["skeleton", "blur", "none"],
      description: "Placeholder exibido enquanto a imagem carrega.",
      table: {
        type: { summary: "'blur' | 'skeleton' | 'none'" },
        defaultValue: { summary: "'skeleton'" },
      },
    },
    objectFit: {
      control: "inline-radio",
      options: ["cover", "contain", "fill", "none", "scale-down"],
      description: "Como a imagem preenche o wrapper.",
      table: {
        type: { summary: "'cover' | 'contain' | 'fill' | 'none' | 'scale-down'" },
        defaultValue: { summary: "'cover'" },
      },
    },
    rounded: {
      control: "inline-radio",
      options: ["none", "sm", "md", "lg", "full"],
      description: "Borda arredondada. `'full'` para avatares circulares.",
      table: {
        type: { summary: "'none' | 'sm' | 'md' | 'lg' | 'full'" },
        defaultValue: { summary: "'none'" },
      },
    },
    loading: {
      control: "inline-radio",
      options: ["lazy", "eager"],
      description: "Estratégia de carregamento nativa do `<img>`.",
      table: {
        type: { summary: "'lazy' | 'eager'" },
        defaultValue: { summary: "'lazy'" },
      },
    },
    onLoad: { control: false, table: { category: "Eventos" } },
    onError: { control: false, table: { category: "Eventos" } },
  },
} satisfies Meta<typeof Image>

export default meta
type Story = StoryObj<typeof meta>

const SAMPLE = "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800"
const AVATAR = "https://github.com/shadcn.png"
const BROKEN = "https://example.com/does-not-exist.png"
// 8×6 px version of SAMPLE, the size a server would inline for the blur.
const SAMPLE_BLUR =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAGCAIAAABxZ0isAAAAgElEQVR42gXBoREEIRAEQAJ7deoUCjUKsYWiVqBGndhCriAAAiAAAiAAgvruQPw6noF3Ii6kDRzkixIoT5d3SJySlmBLPlKu1EB9u8ahaSqW5q3laL3aAhk70yAm82LZrIftkoGWumFYnlaW1W3tGK99gY7ueXiZXpe37Tz+Xe9/e3tF8fXwD98AAAAASUVORK5CYII="

export const Default: Story = {
  args: { src: SAMPLE, alt: "Workspace com laptop e caderno" },
  render: (args) => (
    <div className="w-[320px]">
      <Image {...args} />
    </div>
  ),
}

export const WithAspectRatio: Story = {
  args: { src: SAMPLE, alt: "Workspace com laptop e caderno", aspectRatio: "16:9" },
  render: (args) => (
    <div className="w-[480px]">
      <Image {...args} />
    </div>
  ),
}

export const Rounded: Story = {
  args: { src: AVATAR, alt: "Avatar do usuário", rounded: "full" },
  render: () => (
    <div className="flex items-center gap-4">
      <Image src={AVATAR} alt="Avatar do usuário" rounded="full" />
      <div className="w-[200px]">
        <Image src={SAMPLE} alt="Workspace" aspectRatio="1:1" rounded="lg" />
      </div>
    </div>
  ),
}

export const Skeleton: Story = {
  args: {
    src: SAMPLE,
    alt: "Workspace com laptop e caderno",
    aspectRatio: "4:3",
    placeholder: "skeleton",
  },
  render: (args) => (
    <div className="w-[400px]">
      <Image {...args} />
    </div>
  ),
}

export const Blur: Story = {
  args: {
    src: SAMPLE,
    alt: "Workspace com laptop e caderno",
    aspectRatio: "4:3",
    placeholder: "blur",
  },
  render: (args) => (
    <div className="w-[400px]">
      <Image {...args} />
    </div>
  ),
}

export const BlurPreview: Story = {
  name: "Blur (blurDataURL)",
  args: {
    src: SAMPLE,
    alt: "Workspace com laptop e caderno",
    aspectRatio: "4:3",
    placeholder: "blur",
    blurDataURL: SAMPLE_BLUR,
  },
  render: (args) => (
    <div className="w-[400px]">
      <Image {...args} />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Com `blurDataURL`, a miniatura borrada ocupa o lugar até a foto chegar. Gere a miniatura no servidor (8 a 16 px de largura).",
      },
    },
  },
}

export const NoImage: Story = {
  args: { src: null, alt: "Fachada do imóvel", aspectRatio: "4:3" },
  render: (args) => (
    <div className="flex items-start gap-4">
      <div className="w-[240px]">
        <Image {...args} rounded="md" />
      </div>
      <div className="w-[64px]">
        <Image {...args} aspectRatio="1:1" rounded="full" />
      </div>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Sem `src` é um estado normal, não um erro: ícone e "Sem imagem". Em caixas estreitas (avatar) fica só o ícone. O leitor de tela lê o `alt`.',
      },
    },
  },
}

export const CustomFallback: Story = {
  args: {
    src: null,
    alt: "Ana Souza",
    aspectRatio: "1:1",
    rounded: "full",
    fallback: (
      <span className="flex size-full items-center justify-center bg-primary text-sm font-semibold text-primary-foreground">
        AS
      </span>
    ),
  },
  render: (args) => (
    <div className="w-[64px]">
      <Image {...args} />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: "`fallback` troca o conteúdo padrão: aqui as iniciais do lead.",
      },
    },
  },
}

export const ErrorState: Story = {
  args: { src: BROKEN, alt: "Imagem inválida", aspectRatio: "4:3" },
  render: (args) => (
    <div className="w-[400px]">
      <Image {...args} />
    </div>
  ),
}
