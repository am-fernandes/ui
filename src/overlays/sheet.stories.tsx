import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { expect, userEvent, waitFor, within } from "storybook/test"

import { List } from "../data/list"
import { FormLayout } from "../forms/form-layout"
import { Button } from "../primitives/button"
import { ButtonGroup } from "../primitives/button-group"
import { Grid } from "../primitives/grid"
import { Inline } from "../primitives/inline"
import { Input } from "../primitives/input"
import { Stack } from "../primitives/stack"
import { Textarea } from "../primitives/textarea"
import { Typography } from "../primitives/typography"
import { Sheet } from "./sheet"

const meta: Meta<typeof Sheet> = {
  title: "Overlays/Sheet",
  component: Sheet,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: [
          "Painel deslizante ancorado a uma borda da viewport. Ideal para edição secundária, filtros, ou navegação mobile.",
          "",
          "**Props principais:**",
          "- `trigger?: ReactNode` — elemento que abre o sheet.",
          "- `title: ReactNode` — obrigatório (a11y).",
          "- `description?: ReactNode` — texto secundário.",
          "- `children?: ReactNode` — body.",
          '- `primaryAction` / `secondaryAction` — as ações como dados: a lib desenha os botões à direita do rodapé, mostra o spinner enquanto a Promise corre e fecha o painel. Com `form: "id"`, a principal envia o `<form>` do corpo e o seu `onSubmit` decide. A secundária sem `onClick` é o Cancelar.',
          "- `footer?: ReactNode | ({ close }) => ReactNode` — rodapé livre (`mt-auto`, justify-end), para o caso raro que não é um par de ações. Prefira `primaryAction` / `secondaryAction`.",
          "- `side?: 'top' | 'right' | 'bottom' | 'left'` — borda de origem. Default `'right'`.",
          "- `size?: 'sm' | 'md' | 'lg'` — largura dos painéis laterais (320 / 384 / 672px). Sem `xl`/`full`.",
          "- `closeLabel?: string` — `aria-label` do X. Default `'Fechar'`.",
          "- `hideCloseButton?: boolean` — esconde o X.",
          "- `open` / `onOpenChange` — controlled mode.",
          "- Não há `className` / `style`.",
          "",
          "**Exemplo:**",
          "",
          "```tsx",
          'import { Sheet, Button } from "@amfernandesinc/ui"',
          "",
          "<Sheet",
          "  trigger={<Button>Abrir filtros</Button>}",
          '  title="Filtros"',
          '  side="right"',
          '  size="md"',
          '  primaryAction={{ label: "Aplicar", onClick: aplicar }}',
          '  secondaryAction={{ label: "Cancelar" }}',
          ">",
          "  {/* form fields */}",
          "</Sheet>",
          "```",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    title: { control: "text" },
    description: { control: "text" },
    side: { control: "inline-radio", options: ["top", "right", "bottom", "left"] },
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg"],
      description: "Largura dos painéis laterais.",
      table: {
        type: { summary: '"sm" | "md" | "lg"' },
        defaultValue: { summary: '"md"' },
      },
    },
    closeLabel: { control: "text" },
    hideCloseButton: { control: "boolean" },
    open: { control: "boolean" },
  },
}
export default meta
type Story = StoryObj<typeof Sheet>

export const Right: Story = {
  args: {
    trigger: <Button>Abrir (right)</Button>,
    title: "Detalhes do item",
    description: "Painel padrão deslizando da direita.",
    side: "right",
    children: <Typography>Conteúdo do painel lateral.</Typography>,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const trigger = canvas.getByRole("button", { name: "Abrir (right)" })
    await userEvent.click(trigger)
    const body = within(document.body)
    await waitFor(() => expect(body.getByRole("dialog")).toBeInTheDocument())
    await expect(body.getByText("Detalhes do item")).toBeInTheDocument()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(body.queryByRole("dialog")).not.toBeInTheDocument())
  },
}

