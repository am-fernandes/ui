import type { Meta, StoryObj } from "@storybook/react"
import { useState } from "react"

import { Button } from "../primitives/button"
import { Inline } from "../primitives/inline"
import { Input } from "../primitives/input"
import { Stack } from "../primitives/stack"
import { Typography } from "../primitives/typography"
import { Dialog } from "./dialog"
import { Toaster, toast } from "./sonner"

type PlaygroundArgs = {
  richColors: boolean
  closeButton: boolean
  duration: number
  expand: boolean
  visibleToasts: number
  message: string
  variant: "default" | "success" | "error" | "warning" | "info"
  description: string
}

const meta: Meta<typeof Toaster> = {
  title: "Overlays/Sonner",
  component: Toaster,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: [
          "Container global de toasts. Monte **um único** `<Toaster />` (ou use `<UIProvider>`) no root da app; dispare via `toast()`, `toast.success()`, `toast.error()`, `toast.warning()` ou `toast.info()` em qualquer lugar.",
          "",
          "**Props principais (`Toaster`):**",
          "- `richColors: boolean` — pinta o toast com o fundo forte do status (sucesso, erro, alerta, informação). Sem ele, o toast é neutro e só o ícone leva a cor.",
          "- `closeButton: boolean` — botão de fechar (“Fechar notificação”) em cada toast. Default `true`.",
          "- `labels` — `{ region, close }`, os textos lidos pelo leitor de tela. Default “Notificações” e “Fechar notificação”.",
          "- `expand: boolean` — expande toasts por padrão (sem hover).",
          "- `duration: number` — duração padrão em ms dos toasts que não são erro.",
          "- `visibleToasts: number` — quantos toasts aparecem ao mesmo tempo.",
          "",
          "Posição (`bottom-right`), ícones, cores, raio, estilo dos botões e z-index são da lib: não há `position`, `icon`, `richColors` por toast, `toastOptions`, `className` nem `style`. A mensagem e a descrição são texto; a ação é `{ label, onClick }`.",
          "",
          "**API imperativa (`toast`):**",
          "- `toast(message, options?)` — toast neutro.",
          "- `toast.success/error/warning/info/loading(message, options?)` — variantes semânticas. O erro fica na tela até ser fechado (os outros saem em 4s); passe `duration` para mudar.",
          "- `toast.promise(promise, { loading, success, error })` — atrela o toast a uma `Promise`. O erro também fica até ser fechado.",
          "- `options.description`, `options.action`, `options.duration` etc. para refinar — sem `className`/`style`/`classNames`.",
          "",
          "**Exemplo de uso:**",
          "",
          "```tsx",
          'import { Toaster, toast, Button, UIProvider } from "@amfernandesinc/ui"',
          "",
          "// preferível: um UIProvider na raiz",
          "<UIProvider>",
          "  <App />",
          "</UIProvider>",
          "",
          "// ou só o Toaster",
          "<Toaster />",
          "",
          '<Button onClick={() => toast.success("Salvo com sucesso!")}>',
          "  Disparar toast",
          "</Button>",
          "```",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    richColors: {
      control: "boolean",
      description:
        "Fundo forte do status por variante (`success`, `error` etc.). Sem ele, só o ícone leva a cor.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } },
    },
    closeButton: {
      control: "boolean",
      description: "Mostra botão `X` em cada toast.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "true" } },
    },
    duration: {
      control: { type: "number", min: 0, step: 500 },
      description: "Duração padrão em ms dos toasts que não são erro.",
      table: { type: { summary: "number" } },
    },
    expand: {
      control: "boolean",
      description: "Expande os toasts empilhados sem precisa passar o mouse.",
      table: { type: { summary: "boolean" }, defaultValue: { summary: "false" } },
    },
    visibleToasts: {
      control: { type: "number", min: 1 },
      description: "Quantos toasts aparecem ao mesmo tempo.",
      table: { type: { summary: "number" } },
    },
    labels: {
      control: false,
      description: "Textos lidos pelo leitor de tela (`region`, `close`).",
      table: { type: { summary: "Partial<ToasterLabels>" } },
    },
  },
}

export default meta

type Story = StoryObj<PlaygroundArgs>

