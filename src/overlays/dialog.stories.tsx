import type { Meta, StoryObj } from "@storybook/react-vite"
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import { useState } from "react"
import { expect, userEvent, waitFor, within } from "storybook/test"

import { frame } from "../../.storybook/frame"
import { List } from "../data/list"
import { FormLayout } from "../forms/form-layout"
import { Button } from "../primitives/button"
import { ButtonGroup } from "../primitives/button-group"
import { IconButton } from "../primitives/icon-button"
import { Inline } from "../primitives/inline"
import { Input } from "../primitives/input"
import { Stack } from "../primitives/stack"
import { Typography } from "../primitives/typography"
import { Dialog } from "./dialog"
import { DropdownMenu } from "./dropdown-menu"

const meta: Meta<typeof Dialog> = {
  title: "Overlays/Dialog",
  component: Dialog,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: [
          "Modal centralizado para edição, formulários ou confirmações genéricas. Diferente do `AlertDialog`, o `Dialog` é dismissível por padrão (Escape, clique fora, botão X).",
          "",
          "**Props principais:**",
          "- `trigger?: ReactNode` — elemento que abre o modal.",
          "- `title: ReactNode` — obrigatório (a11y).",
          "- `description?: ReactNode` — texto secundário.",
          "- `children?: ReactNode` — body.",
          '- `primaryAction` / `secondaryAction` — as ações como dados: a lib desenha os botões à direita do rodapé, mostra o spinner enquanto a Promise corre e fecha o modal. Com `form: "id"`, a principal envia o `<form>` do corpo e o seu `onSubmit` decide. A secundária sem `onClick` é o Cancelar.',
          "- `footer?: ReactNode | ({ close }) => ReactNode` — rodapé livre, para o caso raro que não é um par de ações. Prefira `primaryAction` / `secondaryAction`.",
          "- `size?: 'sm' | 'md' | 'lg' | 'xl'` — largura máxima. Default `'md'`.",
          "- `padding?: 'default' | 'compact' | 'none'` — espaço interno, a mesma escala do `Card`: 24px, 16px (`compact`, confirmação curta ou formulário denso) ou nada (`none`, conteúdo edge-to-edge: mapa, tabela).",
          "- `dismissible?: boolean` — quando `false`, Escape/click fora não fecham e o X some. Default `true`.",
          "- `hideCloseButton?: boolean` — esconde o X mas mantém Escape/click fora.",
          "- `closeLabel?: string` — `aria-label` do X. Default `'Fechar'`.",
          "- `open` / `onOpenChange` — controlled mode.",
          "- `contentProps` — `id` / `data-*` / `aria-*` / handlers no painel (sem `className` / `style`).",
          "- Não há `className` / `style`.",
          "",
          "**Exemplo:**",
          "",
          "```tsx",
          'import { Dialog, Button, FormLayout, Input } from "@amfernandesinc/ui"',
          "",
          "<Dialog",
          "  open={open}",
          "  onOpenChange={setOpen}",
          "  trigger={<Button>Editar perfil</Button>}",
          '  title="Editar perfil"',
          '  description="Atualize seu nome e e-mail."',
          '  primaryAction={{ label: "Salvar", form: "perfil" }}',
          '  secondaryAction={{ label: "Cancelar" }}',
          ">",
          "  {/* salvar envia os dados e fecha com setOpen(false) */}",
          '  <form id="perfil" onSubmit={salvar}>',
          "    <FormLayout>",
          '      <Input label="Nome" />',
          "    </FormLayout>",
          "  </form>",
          "</Dialog>",
          "```",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    title: { control: "text" },
    description: { control: "text" },
    size: { control: "inline-radio", options: ["sm", "md", "lg", "xl"] },
    padding: {
      control: "inline-radio",
      options: ["default", "compact", "none"],
      description: "Padding do corpo.",
      table: {
        type: { summary: '"default" | "compact" | "none"' },
        defaultValue: { summary: '"default"' },
      },
    },
    dismissible: { control: "boolean" },
    hideCloseButton: { control: "boolean" },
    closeLabel: { control: "text" },
    open: { control: "boolean" },
  },
}
export default meta
type Story = StoryObj<typeof Dialog>

