import type { Meta, StoryObj } from "@storybook/react-vite"
import { useRef, useState } from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { List } from "../data/list"
import { Button } from "../primitives/button"
import { ButtonGroup } from "../primitives/button-group"
import { Input } from "../primitives/input"
import { Stack } from "../primitives/stack"
import { Textarea } from "../primitives/textarea"
import { Typography } from "../primitives/typography"
import { AlertDialog } from "./alert-dialog"
import { Dialog } from "./dialog"

const meta: Meta<typeof AlertDialog> = {
  title: "Overlays/AlertDialog",
  component: AlertDialog,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: [
          'Modal de confirmação: excluir, cancelar um contrato (`tone="destructive"`), mas também publicar ou enviar (`tone="default"`, o padrão). Sempre tem dois botões (`Cancelar` + ação principal) e não fecha em clique fora — é intencional, garante decisão consciente.',
          "",
          "**Props principais:**",
          "- `trigger?: ReactNode` — elemento que abre o modal. Omita para uso controlado.",
          "- `title: ReactNode` — título obrigatório (a11y).",
          "- `description?: ReactNode` — texto secundário.",
          "- `children?: ReactNode` — body adicional (renderiza entre description e botões).",
          "- `onConfirm: () => void | Promise` — handler do botão principal. Com Promise, o diálogo espera: botão com spinner, fecha quando ela resolve e continua aberto se ela rejeitar.",
          "- `onCancel?: () => void` — chamado em `Cancelar` e no Esc.",
          "- `confirmLabel?: string` — default `'Confirmar'`.",
          "- `cancelLabel?: string` — default `'Cancelar'`.",
          "- `tone?: 'default' | 'destructive'` — o que a confirmação faz: `destructive` (excluir, cancelar contrato) pinta o botão de vermelho. Nunca `ghost` nem `link`.",
          "- `open` / `onOpenChange` — controlled mode.",
          "",
          "**Exemplo:**",
          "",
          "```tsx",
          'import { AlertDialog, Button } from "@amfernandesinc/ui"',
          "",
          "<AlertDialog",
          '  trigger={<Button variant="destructive">Excluir</Button>}',
          '  title="Excluir documento?"',
          '  description="Esta ação não pode ser desfeita."',
          '  confirmLabel="Excluir"',
          '  tone="destructive"',
          "  onConfirm={() => handleDelete()}",
          "/>",
          "```",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    title: { control: "text" },
    description: { control: "text" },
    confirmLabel: { control: "text" },
    cancelLabel: { control: "text" },
    tone: {
      control: "inline-radio",
      options: ["default", "destructive"],
    },
    open: { control: "boolean" },
  },
}
export default meta
type Story = StoryObj<typeof AlertDialog>

export const Default: Story = {
  args: {
    trigger: <Button variant="destructive">Excluir documento</Button>,
    title: "Excluir documento?",
    description: "Esta ação não pode ser desfeita. Tem certeza?",
    confirmLabel: "Excluir",
    cancelLabel: "Cancelar",
    tone: "destructive",
    onConfirm: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const trigger = canvas.getByRole("button", { name: "Excluir documento" })
    await userEvent.click(trigger)
    const body = within(document.body)
    await waitFor(() => expect(body.getByRole("alertdialog")).toBeInTheDocument())
    const confirm = body.getByRole("button", { name: "Excluir" })
    await userEvent.click(confirm)
    await expect(args.onConfirm).toHaveBeenCalled()
  },
}

export const NonDestructive: Story = {
  args: {
    trigger: <Button>Publicar versão</Button>,
    title: "Publicar nova versão?",
    description: "Os usuários receberão a atualização imediatamente.",
    confirmLabel: "Publicar",
    tone: "default",
    onConfirm: () => console.log("published"),
  },
  parameters: {
    docs: {
      description: {
        story:
          'Use `tone="default"` (o padrão) para confirmações não-destrutivas (publicar, enviar, ativar).',
      },
    },
  },
}

export const ConfirmOnce: Story = {
  render: () => {
    const [sent, setSent] = useState(0)
    const [cancelled, setCancelled] = useState(0)
    return (
      <Stack align="start">
        <AlertDialog
          trigger={<Button>Aprovar proposta</Button>}
          title="Aprovar a proposta #1042?"
          description="O comprador é avisado por e-mail."
          confirmLabel="Aprovar"
          onConfirm={() => setSent((n) => n + 1)}
          onCancel={() => setCancelled((n) => n + 1)}
        />
        <Typography tone="muted" data-testid="confirm-count">
          Aprovações enviadas: {sent}
        </Typography>
        <Typography tone="muted" data-testid="cancel-count">
          Cancelamentos: {cancelled}
        </Typography>
      </Stack>
    )
  },
  parameters: {
    docs: {
      description: {
        story:
          "Um clique duplo em “Aprovar” confirma uma vez só: enquanto o diálogo fecha, os botões não respondem mais.",
      },
    },
  },
}

