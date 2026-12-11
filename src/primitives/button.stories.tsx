import type { Meta, StoryObj } from "@storybook/react-vite"
import { ArrowRightIcon, DownloadIcon, PlusIcon, SearchIcon, Trash2Icon } from "lucide-react"
import { useState } from "react"
import { expect, fn, userEvent, within } from "storybook/test"

import { frame } from "../../.storybook/frame"
import { Table } from "../data/table"
import { Button } from "./button"
import { ButtonGroup } from "./button-group"
import { IconButton } from "./icon-button"
import { Inline } from "./inline"
import { Input } from "./input"
import { Stack } from "./stack"
import { Typography } from "./typography"

const meta: Meta<typeof Button> = {
  title: "Primitives/Button",
  component: Button,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: [
          "Botão base do design system. 6 variantes, 3 tamanhos, estados (`loading`, `disabled`) e link via `href`. Para um botão quadrado só de ícone use o `IconButton`.",
          "",
          "**Agrupar ações:** vários botões no rodapé, toolbar ou grid → use `ButtonGroup` (`align` / `orientation`) em vez de `ml-auto`, `justify-self-start` ou `flex gap-2`. Ver **Primitives / ButtonGroup** (inclui a discussão Polaris / Braid).",
          "",
          "**API:**",
          "- `variant` — `default | destructive | outline | secondary | ghost | link`.",
          "- `size` — `sm` (32px), `md` (40px, padrão) ou `lg` (44px). É a altura da caixa inteira, igual à de um `Input`, `IconButton` ou `Toggle` do mesmo tamanho.",
          "- `children` — o rótulo, só texto (ou números, como em `Cliques: {n}`).",
          "- `icon` — ícone ao lado do rótulo (ex.: `<PlusIcon />` do `lucide-react`), com tamanho, espaço e `aria-hidden` da lib.",
          '- `iconPosition` — `start` (padrão) ou `end`, para "Continuar →" e gatilhos de menu.',
          "- `width` — `fit` (padrão) abraça o rótulo; `full` ocupa a largura do container (`w-full min-w-0`), sem `flex-1`.",
          "- `truncate` — uma linha só com reticências; o texto completo aparece no tooltip da lib quando está cortado. Botões nunca quebram em várias linhas.",
          "- `loading` — spinner no lugar do rótulo, sem mudar a largura; o botão mantém o foco, ignora cliques e é anunciado como ocupado.",
          '- `labels` — textos para o leitor de tela (`loading`: "Carregando…").',
          "- `disabled` — desabilita o botão.",
          "- `href` — o botão vira link (`<a>`, ou o `Link` do roteador com o `renderLink` do `UIProvider`). Não existe `asChild` nem `className`.",
          '- `type` — `"button"` por padrão: dentro de um `<form>` o botão não envia nada. Use `type="submit"` no botão que envia.',
          "- Do `<button>`, aceita só uma lista fechada: os atributos globais (`id`, `aria-*`, `data-*`, eventos `on*` como `onClick`) e os de formulário (`name`, `value`, `form*`); com `href`, também `target` e `rel`.",
          "",
          "**Exemplo:**",
          "",
          "```tsx",
          'import { Button } from "@amfernandesinc/ui"',
          "",
          '<Button variant="default">Confirmar</Button>',
          '<Button variant="outline" onClick={handleCancel}>Cancelar</Button>',
          '<Button type="submit" loading={isSaving}>Salvar</Button>',
          '<Button href="/docs">Docs</Button>',
          '<Button width="full" truncate>Enviar proposta comercial para análise</Button>',
          "```",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["default", "destructive", "outline", "secondary", "ghost", "link"],
      description: "Estilo visual.",
      table: {
        type: {
          summary: "'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'",
        },
        defaultValue: { summary: "'default'" },
      },
    },
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg"],
      description: "Altura da caixa, borda incluída: 32, 40 ou 44px.",
      table: {
        type: { summary: "'sm' | 'md' | 'lg'" },
        defaultValue: { summary: "'md'" },
      },
    },
    loading: {
      control: "boolean",
      description:
        "Spinner no lugar do rótulo, com a mesma largura. O botão mantém o foco e ignora cliques (`aria-disabled`, `aria-busy`).",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } },
    },
    disabled: {
      control: "boolean",
      description: "Desabilita o botão.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } },
    },
    type: {
      control: "inline-radio",
      options: ["button", "submit", "reset"],
      description:
        'Tipo nativo do botão. O padrão é `"button"`, que não envia o formulário em que estiver.',
      table: {
        type: { summary: "'button' | 'submit' | 'reset'" },
        defaultValue: { summary: "'button'" },
      },
    },
    children: {
      control: "text",
      description: "Rótulo: só texto ou números. O ícone vai em `icon`.",
      table: { type: { summary: "ButtonText" } },
    },
    width: {
      control: "select",
      options: ["fit", "full"],
      description: "fit abraça o rótulo. full ocupa a largura do container, sem flex-1.",
      table: { type: { summary: '"fit" | "full"' }, defaultValue: { summary: "fit" } },
    },
    truncate: {
      control: "boolean",
      description:
        "Uma linha só com reticências. O texto completo vai no tooltip da lib quando está cortado.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } },
    },
    href: {
      control: "text",
      description: "Quando definido, o botão renderiza como link.",
      table: { type: { summary: "string" } },
    },
    onClick: {
      control: false,
      description: "Handler de clique.",
      table: { category: "Eventos", type: { summary: "(e: MouseEvent) => void" } },
    },
  },
}
export default meta
type Story = StoryObj<typeof Button>