export const Default: Story = {
  args: {
    trigger: <Button>Abrir dialog</Button>,
    title: "Editar perfil",
    description: "Atualize suas informações pessoais.",
    children: (
      <FormLayout>
        <Input label="Nome" placeholder="João da Silva" />
        <Input label="E-mail" type="email" placeholder="joao@exemplo.com" />
      </FormLayout>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const trigger = canvas.getByRole("button", { name: "Abrir dialog" })
    await userEvent.click(trigger)
    // Dialog renders in a portal, query the whole document
    const body = within(document.body)
    await waitFor(() => expect(body.getByRole("dialog")).toBeInTheDocument())
    await expect(body.getByText("Editar perfil")).toBeInTheDocument()
    // Escape closes
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(body.queryByRole("dialog")).not.toBeInTheDocument())
  },
}

const archiveFields = [
  "Motivo",
  "Detalhe",
  "Responsável",
  "Retorno em",
  "Observação",
  "Origem",
  "Canal",
  "Etapa",
]

export const CompactPadding: Story = {
  args: {
    trigger: <Button>Abrir dialog</Button>,
    title: "Arquivar lead",
    description: "O lead sai da lista, mas o histórico fica.",
    padding: "compact",
    size: "sm",
    children: (
      <FormLayout>
        {archiveFields.map((label) => (
          <Input key={label} label={label} />
        ))}
      </FormLayout>
    ),
    primaryAction: { label: "Arquivar" },
    secondaryAction: { label: "Cancelar" },
  },
  // The body that scrolls stays inside the border: it takes back the 16px of
  // the compact padding, not the default 24px.
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Abrir dialog" }))
    const dialog = await within(document.body).findByRole("dialog", { name: "Arquivar lead" })
    const body = dialog.querySelector('[data-slot="dialog-body"]') as HTMLElement
    await waitFor(() => {
      const panel = dialog.getBoundingClientRect()
      const box = body.getBoundingClientRect()
      expect(box.left).toBeGreaterThanOrEqual(panel.left)
      expect(box.right).toBeLessThanOrEqual(panel.right)
      // Up to the border (1px): the scrollbar sits at the edge of the dialog.
      expect(panel.right - box.right).toBeLessThanOrEqual(1)
    })
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(within(document.body).queryByRole("dialog")).not.toBeInTheDocument())
  },
}

export const WithFooter: Story = {
  args: {
    trigger: <Button>Editar com footer</Button>,
    title: "Editar perfil",
    description: "Clique em Salvar para confirmar.",
    children: (
      <form id="perfil" onSubmit={(event) => event.preventDefault()}>
        <FormLayout>
          <Input label="Nome" placeholder="João da Silva" />
        </FormLayout>
      </form>
    ),
    footer: ({ close }) => (
      <ButtonGroup align="end" aria-label="Ações do formulário">
        <Button variant="outline" onClick={close}>
          Cancelar
        </Button>
        <Button type="submit" form="perfil">
          Salvar
        </Button>
      </ButtonGroup>
    ),
  },
  parameters: {
    docs: {
      description: {
        story:
          '`footer` como função recebe `close`, para o "Cancelar" de um diálogo não controlado. Para um par de ações como este, prefira `primaryAction` / `secondaryAction` (veja Actions As Data).',
      },
    },
  },
}

export const Sizes: Story = {
  render: () => (
    <Inline>
      <Dialog
        trigger={<Button variant="outline">sm</Button>}
        title="Small"
        description="max-w-sm"
        size="sm"
      >
        <Typography>Modal pequeno.</Typography>
      </Dialog>
      <Dialog
        trigger={<Button variant="outline">md</Button>}
        title="Medium (default)"
        description="max-w-lg"
        size="md"
      >
        <Typography>Modal médio.</Typography>
      </Dialog>
      <Dialog
        trigger={<Button variant="outline">lg</Button>}
        title="Large"
        description="max-w-2xl"
        size="lg"
      >
        <Typography>Modal grande.</Typography>
      </Dialog>
      <Dialog
        trigger={<Button variant="outline">xl</Button>}
        title="Extra Large"
        description="max-w-4xl"
        size="xl"
      >
        <Typography>Modal extra grande.</Typography>
      </Dialog>
    </Inline>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Tamanhos: `sm` (`max-w-sm`), `md` (`max-w-lg`), `lg` (`max-w-2xl`), `xl` (`max-w-4xl`).",
      },
    },
  },
}

