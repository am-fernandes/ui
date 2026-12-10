import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, userEvent, waitFor, within } from "@storybook/test"
import { Download, Filter, Plus, Search } from "lucide-react"
import * as React from "react"

import { frame } from "../../.storybook/frame"
import { List } from "../data/list"
import { Button } from "../primitives/button"
import { ButtonGroup } from "../primitives/button-group"
import { Inline } from "../primitives/inline"
import { Input } from "../primitives/input"
import { Stack } from "../primitives/stack"
import { Typography } from "../primitives/typography"
import { Dialog } from "./dialog"
import { Sheet } from "./sheet"
import { Tour, type TourCloseReason, type TourProps, type TourStep } from "./tour"

const steps: TourStep[] = [
  {
    target: "#tour-novo-lead",
    title: "Cadastre um lead",
    content: "Comece por aqui: cada lead novo entra na fila de atendimento.",
  },
  {
    target: "#tour-busca",
    title: "Encontre qualquer lead",
    content: "Busque por nome, telefone ou CPF.",
  },
  {
    target: "#tour-filtros",
    title: "Filtre a lista",
    content: "Combine origem, status e período.",
    side: "bottom",
    align: "end",
  },
  {
    target: "#tour-exportar",
    title: "Exporte quando precisar",
    content: "Baixe a lista filtrada em CSV.",
    side: "left",
    align: "center",
  },
]

function LeadsScreen({ children }: { children?: React.ReactNode }) {
  return (
    <Stack>
      <Inline align="between">
        <Inline>
          <Button id="tour-novo-lead" icon={<Plus />}>
            Novo lead
          </Button>
          <div id="tour-busca">
            <Input
              label="Buscar lead"
              labelPosition="hidden"
              placeholder="Buscar lead"
              leadingIcon={<Search />}
            />
          </div>
        </Inline>
        <ButtonGroup aria-label="Ações da lista" width="fit">
          <Button id="tour-filtros" variant="outline" icon={<Filter />}>
            Filtros
          </Button>
          <Button id="tour-exportar" variant="outline" icon={<Download />}>
            Exportar
          </Button>
        </ButtonGroup>
      </Inline>
      <List
        aria-label="Leads"
        items={[
          { id: "1", title: "Ana Souza", description: "Portal · Residencial Bosque" },
          { id: "2", title: "Bruno Lima", description: "Site · Jardins do Lago" },
          { id: "3", title: "Carla Dias", description: "Plantão · Residencial Bosque" },
        ]}
      />
      {children}
    </Stack>
  )
}

function TourDemo(props: Partial<TourProps>) {
  const [open, setOpen] = React.useState(false)
  const [result, setResult] = React.useState<TourCloseReason | null>(null)
  return (
    <LeadsScreen>
      <Inline>
        <Button
          variant="secondary"
          onClick={() => {
            setResult(null)
            setOpen(true)
          }}
        >
          Iniciar tour
        </Button>
        {result ? (
          <Typography tone="muted" data-testid="tour-result">
            {result === "completed" ? "Tour concluído" : "Tour fechado antes do fim"}
          </Typography>
        ) : null}
      </Inline>
      <Tour
        steps={steps}
        open={open}
        onClose={(reason) => {
          setOpen(false)
          setResult(reason)
        }}
        {...props}
      />
    </LeadsScreen>
  )
}

const meta = {
  title: "Overlays/Tour",
  component: Tour,
  tags: ["autodocs"],
  decorators: [frame({ maxWidth: 768 })],
  parameters: {
    docs: {
      description: {
        component: [
          "Tour guiado (onboarding): um balão por etapa, apontando para um elemento da página.",
          "",
          "- `steps` — `{ target, title, content?, side?, align? }`. O `target` pode ser um ref, um seletor CSS ou uma função que devolve o elemento.",
          '- `open` controla quando o tour roda; `onClose(reason, dontShowAgain)` avisa como terminou: `"completed"` (Concluir na última etapa) ou `"dismissed"` (X ou Esc). `dontShowAgain` é o estado do checkbox. Salve a conclusão ali para não repetir o tour.',
          "- `spotlight` escurece a página em volta do alvo (padrão ligado). `showProgress` mostra “2 de 5”. `hideCloseButton` esconde o X. `withDontShowAgain` adiciona o checkbox “Não mostrar novamente” na última etapa.",
          "- `labels` — textos trocáveis (próximo, concluir, fechar, progresso…); padrão em pt-BR (`defaultTourLabels`).",
          "- Não há `className` / `style`.",
          "",
          "Não é modal: a página continua usável e clicar fora não encerra o tour. O foco vai para o balão a cada etapa e volta para onde estava no fim; o Tab, passando dos botões do balão, vai para o alvo e segue pela página.",
          "Mantenha tours curtos e nunca deixe informação essencial só dentro deles.",
        ].join("\n"),
      },
    },
  },
  args: { steps, open: false },
  render: () => <TourDemo />,
} satisfies Meta<typeof Tour>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithoutSpotlight: Story = {
  render: () => <TourDemo spotlight={false} />,
  parameters: {
    docs: { description: { story: "Sem escurecer a página: só o balão." } },
  },
}

export const WithoutProgress: Story = {
  render: () => <TourDemo showProgress={false} />,
}

export const WithoutCloseButton: Story = {
  render: () => <TourDemo hideCloseButton />,
}

export const WithDontShowAgain: Story = {
  render: () => <TourDemo withDontShowAgain />,
}