export const Left: Story = {
  args: {
    trigger: <Button>Abrir (left)</Button>,
    title: "Menu lateral",
    description: "Navegação principal.",
    side: "left",
    children: (
      <nav aria-label="Navegação principal">
        <List
          items={[
            { id: "home", title: "Home", href: "/" },
            { id: "projetos", title: "Projetos", href: "/" },
            { id: "configuracoes", title: "Configurações", href: "/" },
          ]}
        />
      </nav>
    ),
  },
}

export const Top: Story = {
  args: {
    trigger: <Button>Abrir (top)</Button>,
    title: "Notificações",
    description: "Painel deslizando do topo.",
    side: "top",
    children: (
      <Stack gap="sm">
        <Typography>Nova mensagem de @joao</Typography>
        <Typography>Deploy concluído</Typography>
      </Stack>
    ),
  },
}

export const Bottom: Story = {
  args: {
    trigger: <Button>Abrir (bottom)</Button>,
    title: "Quick actions",
    description: "Estilo bottom sheet mobile.",
    side: "bottom",
    children: (
      <Grid columns={3} gap="sm">
        <Button variant="outline">Compartilhar</Button>
        <Button variant="outline">Duplicar</Button>
        <Button variant="outline">Arquivar</Button>
      </Grid>
    ),
  },
}

export const WithFooter: Story = {
  args: {
    trigger: <Button>Abrir com footer</Button>,
    title: "Editar projeto",
    description: "Clique em Salvar para confirmar.",
    children: (
      <FormLayout>
        <Input label="Nome do projeto" placeholder="Meu app" />
        <Textarea label="Descrição" autoResize />
      </FormLayout>
    ),
    footer: ({ close }) => (
      <ButtonGroup align="end" aria-label="Ações">
        <Button variant="outline" onClick={close}>
          Cancelar
        </Button>
        <Button onClick={close}>Salvar</Button>
      </ButtonGroup>
    ),
  },
  parameters: {
    docs: {
      description: {
        story: "O rodapé fica no fim do painel, qualquer que seja a altura do conteúdo.",
      },
    },
  },
}

const leadFields = [
  "Nome completo",
  "CPF",
  "E-mail",
  "Telefone",
  "Origem",
  "Corretor",
  "Empreendimento",
  "Unidade",
  "Renda mensal",
  "Entrada",
  "Banco",
  "CEP",
  "Logradouro",
  "Número",
  "Complemento",
  "Bairro",
  "Cidade",
  "UF",
  "Observações",
]

export const LongForm: Story = {
  args: {
    trigger: <Button>Formulário longo</Button>,
    title: "Novo lead",
    description: "Dados de contato e de interesse.",
    children: (
      <form id="lead" onSubmit={(e) => e.preventDefault()}>
        <FormLayout>
          {leadFields.map((label) => (
            <Input key={label} label={label} />
          ))}
        </FormLayout>
      </form>
    ),
    footer: ({ close }) => (
      <ButtonGroup aria-label="Ações do lead">
        <Button variant="outline" onClick={close}>
          Cancelar
        </Button>
        <Button type="submit" form="lead">
          Salvar
        </Button>
      </ButtonGroup>
    ),
  },
  parameters: {
    docs: {
      description: {
        story:
          "Conteúdo mais alto que a tela: título e descrição ficam no topo, o rodapé fica embaixo e só o corpo rola.",
      },
    },
  },
}

export const BottomLong: Story = {
  args: {
    trigger: <Button>Abrir (bottom, longo)</Button>,
    title: "Histórico do lead",
    description: "Do mais recente para o mais antigo.",
    side: "bottom",
    children: (
      <Stack gap="sm">
        {Array.from({ length: 40 }).map((_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: static story content
          <Typography key={i}>Contato {40 - i}: ligação registrada pelo corretor.</Typography>
        ))}
      </Stack>
    ),
    footer: ({ close }) => (
      <Button variant="outline" onClick={close}>
        Fechar
      </Button>
    ),
  },
  parameters: {
    docs: {
      description: {
        story:
          "Painéis de cima e de baixo crescem com o conteúdo até a altura da tela (menos 2rem); daí em diante o corpo rola.",
      },
    },
  },
}