export const LongTitle: Story = {
  args: {
    trigger: <Button>Transferir proposta</Button>,
    size: "sm",
    title: "Transferir a proposta #1042 do Residencial Jardim das Acácias para outro corretor?",
    description: "O novo corretor recebe o histórico e os anexos.",
    children: <Input label="Corretor" placeholder="Nome ou CRECI" />,
  },
  parameters: {
    docs: {
      description: {
        story:
          "Título que quebra em duas linhas: as linhas têm a entrelinha do texto (acentos não encostam) e o X fica alinhado à primeira.",
      },
    },
  },
}

export const HideClose: Story = {
  args: {
    trigger: <Button>Abrir sem X</Button>,
    title: "Sem botão X",
    description: "Escape e clique fora ainda fecham — só o botão visual está oculto.",
    hideCloseButton: true,
    children: <Typography>Pressione Escape para fechar.</Typography>,
  },
  parameters: {
    docs: {
      description: {
        story:
          "Com `hideCloseButton`, apenas o ícone X é removido — Escape e click fora seguem funcionando.",
      },
    },
  },
}

export const NonDismissible: Story = {
  args: {
    trigger: <Button>Abrir não-dismissível</Button>,
    title: "Confirmação obrigatória",
    description: "Escape e clique fora foram bloqueados. Use os botões do footer para concluir.",
    dismissible: false,
    children: (
      <Typography>
        Modal forçado — útil para fluxos que exigem decisão explícita (aceite de termos, primeiro
        setup, sessão expirada). O X também some automaticamente.
      </Typography>
    ),
    primaryAction: { label: "Entendi" },
  },
  parameters: {
    docs: {
      description: {
        story:
          "`dismissible={false}` bloqueia Escape, clique no overlay e remove o botão X. O modal só fecha pelas ações do rodapé: aqui, o `primaryAction` “Entendi” (ou por `open`/`onOpenChange`).",
      },
    },
  },
}

export const CustomCloseLabel: Story = {
  args: {
    trigger: <Button>Nome do X</Button>,
    title: "Nome do botão de fechar",
    description: "O `aria-label` do X (por padrão “Fechar”) foi trocado para “Fechar sem salvar”.",
    closeLabel: "Fechar sem salvar",
    children: <Typography>Inspecione o botão de fechar.</Typography>,
  },
}

export const ControlledOpen: Story = {
  render: () => {
    const [open, setOpen] = useState(false)
    return (
      <Stack>
        <Button onClick={() => setOpen(true)}>Abrir programaticamente</Button>
        <Typography tone="muted">open = {String(open)}</Typography>
        <Dialog
          open={open}
          onOpenChange={setOpen}
          title="Dialog controlado"
          description="Estado gerenciado externamente."
          footer={<Button onClick={() => setOpen(false)}>Fechar</Button>}
        >
          <Typography>Você pode integrar com router, store global, etc.</Typography>
        </Dialog>
      </Stack>
    )
  },
  parameters: {
    docs: {
      description: {
        story:
          "Modo controlled via `open` + `onOpenChange`. Sem `trigger`, ao fechar o foco volta para o elemento que o tinha quando o diálogo abriu (aqui, o botão).",
      },
    },
  },
}

export const OpenedFromMenu: Story = {
  decorators: [frame({ width: 384, maxWidth: "100%" })],
  render: () => {
    const [editing, setEditing] = useState(false)
    return (
      <>
        <List
          aria-label="Propostas"
          density="compact"
          items={[
            {
              id: "1042",
              title: "Proposta #1042",
              description: "Ana Souza · R$ 412.000,00",
              meta: (
                <DropdownMenu
                  trigger={
                    <IconButton icon={<MoreHorizontal />} label="Ações da proposta" size="sm" />
                  }
                  align="end"
                  items={[
                    { label: "Editar", icon: Pencil, onSelect: () => setEditing(true) },
                    { label: "Excluir", icon: Trash2, variant: "destructive" },
                  ]}
                />
              ),
            },
          ]}
        />
        <Dialog
          open={editing}
          onOpenChange={setEditing}
          title="Editar proposta #1042"
          description="Altere os dados e salve."
          footer={
            <ButtonGroup aria-label="Ações">
              <Button variant="outline" onClick={() => setEditing(false)}>
                Cancelar
              </Button>
              <Button onClick={() => setEditing(false)}>Salvar</Button>
            </ButtonGroup>
          }
        >
          <Input label="Cliente" defaultValue="Ana Souza" />
        </Dialog>
      </>
    )
  },
  parameters: {
    docs: {
      description: {
        story:
          "O “…” de uma linha de tabela: o item do menu abre o diálogo por estado (`open`). O item some com o menu, então, ao fechar, o foco volta para o gatilho do menu.",
      },
    },
  },
}