export const Default: Story = {
  args: { children: "Button", onClick: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const button = canvas.getByRole("button", { name: "Button" })
    await expect(button).toBeEnabled()
    await userEvent.click(button)
    await expect(args.onClick).toHaveBeenCalledOnce()
  },
}

export const Destructive: Story = {
  args: { variant: "destructive", children: "Excluir" },
}

export const Outline: Story = {
  args: { variant: "outline", children: "Cancelar" },
}

export const Secondary: Story = {
  args: { variant: "secondary", children: "Secundário" },
}

export const Ghost: Story = {
  args: { variant: "ghost", children: "Ghost" },
}

export const Link: Story = {
  args: { variant: "link", children: "Saiba mais" },
}

export const AllVariants: Story = {
  render: () => (
    <Inline>
      <Button variant="default">default</Button>
      <Button variant="destructive">destructive</Button>
      <Button variant="outline">outline</Button>
      <Button variant="secondary">secondary</Button>
      <Button variant="ghost">ghost</Button>
      <Button variant="link">link</Button>
    </Inline>
  ),
  parameters: {
    docs: { description: { story: "Galeria com as 6 variantes lado a lado." } },
  },
}

export const Sizes: Story = {
  render: () => (
    <Inline>
      <Button size="sm">sm · 32px</Button>
      <Button size="md">md · 40px</Button>
      <Button size="lg">lg · 44px</Button>
      <Button size="sm" variant="outline">
        sm · 32px
      </Button>
      <Button size="md" variant="outline">
        md · 40px
      </Button>
      <Button size="lg" variant="outline">
        lg · 44px
      </Button>
    </Inline>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`size` define a altura da caixa inteira. Com ou sem borda, o botão de um tamanho mede o mesmo e fica alinhado com os campos desse tamanho (veja Primitives/Control Size).",
      },
    },
  },
}

const LONG_LABEL = "Enviar proposta comercial para análise"

export const LongLabel: Story = {
  decorators: [frame({ width: 176 })],
  render: () => (
    <Stack data-testid="narrow">
      <Button variant="outline" width="full" truncate>
        {LONG_LABEL}
      </Button>
    </Stack>
  ),
  parameters: {
    docs: {
      description: {
        story: [
          'O rótulo de um botão fica numa linha só: a altura é a do controle e não cresce. Rótulo curto é a regra. Quando o texto pode ser maior que o espaço, use `width="full"` com `truncate` — o texto completo aparece no tooltip da lib quando está cortado.',
        ].join("\n"),
      },
    },
  },
}

export const WithIcons: Story = {
  render: () => (
    <Inline>
      <Button icon={<PlusIcon />}>Adicionar</Button>
      <Button variant="outline" icon={<DownloadIcon />}>
        Baixar
      </Button>
      <Button icon={<ArrowRightIcon />} iconPosition="end">
        Continuar
      </Button>
      <Button variant="destructive" icon={<Trash2Icon />}>
        Excluir
      </Button>
      <IconButton icon={<SearchIcon />} label="Buscar" variant="default" />
    </Inline>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'O ícone vai em `icon`, não nos `children` (que são só texto); a lib cuida do tamanho, do espaço e do `aria-hidden`. `iconPosition="end"` põe o ícone depois do rótulo. Use `lucide-react`. Só o ícone, sem texto: `IconButton`, que exige o nome acessível.',
      },
    },
  },
}

export const Loading: Story = {
  args: { loading: true, children: "Salvar proposta", onClick: fn() },
  parameters: {
    docs: {
      description: {
        story:
          'Com `loading` um spinner fica no lugar do rótulo, que continua ocupando o seu espaço (a largura não muda) e sendo o nome acessível. O botão não é desabilitado de verdade: fica `aria-disabled` e `aria-busy`, mantém o foco e ignora o clique. Não troque o texto para "Salvando...": ele não aparece. Para o leitor de tela, o início é anunciado com `labels.loading` ("Carregando…").',
      },
    },
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const button = canvas.getByRole("button", { name: "Salvar proposta" })
    await expect(button).toHaveAttribute("aria-disabled", "true")
    await expect(button).toHaveAttribute("aria-busy", "true")
    await expect(button).not.toHaveAttribute("disabled")
    // A click on a loading button must not fire onClick
    await userEvent.click(button)
    await expect(args.onClick).not.toHaveBeenCalled()
  },
}