export const WithForm: Story = {
  render: () => (
    <Sheet
      trigger={<Button>Cadastrar contato</Button>}
      title="Novo contato"
      description="Preencha os dados para criar um contato."
      footer={({ close }) => (
        <ButtonGroup aria-label="Ações do contato">
          <Button variant="outline" onClick={close}>
            Cancelar
          </Button>
          <Button type="submit" form="contact-form">
            Salvar
          </Button>
        </ButtonGroup>
      )}
    >
      <form
        id="contact-form"
        onSubmit={(e) => {
          e.preventDefault()
          console.log("submitted")
        }}
      >
        <FormLayout>
          <Input label="Nome" required placeholder="João da Silva" />
          <Input label="E-mail" type="email" required placeholder="joao@exemplo.com" />
          <Input label="Telefone" type="tel" placeholder="(11) 99999-9999" />
          <Textarea label="Observações" autoResize />
        </FormLayout>
      </form>
    </Sheet>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Pattern: associe o `form` ID ao botão `submit` no `footer` para preservar comportamento nativo de submit.",
      },
    },
  },
}

export const Sizes: Story = {
  render: () => (
    <Inline>
      {(["sm", "md", "lg"] as const).map((size) => (
        <Sheet
          key={size}
          size={size}
          trigger={<Button variant="outline">Painel {size}</Button>}
          title={`Painel ${size}`}
          description="Largura do painel lateral a partir do breakpoint sm."
        >
          <Input label="Nome" />
        </Sheet>
      ))}
    </Inline>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`size` muda a largura dos painéis laterais: `sm` 320px, `md` 384px (o padrão) e `lg` 672px, para detalhes com formulário em duas colunas. No celular o painel ocupa 3/4 da tela em qualquer tamanho.",
      },
    },
  },
}

export const NonDismissible: Story = {
  render: () => {
    const [open, setOpen] = useState(false)
    return (
      <>
        <Button onClick={() => setOpen(true)}>Importar planilha</Button>
        <Sheet
          open={open}
          onOpenChange={setOpen}
          dismissible={false}
          title="Importando 1.240 leads"
          description="Não feche a página enquanto a importação corre."
          footer={<Button onClick={() => setOpen(false)}>Concluir</Button>}
        >
          <Typography tone="muted">
            O painel só fecha pelo botão do rodapé: o Esc e o clique fora não fazem nada.
          </Typography>
        </Sheet>
      </>
    )
  },
  parameters: {
    docs: {
      description: {
        story:
          "`dismissible={false}`: sem X, e o Esc e o clique fora não fecham. Para uma etapa que precisa terminar num botão do rodapé.",
      },
    },
  },
}

export const HideClose: Story = {
  args: {
    trigger: <Button>Abrir sem X</Button>,
    title: "Sem botão X",
    description: "Escape e click fora seguem funcionando.",
    hideCloseButton: true,
    children: <Typography>Pressione Escape para fechar.</Typography>,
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
        <Sheet
          open={open}
          onOpenChange={setOpen}
          title="Sheet controlado"
          description="Estado gerenciado externamente."
          footer={<Button onClick={() => setOpen(false)}>Fechar painel</Button>}
        >
          <Typography>Sem `trigger`: ao fechar, o foco volta para o botão que abriu.</Typography>
        </Sheet>
      </Stack>
    )
  },
  parameters: {
    docs: {
      description: {
        story:
          "Modo controlled via `open` + `onOpenChange`. Sem `trigger`, ao fechar o foco volta para o elemento que o tinha quando o painel abriu.",
      },
    },
  },
}
