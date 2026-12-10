import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, userEvent, waitFor, within } from "@storybook/test"
import {
  Bell,
  Bold,
  Copy,
  Download,
  Italic,
  Pencil,
  Plus,
  Settings,
  Trash2,
  Underline,
} from "lucide-react"

import * as React from "react"

import { frame } from "../../.storybook/frame"
import { List } from "../data/list"
import { Button } from "./button"
import { ButtonGroup } from "./button-group"
import { IconButton } from "./icon-button"
import { Inline } from "./inline"
import { Stack } from "./stack"
import { Typography } from "./typography"

const meta = {
  title: "Primitives/IconButton",
  component: IconButton,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: [
          "Botão quadrado só com ícone.",
          "",
          "- `label` é obrigatório: vira o nome acessível e o tooltip (desligue com `tooltip={false}`).",
          "- `tooltipSide` — lado do tooltip (`top`/`right`/`bottom`/`left`).",
          "- Mesmas cores do `Button` (`variant`), mas o padrão é `ghost`.",
          "- `size`: `sm` (32px), `md` (40px, a altura do `Button`) e `lg` (44px, alvo de toque).",
          '- Nasce com `type="button"`, para não enviar o formulário em que estiver.',
          "- `disabled` e `loading` usam `aria-disabled`, nunca o `disabled` nativo: o botão continua na ordem do Tab e com o tooltip, e ignora o clique e o teclado.",
          '- `labels` — texto do leitor de tela em `loading` (padrão `"Carregando…"` via `defaultButtonLabels`).',
          "- Não há `className` / `style` / `asChild`.",
        ].join("\n"),
      },
    },
  },
  args: {
    icon: <Pencil />,
    label: "Editar",
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["default", "secondary", "outline", "ghost", "destructive"],
      description: "Mesmas cores do `Button`; o padrão é `ghost`.",
      table: {
        type: { summary: "'default' | 'secondary' | 'outline' | 'ghost' | 'destructive'" },
        defaultValue: { summary: "'ghost'" },
      },
    },
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg"],
      description: "Lado do quadrado: 32, 40 ou 44px, a altura do controle.",
      table: {
        type: { summary: "'sm' | 'md' | 'lg'" },
        defaultValue: { summary: "'md'" },
      },
    },
    disabled: {
      control: "boolean",
      description: "Fica `aria-disabled`, fora da ativação, mas continua no Tab e com tooltip.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } },
    },
    loading: {
      control: "boolean",
      description: "Spinner no lugar do ícone; mantém o foco e ignora a ativação.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } },
    },
    tooltip: {
      control: "boolean",
      description: "Mostra `label` como tooltip no hover e no foco. Padrão `true`.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "true" } },
    },
    tooltipSide: {
      control: "select",
      options: ["top", "right", "bottom", "left"],
      description: "Lado do tooltip.",
      table: { type: { summary: "'top' | 'right' | 'bottom' | 'left'" } },
    },
    label: {
      control: "text",
      description: "Nome acessível e texto do tooltip. Obrigatório.",
      table: { type: { summary: "string" } },
    },
    icon: {
      control: false,
      description: "O ícone (elemento).",
      table: { type: { summary: "ReactNode" } },
    },
    labels: {
      control: false,
      description: "Texto do leitor de tela em `loading`.",
      table: { type: { summary: "Partial<ButtonLabels>" } },
    },
    onClick: { control: false, description: "Handler de clique.", table: { category: "Eventos" } },
  },
} satisfies Meta<typeof IconButton>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const button = canvas.getByRole("button", { name: "Editar" })
    await userEvent.tab()
    await expect(button).toHaveFocus()
    // The tooltip renders in a portal outside the story root.
    await waitFor(() =>
      expect(within(document.body).getByRole("tooltip")).toHaveTextContent("Editar"),
    )
    await userEvent.tab()
  },
}

export const Variants: Story = {
  render: () => (
    <Inline>
      <IconButton icon={<Plus />} label="Novo" variant="default" />
      <IconButton icon={<Copy />} label="Duplicar" variant="secondary" />
      <IconButton icon={<Download />} label="Baixar" variant="outline" />
      <IconButton icon={<Settings />} label="Configurações" variant="ghost" />
      <IconButton icon={<Trash2 />} label="Excluir" variant="destructive" />
    </Inline>
  ),
}