export const LongContent: Story = {
  args: {
    trigger: <Button>Conteúdo longo</Button>,
    title: "Termos de uso",
    description: "Role para baixo para ver mais.",
    size: "lg",
    children: (
      <Stack>
        {Array.from({ length: 12 }).map((_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: static story content
          <Typography key={i}>
            <strong>Cláusula {i + 1}.</strong> Lorem ipsum dolor sit amet, consectetur adipiscing
            elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad
            minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo
            consequat.
          </Typography>
        ))}
      </Stack>
    ),
    footer: ({ close }) => (
      <ButtonGroup aria-label="Ações">
        <Button variant="outline" onClick={close}>
          Cancelar
        </Button>
        <Button>Aceitar</Button>
      </ButtonGroup>
    ),
  },
  // Opened, so the axe pass checks it: a body that scrolls has to be
  // reachable by keyboard (scrollable-region-focusable).
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Conteúdo longo" }))
    const dialog = await within(document.body).findByRole("dialog", { name: "Termos de uso" })
    const body = dialog.querySelector('[data-slot="dialog-body"]') as HTMLElement
    // Only text in it: the body itself is the stop before the footer.
    await waitFor(() => expect(body).toHaveAttribute("tabindex", "0"))
    await expect(within(dialog).getByRole("button", { name: "Cancelar" })).toHaveFocus()
    await userEvent.tab({ shift: true })
    await expect(body).toHaveFocus()
  },
  parameters: {
    docs: {
      description: {
        story:
          "O diálogo nunca passa da altura da tela: título e descrição ficam no topo, o rodapé fica embaixo e só o corpo rola. Não é preciso `max-h-*` nem `overflow-y-auto` no `children`. Só com texto, o próprio corpo entra no Tab, e as setas e o Page Down rolam o texto.",
      },
    },
  },
}

const proposalFields = [
  "Nome completo",
  "CPF",
  "RG",
  "Data de nascimento",
  "Estado civil",
  "Profissão",
  "Renda mensal",
  "E-mail",
  "Telefone",
  "CEP",
  "Logradouro",
  "Número",
  "Complemento",
  "Bairro",
  "Cidade",
  "UF",
  "Empreendimento",
  "Unidade",
  "Valor da proposta",
  "Entrada",
  "Parcelas",
  "Banco",
  "Corretor",
  "Observações",
]

export const LongForm: Story = {
  args: {
    trigger: <Button>Formulário longo</Button>,
    title: "Nova proposta",
    description: "Preencha os dados do comprador e da unidade.",
    children: (
      <form id="proposta" onSubmit={(e) => e.preventDefault()}>
        <FormLayout>
          {proposalFields.map((label) => (
            <Input key={label} label={label} />
          ))}
          <Button type="button" variant="outline">
            Adicionar comprador
          </Button>
        </FormLayout>
      </form>
    ),
    footer: ({ close }) => (
      <ButtonGroup aria-label="Ações da proposta">
        <Button variant="outline" onClick={close}>
          Cancelar
        </Button>
        <Button type="submit" form="proposta">
          Salvar
        </Button>
      </ButtonGroup>
    ),
  },
  parameters: {
    docs: {
      description: {
        story:
          'Formulário com 24 campos: num notebook ou num celular o corpo rola e “Salvar” continua à vista. O `form` fica no corpo e o botão do rodapé o envia por `form="id"`.',
      },
    },
  },
}

export const ActionsAsData: Story = {
  render: () => (
    <Dialog
      trigger={<Button>Aprovar proposta</Button>}
      title="Aprovar proposta 12?"
      description="O cliente recebe o contrato por e-mail."
      primaryAction={{
        label: "Aprovar",
        onClick: () => new Promise((resolve) => setTimeout(resolve, 1200)),
      }}
      secondaryAction={{ label: "Cancelar" }}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`primaryAction` e `secondaryAction` como dados: a lib desenha os botões na ordem certa, mostra o spinner enquanto a Promise corre e fecha quando ela resolve. A secundária sem `onClick` é o Cancelar.",
      },
    },
  },
}