export const Playground: Story = {
  args: {
    richColors: false,
    closeButton: true,
    duration: 4000,
    expand: false,
    visibleToasts: 3,
    message: "Salvo com sucesso!",
    variant: "success",
    description: "",
  },
  argTypes: {
    message: {
      control: "text",
      description: "Texto principal do toast.",
      table: { type: { summary: "string" } },
    },
    variant: {
      control: "inline-radio",
      options: ["default", "success", "error", "warning", "info"],
      description: "Função do `toast` a chamar.",
      table: {
        type: { summary: "'default' | 'success' | 'error' | 'warning' | 'info'" },
        defaultValue: { summary: "'default'" },
      },
    },
    description: {
      control: "text",
      description: "Texto secundário (passado em `options.description`). Vazio = sem descrição.",
      table: { type: { summary: "string" } },
    },
  },
  render: (args) => {
    const {
      richColors,
      closeButton,
      duration,
      expand,
      visibleToasts,
      message,
      variant,
      description,
    } = args
    function fire() {
      const opts = description ? { description } : undefined
      switch (variant) {
        case "success":
          toast.success(message, opts)
          break
        case "error":
          toast.error(message, opts)
          break
        case "warning":
          toast.warning(message, opts)
          break
        case "info":
          toast.info(message, opts)
          break
        default:
          toast(message, opts)
      }
    }
    return (
      <>
        <Toaster
          richColors={richColors}
          closeButton={closeButton}
          duration={duration}
          expand={expand}
          visibleToasts={visibleToasts}
        />
        <Button onClick={fire}>Disparar toast</Button>
      </>
    )
  },
}

export const Default: Story = {
  render: () => (
    <>
      <Toaster />
      <Button onClick={() => toast.success("Salvo com sucesso!")}>Disparar toast</Button>
    </>
  ),
}

export const WithDescription: Story = {
  render: () => (
    <>
      <Toaster />
      <Inline>
        <Button
          onClick={() =>
            toast.success("Proposta salva", {
              description: "O comprador foi avisado por e-mail.",
            })
          }
        >
          Disparar sucesso
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            toast.error("Não foi possível salvar", {
              description: "Confira a conexão e tente de novo.",
            })
          }
        >
          Disparar erro
        </Button>
      </Inline>
    </>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`description` é o texto de apoio, na cor de `--muted-foreground` nos dois temas. Troque o tema na barra do Storybook para conferir.",
      },
    },
  },
}

export const WithAction: Story = {
  render: () => {
    const [undone, setUndone] = useState(0)
    return (
      <>
        <Toaster />
        <Stack align="start">
          <Button
            onClick={() =>
              toast("Proposta arquivada", {
                description: "Ela saiu da fila de atendimento.",
                action: { label: "Desfazer", onClick: () => setUndone((n) => n + 1) },
              })
            }
          >
            Arquivar proposta
          </Button>
          <Typography tone="muted" data-testid="undo-count">
            Desfeitas: {undone}
          </Typography>
        </Stack>
      </>
    )
  },
}

export const RichColors: Story = {
  render: () => (
    <>
      <Toaster richColors duration={8000} />
      <Button
        onClick={() =>
          toast.success("Proposta aprovada", { description: "O comprador foi avisado." })
        }
      >
        Disparar sucesso
      </Button>
    </>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`richColors` pinta o fundo forte do status. `duration` alonga os toasts que não são erro. Posição, largura e classes ficam com a lib.",
      },
    },
  },
}

export const OverDialog: Story = {
  render: () => {
    const [retries, setRetries] = useState(0)
    const fail = () =>
      toast.error("Não foi possível salvar", {
        description: "Confira a conexão e tente de novo.",
        action: { label: "Tentar de novo", onClick: () => setRetries((n) => n + 1) },
      })
    return (
      <>
        <Toaster />
        <Stack align="start">
          <Dialog
            trigger={<Button>Editar proposta</Button>}
            title="Editar proposta"
            description="O formulário continua aberto enquanto o aviso aparece."
            footer={<Button onClick={fail}>Salvar</Button>}
          >
            <Input label="Cliente" defaultValue="Ana Souza" />
          </Dialog>
          <Typography tone="muted" data-testid="retry-count">
            Tentativas: {retries}
          </Typography>
        </Stack>
      </>
    )
  },
  parameters: {
    docs: {
      description: {
        story:
          "Com um `Dialog` aberto o aviso continua usável: dá para clicar em “Tentar de novo”, fechar o aviso e chegar nele pelo teclado (Alt+T), e nada disso fecha o diálogo.",
      },
    },
  },
}