export const Sizes: Story = {
  render: () => (
    <Inline>
      <IconButton icon={<Bell />} label="Notificações (sm)" size="sm" variant="outline" />
      <IconButton icon={<Bell />} label="Notificações (md)" size="md" variant="outline" />
      <IconButton icon={<Bell />} label="Notificações (lg)" size="lg" variant="outline" />
    </Inline>
  ),
}

export const Loading: Story = {
  args: { icon: <Download />, label: "Baixar relatório", loading: true, variant: "outline" },
  parameters: {
    docs: {
      description: {
        story:
          "Com `loading` um spinner entra no lugar do ícone. O botão mantém o foco e ignora cliques (`aria-busy`, `aria-disabled`), e o início é anunciado ao leitor de tela.",
      },
    },
  },
}

export const Disabled: Story = {
  args: { icon: <Trash2 />, label: "Excluir", disabled: true, variant: "destructive" },
  parameters: {
    docs: {
      description: {
        story:
          "Um IconButton desabilitado nunca recebe o `disabled` nativo: fica `aria-disabled`. Assim o Tab continua chegando nele e o tooltip continua dizendo o que ele é, e o clique e o teclado são ignorados.",
      },
    },
  },
}

function RowActionsExample() {
  const [last, setLast] = React.useState("nenhuma")
  return (
    <Stack gap="sm">
      <List
        aria-label="Propostas"
        density="compact"
        items={[
          {
            id: "1042",
            title: "Proposta nº 1042 · aprovada",
            meta: (
              <ButtonGroup width="fit" aria-label="Ações da proposta">
                <IconButton
                  icon={<Pencil />}
                  label="Editar proposta"
                  size="sm"
                  onClick={() => setLast("editar")}
                />
                <IconButton
                  icon={<Trash2 />}
                  label="Excluir proposta"
                  size="sm"
                  disabled
                  onClick={() => setLast("excluir")}
                />
              </ButtonGroup>
            ),
          },
        ]}
      />
      <output data-testid="last-action">
        <Typography as="span">Última ação: {last}</Typography>
      </output>
    </Stack>
  )
}

export const RowActions: Story = {
  decorators: [frame({ width: 384 })],
  render: () => <RowActionsExample />,
  parameters: {
    docs: {
      description: {
        story:
          "Ações de uma linha de tabela. A proposta aprovada não pode ser excluída: o botão fica esmaecido e não faz nada, mas quem passa o mouse ou chega pelo Tab ainda lê “Excluir proposta” e sabe que a ação existe e está indisponível.",
      },
    },
  },
}

export const WithoutTooltip: Story = {
  args: { tooltip: false },
  parameters: {
    docs: {
      description: {
        story:
          "Sem tooltip quando o contexto já explica o ícone (ex.: dentro de um campo). O `label` continua sendo o nome acessível.",
      },
    },
  },
}

export const Toolbar: Story = {
  render: () => (
    <ButtonGroup width="fit" aria-label="Formatação">
      <IconButton icon={<Bold />} label="Negrito" size="sm" />
      <IconButton icon={<Italic />} label="Itálico" size="sm" />
      <IconButton icon={<Underline />} label="Sublinhado" size="sm" />
    </ButtonGroup>
  ),
}

export const TightRow: Story = {
  decorators: [frame({ width: 224 })],
  render: () => (
    <List
      aria-label="Propostas"
      density="compact"
      items={[
        {
          id: "1042",
          title: "Proposta comercial nº 1042 — Torre B, unidade 1204",
          meta: (
            <ButtonGroup width="fit" aria-label="Ações da proposta">
              <IconButton icon={<Pencil />} label="Editar proposta" variant="outline" />
              <IconButton icon={<Trash2 />} label="Excluir proposta" />
            </ButtonGroup>
          ),
        },
      ]}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Numa linha apertada quem cede é o texto, que trunca. O IconButton continua quadrado.",
      },
    },
  },
}

export const NextToButton: Story = {
  render: () => (
    <Inline>
      <Button>Salvar proposta</Button>
      <IconButton icon={<Copy />} label="Duplicar proposta" variant="outline" />
    </Inline>
  ),
  parameters: {
    docs: {
      description: {
        story: "No tamanho `md` (padrão), o IconButton tem a mesma altura do `Button`.",
      },
    },
  },
}