function TargetInsideSheetDemo() {
  const [sheetOpen, setSheetOpen] = React.useState(false)
  const [tourOpen, setTourOpen] = React.useState(false)
  return (
    <Stack align="start">
      <Button
        variant="secondary"
        onClick={() => {
          setSheetOpen(true)
          setTourOpen(true)
        }}
      >
        Iniciar tour
      </Button>
      <Sheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        title="Filtros"
        description="Refine a lista de leads."
      >
        <Stack gap="sm" align="start">
          <Button id="tour-sheet-filtrar" variant="outline" icon={<Filter />}>
            Filtrar
          </Button>
          <Button id="tour-sheet-buscar" variant="outline" icon={<Search />}>
            Buscar
          </Button>
          <Button id="tour-sheet-exportar" variant="outline" icon={<Download />}>
            Exportar
          </Button>
        </Stack>
      </Sheet>
      <Tour
        open={tourOpen}
        onClose={() => {
          setTourOpen(false)
          setSheetOpen(false)
        }}
        steps={[
          {
            target: "#tour-sheet-filtrar",
            title: "Filtre a lista",
            content: "Use os filtros para achar um lead.",
          },
          {
            target: "#tour-sheet-buscar",
            title: "Busque um lead",
            content: "Digite nome, telefone ou CPF.",
          },
          {
            target: "#tour-sheet-exportar",
            title: "Exporte o resultado",
            content: "Baixe a lista em CSV.",
          },
        ]}
      />
    </Stack>
  )
}

export const TargetInsideSheet: Story = {
  render: () => <TargetInsideSheetDemo />,
  parameters: {
    docs: {
      description: {
        story:
          "O botão de fora abre a `Sheet` e o tour, que percorre três passos dentro dela. Clicar em “Próximo” não fecha a `Sheet`. O spotlight precisa ficar por cima do véu da `Sheet`; se ficar embaixo, o recorte não aparece.",
      },
    },
  },
}

function LateTargetDemo() {
  const [open, setOpen] = React.useState(false)
  const [loaded, setLoaded] = React.useState(false)
  return (
    <Stack align="start">
      <Button
        variant="secondary"
        onClick={() => {
          setLoaded(false)
          setOpen(true)
          setTimeout(() => setLoaded(true), 1000)
        }}
      >
        Iniciar tour
      </Button>
      {loaded ? (
        <Button id="tour-relatorio" variant="outline" icon={<Download />}>
          Baixar relatório
        </Button>
      ) : (
        <Typography tone="muted">Carregando relatório…</Typography>
      )}
      <Tour
        open={open}
        onClose={() => setOpen(false)}
        steps={[
          {
            target: "#tour-relatorio",
            title: "Baixe o relatório",
            content: "O botão aparece quando os dados terminam de carregar.",
          },
        ]}
      />
    </Stack>
  )
}

export const LateTarget: Story = {
  render: () => <LateTargetDemo />,
  parameters: {
    docs: {
      description: {
        story:
          "O alvo só aparece depois que os dados carregam: o balão começa centrado e passa a apontar para ele assim que ele entra na página. O mesmo vale para um alvo trocado por outro nó com o mesmo seletor.",
      },
    },
  },
}

function TargetOpensDialogDemo() {
  const [open, setOpen] = React.useState(false)
  return (
    <Stack align="start">
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Iniciar tour
      </Button>
      <Dialog
        trigger={
          <Button id="tour-nova-proposta" icon={<Plus />}>
            Nova proposta
          </Button>
        }
        title="Nova proposta"
        description="Escolha a unidade e o comprador."
      >
        <Input label="Unidade" />
      </Dialog>
      <Tour
        open={open}
        onClose={() => setOpen(false)}
        steps={[
          {
            target: "#tour-nova-proposta",
            title: "Crie uma proposta",
            content: "Experimente: clique em Nova proposta.",
          },
        ]}
      />
    </Stack>
  )
}

export const TargetOpensDialog: Story = {
  render: () => <TargetOpensDialogDemo />,
  parameters: {
    docs: {
      description: {
        story:
          "O tour não é modal: o alvo continua clicável. Se ele abre um `Dialog`, o diálogo fica por cima do balão (e o escurece) até ser fechado.",
      },
    },
  },
}

export const Interaction: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Teste de interação: abre o tour, avança, volta, conclui e confere que o foco voltou ao botão que iniciou.",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const body = within(document.body)
    const start = canvas.getByRole("button", { name: "Iniciar tour" })
    await userEvent.click(start)
    const callout = await body.findByRole("dialog", { name: "Cadastre um lead" })
    await expect(within(callout).getByText("1 de 4")).toBeInTheDocument()
    await userEvent.click(within(callout).getByRole("button", { name: "Próximo" }))
    await waitFor(() =>
      expect(body.getByRole("dialog")).toHaveAccessibleName("Encontre qualquer lead"),
    )
    await userEvent.click(body.getByRole("button", { name: "Voltar" }))
    await waitFor(() => expect(body.getByRole("dialog")).toHaveAccessibleName("Cadastre um lead"))
    for (let i = 0; i < 3; i++) {
      await userEvent.click(body.getByRole("button", { name: "Próximo" }))
    }
    await userEvent.click(body.getByRole("button", { name: "Concluir" }))
    await waitFor(() => expect(document.querySelector('[data-slot="tour-step"]')).toBeNull())
    await expect(canvas.getByTestId("tour-result")).toHaveTextContent("Tour concluído")
    await waitFor(() => expect(start).toHaveFocus())
  },
}