function PendingSubmitExample() {
  const [saving, setSaving] = useState(false)
  const [submits, setSubmits] = useState(0)
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        setSubmits((count) => count + 1)
        setSaving(true)
      }}
    >
      <Stack>
        <Input label="Nome da proposta" defaultValue="Torre B · 1204" />
        <ButtonGroup>
          <Button type="submit" loading={saving}>
            Salvar proposta
          </Button>
          <Button variant="outline" onClick={() => setSaving(false)}>
            Concluir envio
          </Button>
        </ButtonGroup>
        <output data-testid="submits">
          <Typography as="span">Envios: {submits}</Typography>
        </output>
      </Stack>
    </form>
  )
}

export const LoadingOnSubmit: Story = {
  decorators: [frame({ width: 320 })],
  render: () => <PendingSubmitExample />,
  parameters: {
    docs: {
      description: {
        story:
          'Enquanto `loading`, o botão continua com o foco e com a mesma largura, é anunciado como ocupado e ignora clique, Enter e o Enter dado num campo do formulário: o envio não se repete. Aqui o envio fica pendente até "Concluir envio".',
      },
    },
  },
}

export const LoadingVariants: Story = {
  render: () => (
    <Inline>
      <Button loading>default</Button>
      <Button loading variant="destructive">
        destructive
      </Button>
      <Button loading variant="outline">
        outline
      </Button>
      <Button loading variant="secondary">
        secondary
      </Button>
      <Button loading variant="ghost">
        ghost
      </Button>
    </Inline>
  ),
  parameters: {
    docs: { description: { story: "Spinner combinado com cada variant." } },
  },
}

export const Disabled: Story = {
  args: { disabled: true, children: "Indisponível", onClick: fn() },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const button = canvas.getByRole("button", { name: "Indisponível" })
    await expect(button).toBeDisabled()
    await userEvent.click(button, { pointerEventsCheck: 0 })
    await expect(args.onClick).not.toHaveBeenCalled()
  },
}

export const AllStates: Story = {
  render: () => {
    const variants = ["default", "destructive", "outline", "secondary", "ghost", "link"] as const
    return (
      <Table
        aria-label="Variantes e estados do botão"
        density="compact"
        columns={[
          { header: "variant", cell: (v) => <Typography mono>{v}</Typography> },
          { header: "normal", cell: (v) => <Button variant={v}>Action</Button> },
          {
            header: "disabled",
            cell: (v) => (
              <Button variant={v} disabled>
                Action
              </Button>
            ),
          },
          {
            header: "loading",
            cell: (v) => (
              <Button variant={v} loading>
                Action
              </Button>
            ),
          },
        ]}
        rows={[...variants]}
        getRowId={(v) => v}
      />
    )
  },
  parameters: {
    layout: "padded",
    docs: {
      description: {
        story: "Matriz `variant × estado` — útil para auditoria visual de todos os cenários.",
      },
    },
  },
}

export const Href: Story = {
  render: () => (
    <Inline>
      <Button href="https://am-fernandes.com.br" target="_blank" rel="noreferrer">
        Link externo
      </Button>
      <Button href="/docs" variant="outline">
        Ir para docs
      </Button>
      <Button href="#relatorio" variant="outline" disabled>
        Relatório indisponível
      </Button>
    </Inline>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`href` faz o botão renderizar como `<a>`. Para o `Link` do roteador, use o `renderLink` do `UIProvider`. Com `disabled` ou `loading`, o link perde o `href`, recebe `aria-disabled` e `data-disabled`, fica esmaecido, continua alcançável pelo teclado e o clique não navega nem chama os handlers.",
      },
    },
  },
}

function FormExample() {
  const [log, setLog] = useState<string[]>([])
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        setLog((current) => [...current, "enviado"])
      }}
    >
      <Stack align="start">
        <ButtonGroup>
          <Button variant="outline" onClick={() => setLog((current) => [...current, "cancelado"])}>
            Cancelar
          </Button>
          <Button type="submit">Salvar</Button>
        </ButtonGroup>
        <output data-testid="log">
          <Typography as="span">{log.length ? log.join(", ") : "nada ainda"}</Typography>
        </output>
      </Stack>
    </form>
  )
}

export const InForm: Story = {
  render: () => <FormExample />,
  parameters: {
    docs: {
      description: {
        story:
          'O `Button` nasce com `type="button"`: dentro de um `<form>`, "Cancelar" só dispara o próprio `onClick`. Quem envia o formulário recebe `type="submit"`.',
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("button", { name: "Cancelar" }))
    await expect(canvas.getByTestId("log")).toHaveTextContent("cancelado")
    await expect(canvas.getByTestId("log")).not.toHaveTextContent("enviado")
    await userEvent.click(canvas.getByRole("button", { name: "Salvar" }))
    await expect(canvas.getByTestId("log")).toHaveTextContent("cancelado, enviado")
  },
}

export const Controlled: Story = {
  render: () => {
    const [count, setCount] = useState(0)
    return (
      <Stack align="center">
        <Button onClick={() => setCount((n) => n + 1)} icon={<PlusIcon />}>
          Cliques: {count}
        </Button>
        <Button variant="ghost" onClick={() => setCount(0)}>
          Resetar
        </Button>
      </Stack>
    )
  },
  parameters: {
    docs: {
      description: { story: "Exemplo com `onClick` controlando estado externo via `useState`." },
    },
  },
}