export const AsyncConfirm: Story = {
  render: () => {
    const attempts = useRef(0)
    const [requests, setRequests] = useState(0)
    const [approved, setApproved] = useState(0)
    const [error, setError] = useState<string | null>(null)
    // A slow server that fails the first time.
    const approve = () =>
      new Promise<void>((resolve, reject) => {
        attempts.current += 1
        const attempt = attempts.current
        setRequests(attempt)
        setError(null)
        setTimeout(() => {
          if (attempt === 1) {
            setError("O servidor não respondeu. Tente de novo.")
            reject(new Error("timeout"))
          } else {
            setApproved((n) => n + 1)
            resolve()
          }
        }, 2000)
      })
    return (
      <Stack align="start">
        <AlertDialog
          trigger={<Button>Aprovar proposta</Button>}
          title="Aprovar a proposta #1042?"
          description="O comprador é avisado por e-mail."
          confirmLabel="Aprovar"
          onConfirm={approve}
        >
          {error ? (
            <Typography role="alert" tone="destructive">
              {error}
            </Typography>
          ) : null}
        </AlertDialog>
        <Typography tone="muted" data-testid="request-count">
          Pedidos enviados: {requests}
        </Typography>
        <Typography tone="muted" data-testid="approved-count">
          Aprovações concluídas: {approved}
        </Typography>
      </Stack>
    )
  },
  parameters: {
    docs: {
      description: {
        story:
          "`onConfirm` que devolve uma Promise: o botão mostra o spinner e o diálogo espera. Aqui o servidor falha na primeira vez: o diálogo continua aberto com o erro no corpo e “Aprovar” tenta de novo. Enquanto o pedido corre, os dois botões e o Esc não fazem nada.",
      },
    },
  },
}

export const ControlledOpen: Story = {
  render: () => {
    const [open, setOpen] = useState(false)
    return (
      <Stack align="start">
        <Button variant="outline" onClick={() => setOpen(true)}>
          Abrir programaticamente
        </Button>
        <Typography tone="muted">open = {String(open)}</Typography>
        <AlertDialog
          open={open}
          onOpenChange={setOpen}
          title="Confirmar logout?"
          description="Você precisará fazer login novamente."
          confirmLabel="Sair"
          onConfirm={() => {
            console.log("logged out")
            setOpen(false)
          }}
        />
      </Stack>
    )
  },
  parameters: {
    docs: {
      description: {
        story: "Modo controlled via `open` + `onOpenChange`.",
      },
    },
  },
}

export const WithBody: Story = {
  render: () => (
    <AlertDialog
      trigger={<Button variant="destructive">Cancelar assinatura</Button>}
      title="Cancelar assinatura?"
      description="Conte-nos o motivo (opcional)."
      confirmLabel="Confirmar cancelamento"
      tone="destructive"
      onConfirm={() => console.log("subscription canceled")}
    >
      <Textarea label="Motivo (opcional)" placeholder="Por que está cancelando?" autoResize />
    </AlertDialog>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`children` renderiza acima dos botões — útil para coletar contexto extra antes da decisão.",
      },
    },
  },
}

export const LongBody: Story = {
  render: () => (
    <AlertDialog
      trigger={<Button variant="outline">Arquivar 40 propostas</Button>}
      title="Arquivar 40 propostas?"
      description="As propostas abaixo saem da fila de atendimento."
      confirmLabel="Arquivar"
      onConfirm={() => console.log("archived")}
    >
      <List
        aria-label="Propostas"
        density="compact"
        items={Array.from({ length: 40 }, (_, i) => ({
          id: String(1000 + i),
          title: `Proposta #${1000 + i}`,
          meta: `Unidade ${101 + i}`,
        }))}
      />
    </AlertDialog>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Conteúdo mais alto que a tela: o corpo rola e os botões “Cancelar” e a ação continuam à vista.",
      },
    },
  },
}

export const OverDialog: Story = {
  render: () => {
    const [editing, setEditing] = useState(false)
    const [confirming, setConfirming] = useState(false)
    return (
      <>
        <Button onClick={() => setEditing(true)}>Editar proposta</Button>
        <Dialog
          open={editing}
          onOpenChange={setEditing}
          title="Editar proposta"
          description="Há alterações que ainda não foram salvas."
          footer={
            <ButtonGroup aria-label="Ações">
              <Button variant="outline" onClick={() => setConfirming(true)}>
                Descartar
              </Button>
              <Button onClick={() => setEditing(false)}>Salvar</Button>
            </ButtonGroup>
          }
        >
          <Input label="Cliente" defaultValue="Ana Souza" />
        </Dialog>
        <AlertDialog
          open={confirming}
          onOpenChange={setConfirming}
          title="Descartar alterações?"
          description="O que foi digitado na proposta se perde."
          confirmLabel="Descartar"
          tone="destructive"
          onConfirm={() => setEditing(false)}
        />
      </>
    )
  },
  parameters: {
    docs: {
      description: {
        story:
          "Um `AlertDialog` aberto sobre um `Dialog`: o fundo dele escurece também o diálogo de baixo, para ficar claro qual dos dois espera a resposta.",
      },
    },
  },
}
