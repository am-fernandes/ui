import type { Meta, StoryObj } from "@storybook/react-vite"
import { BellIcon, MoreHorizontalIcon, PlusIcon, SearchIcon, Trash2Icon } from "lucide-react"
import type { ReactNode } from "react"

import { type FrameSize, StoryFrame, frame } from "../../.storybook/frame"
import { Card } from "../data/card"
import { FormLayout } from "../forms/form-layout"
import { DropdownMenu } from "../overlays/dropdown-menu"
import { Tooltip } from "../overlays/tooltip"
import { Button } from "./button"
import { ButtonGroup } from "./button-group"
import { IconButton } from "./icon-button"
import { Inline } from "./inline"
import { Input } from "./input"
import { Stack } from "./stack"
import { Typography } from "./typography"

/**
 * Frame that shows the container edges (a `Card`) so `align` is visible: the
 * group always fills the card's width.
 */
function Frame({
  children,
  label,
  ...size
}: FrameSize & {
  children: ReactNode
  label?: string
}) {
  return (
    <StoryFrame {...size}>
      <Stack gap="sm">
        {label ? <Typography variant="caption">{label}</Typography> : null}
        <Card padding="compact">{children}</Card>
      </Stack>
    </StoryFrame>
  )
}

const meta: Meta<typeof ButtonGroup> = {
  title: "Primitives/ButtonGroup",
  component: ButtonGroup,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: [
          "# ButtonGroup",
          "",
          "Agrupa `Button` e `IconButton` com **gap fixo** (`gap-2`) e **alinhamento fechado**. O grupo **ocupa o container** (`w-full` na horizontal, `h-full` na vertical): a posição das ações vem de `align`, não de wrappers Tailwind em volta do botão.",
          "",
          "---",
          "",
          "## Por que existe (opinião da lib)",
          "",
          "Depois que os componentes **deixaram de aceitar `className` / `style` / `asChild`**, sobravam os wrappers do app em volta das ações, um padrão repetido e feio:",
          "",
          "```tsx",
          "// ❌ wrappers só para “empurrar” o botão",
          '<div className="justify-self-start"><Button>Salvar</Button></div>',
          '<span className="ml-auto"><IconButton … /></span>',
          '<div className="flex justify-end gap-2">…</div>',
          "```",
          "",
          "`ButtonGroup` fecha **esse** buraco — o das *ações*. O resto da página tem os seus componentes (tabela abaixo).",
          "",
          "### Onde isso se encaixa: Polaris / Braid vs. AMF UI",
          "",
          "| Nível | O que fecha | Exemplo |",
          "|---|---|---|",
          "| **Controles** (já feito) | Aparência do componente | `Button` sem `className` |",
          '| **Padrões de produto** (este componente) | Agrupamento e alinhamento de *ações* | `ButtonGroup align="end"` |',
          "| **Layout de página** (já feito) | Espaço e estrutura da tela inteira | `PageLayout`, `Stack`, `Inline`, `Grid`, `FormLayout`, `FilterBar` |",
          "",
          "Como Shopify Polaris e SEEK Braid, a AMF UI vai até o terceiro nível: o app não escreve `flex`/`gap`. `ButtonGroup` cuida das ações (toolbars, rodapés de formulário e de dialog, `ml-auto`); `Stack`, `Inline` e `Grid` cuidam dos blocos, com `gap` na escala `Space`.",
          "",
          '**Por que `align="start"` resolve `justify-self-start`:** o grupo é `w-full`. Numa célula de grid ele estica (comportamento padrão do item); o botão fica no início do eixo porque `justify-content: start`. Não precisa `justify-self` no wrapper.',
          "",
          "---",
          "",
          "## API",
          "",
          "- **`align`** — `start` (padrão) · `center` · `end` · `between`",
          "  - `start` → ações à esquerda (substitui `justify-self-start`)",
          "  - `center` → centro",
          "  - `end` → direita (substitui `justify-end` / rodapé de dialog)",
          "  - `between` → extremos (substitui `ml-auto` entre “Voltar” e ações)",
          "- **`orientation`** — `auto` (padrão: linha, coluna no celular com duas ou mais ações de texto) · `horizontal` · `vertical`",
          "  - Vertical também preenche a altura (`h-full`); use `align` no eixo da coluna.",
          "- **`width`** — `full` (padrão) ocupa o container; `fit` abraça as ações. Use `fit` num grupo aninhado em `between`.",
          '- **`aria-label`** — nome do grupo quando o conjunto é significativo ("Ações do formulário"). Opcional em clusters puramente visuais.',
          '- **Filhos** — `Button`, `IconButton`, ou outro `ButtonGroup` aninhado (com `width="fit"` quando o grupo de fora usa `between`). Gap interno fixo; não há `className` / `style`.',
          "",
          "---",
          "",
          "## Quando usar",
          "",
          "| Situação | Use |",
          "|---|---|",
          '| Cancelar + Salvar no rodapé | `align="end"` |',
          '| Um botão isolado à esquerda numa grid | `align="start"` (mesmo com um filho só) |',
          '| Voltar à esquerda, ações à direita | `align="between"` (pode aninhar outro grupo) |',
          '| Coluna de ações num painel alto | `orientation="vertical"` |',
          '| Toolbar que fica em linha até no celular | `orientation="horizontal"` |',
          "| Opções mutuamente exclusivas (filtro, visão) | **`SegmentedControl`**, não `ButtonGroup` |",
          "| Layout geral da página (stacks, colunas) | `Stack`, `Inline`, `Grid`, `PageLayout`, `FormLayout`, `FilterBar` |",
          "",
          "---",
          "",
          "## Exemplos",
          "",
          "```tsx",
          'import { Button, ButtonGroup, IconButton } from "@amfernandesinc/ui"',
          "",
          "// Rodapé de formulário / dialog",
          '<ButtonGroup align="end" aria-label="Ações do formulário">',
          '  <Button variant="outline">Cancelar</Button>',
          '  <Button type="submit">Salvar</Button>',
          "</ButtonGroup>",
          "",
          '// No lugar de <div className="justify-self-start"><Button /></div>',
          '<ButtonGroup align="start">',
          "  <Button>Salvar</Button>",
          "</ButtonGroup>",
          "",
          "// No lugar de ml-auto",
          '<ButtonGroup align="between" aria-label="Barra da página">',
          '  <Button variant="outline">Voltar</Button>',
          '  <ButtonGroup width="fit" align="end">',
          '    <IconButton icon={<Search />} label="Buscar" />',
          "    <Button>Novo</Button>",
          "  </ButtonGroup>",
          "</ButtonGroup>",
          "```",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    align: {
      control: "inline-radio",
      options: ["start", "center", "end", "between"],
      description:
        "Posição das ações no eixo principal. O grupo ocupa o container; não use wrappers (`justify-self-*`, `ml-auto`).",
      table: {
        type: { summary: '"start" | "center" | "end" | "between"' },
        defaultValue: { summary: '"start"' },
      },
    },
    orientation: {
      control: "inline-radio",
      options: ["auto", "horizontal", "vertical"],
      description:
        "`auto`: linha que vira coluna no celular quando tem duas ou mais ações de texto. `horizontal`: linha sempre (toolbar). `vertical`: coluna sempre.",
      table: {
        type: { summary: '"auto" | "horizontal" | "vertical"' },
        defaultValue: { summary: '"auto"' },
      },
    },
    width: {
      control: "inline-radio",
      options: ["full", "fit"],
      description:
        "`full` ocupa o container; `fit` abraça as ações e é o ajuste para um grupo aninhado dentro de `between`.",
      table: {
        type: { summary: '"full" | "fit"' },
        defaultValue: { summary: '"full"' },
      },
    },
    "aria-label": {
      control: "text",
      description: 'Nome acessível do grupo ("Ações do formulário").',
      table: { type: { summary: "string" } },
    },
    children: {
      control: false,
      description: "`Button`, `IconButton`, ou `ButtonGroup` aninhado.",
      table: { type: { summary: "ReactNode" } },
    },
  },
}
export default meta
type Story = StoryObj<typeof ButtonGroup>

export const Playground: Story = {
  args: {
    align: "end",
    orientation: "auto",
    "aria-label": "Ações do formulário",
  },
  render: (args) => (
    <Frame label="Container (a borda do Card) — o grupo preenche a largura" maxWidth={448}>
      <ButtonGroup {...args}>
        <Button variant="outline">Cancelar</Button>
        <Button type="submit">Salvar</Button>
      </ButtonGroup>
    </Frame>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Brinque com `align` e `orientation`. O `Card` em volta é só o container da story: no app, o pai é a célula do `Grid`, o rodapé do `Dialog`, a barra de ações.",
      },
    },
  },
}

export const AlignMatrix: Story = {
  decorators: [frame({ maxWidth: 512 })],
  render: () => (
    <Stack gap="lg">
      {(["start", "center", "end", "between"] as const).map((align) => (
        <Frame key={align} label={`align="${align}"`}>
          <ButtonGroup align={align} aria-label={`Exemplo ${align}`}>
            <Button variant="outline">Secundária</Button>
            <Button>Primária</Button>
          </ButtonGroup>
        </Frame>
      ))}
    </Stack>
  ),
  parameters: {
    docs: {
      description: {
        story: [
          "Os quatro valores de `align` no mesmo container `w-full`.",
          "",
          "| Valor | Efeito visual | Wrapper que substitui |",
          "|---|---|---|",
          "| `start` | à esquerda | `justify-self-start`, `justify-start` |",
          "| `center` | centro | `justify-center` |",
          "| `end` | à direita | `justify-end`, `ml-auto` num flex pai |",
          "| `between` | extremos | `justify-between`, filho com `ml-auto` |",
        ].join("\n"),
      },
    },
  },
}

export const ReplacesJustifySelfStart: Story = {
  decorators: [frame({ maxWidth: 512 })],
  render: () => (
    <Stack>
      <FormLayout columns={2}>
        <Input label="Cliente" defaultValue="Ana Souza" />
        <ButtonGroup align="start" aria-label="Ação do campo">
          <Button>Salvar</Button>
        </ButtonGroup>
      </FormLayout>
      <Typography variant="caption">
        Grid de 2 colunas: o ButtonGroup com align=&quot;start&quot; na célula da direita ocupa a
        largura da célula e ancora o botão no início — sem a utility justify-self-start.
      </Typography>
    </Stack>
  ),
  parameters: {
    docs: {
      description: {
        story: [
          "**Caso Polaris-intermediário clássico.** Sem `ButtonGroup`, o app fazia:",
          "",
          "```tsx",
          "// ❌ antes",
          '<div className="justify-self-start"><Button>Salvar</Button></div>',
          "```",
          "",
          'Com o grupo `w-full` + `align="start"`, o botão sozinho (um filho) ainda se beneficia: a decisão de alinhamento é da lib, não de uma utility no wrapper.',
        ].join("\n"),
      },
    },
  },
}

export const ReplacesMlAuto: Story = {
  render: () => (
    <Frame label='align="between" — Voltar | ações' maxWidth={512}>
      <ButtonGroup align="between" aria-label="Barra da página">
        <Button variant="outline">Voltar</Button>
        <ButtonGroup width="fit" aria-label="Ações">
          <IconButton icon={<SearchIcon />} label="Buscar" />
          <IconButton icon={<BellIcon />} label="Notificações" />
          <Button icon={<PlusIcon />}>Novo</Button>
        </ButtonGroup>
      </ButtonGroup>
    </Frame>
  ),
  parameters: {
    docs: {
      description: {
        story: [
          "Substitui o padrão `flex` + `ml-auto`:",
          "",
          "```tsx",
          "// ❌ antes",
          '<div className="flex items-center gap-2">',
          '  <Button variant="outline">Voltar</Button>',
          '  <span className="ml-auto flex gap-2">…</span>',
          "</div>",
          "",
          "// ✅ agora",
          '<ButtonGroup align="between">',
          '  <Button variant="outline">Voltar</Button>',
          '  <ButtonGroup width="fit">…</ButtonGroup>',
          "</ButtonGroup>",
          "```",
          "",
          "Grupos aninhados são intencionais: o externo decide a distribuição; o interno agrupa com gap fixo.",
        ].join("\n"),
      },
    },
  },
}

export const DialogFooter: Story = {
  render: () => (
    <Frame label="Rodapé de dialog / form" maxWidth={448}>
      <Stack>
        <Input label="Nome da proposta" defaultValue="Torre B · 1204" />
        <ButtonGroup align="end" aria-label="Ações do formulário">
          <Button variant="outline">Cancelar</Button>
          <Button type="submit">Salvar</Button>
        </ButtonGroup>
      </Stack>
    </Frame>
  ),
  parameters: {
    docs: {
      description: {
        story: [
          'O padrão de `Dialog`/`AlertDialog` (ações à direita) vira `align="end"`.',
          "",
          "No app você ainda pode passar o grupo no slot `footer` do `Dialog`:",
          "",
          "```tsx",
          "<Dialog",
          '  title="Editar"',
          "  footer={",
          '    <ButtonGroup align="end" aria-label="Ações">',
          '      <Button variant="outline">Cancelar</Button>',
          '      <Button type="submit">Salvar</Button>',
          "    </ButtonGroup>",
          "  }",
          "/>",
          "```",
        ].join("\n"),
      },
    },
  },
}

export const DestructiveCluster: Story = {
  render: () => (
    <Frame label="Cluster destrutivo + cancelar" maxWidth={448}>
      <ButtonGroup align="end" aria-label="Confirmar exclusão">
        <Button variant="outline">Manter</Button>
        <Button variant="destructive" icon={<Trash2Icon />}>
          Excluir proposta
        </Button>
      </ButtonGroup>
    </Frame>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Mesmo gap e alinhamento; a semântica continua nas `variant`s dos botões. O grupo não pinta nem estiliza os filhos.",
      },
    },
  },
}

export const SingleAction: Story = {
  render: () => (
    <Frame label="Um único filho — ainda assim use ButtonGroup se precisar alinhar" maxWidth={448}>
      <ButtonGroup align="end">
        <Button>Continuar</Button>
      </ButtonGroup>
    </Frame>
  ),
  parameters: {
    docs: {
      description: {
        story: [
          "Com um filho só, o grupo ainda vale quando a *posição no container* importa (`end` / `center` / `start`).",
          "",
          "Se o botão pode ficar no fluxo natural (bloco empilhado, sem grid), um `Button` solto basta — não force `ButtonGroup` em tudo.",
        ].join("\n"),
      },
    },
  },
}

export const Vertical: Story = {
  render: () => (
    <Inline gap="lg" alignY="start">
      <Stack gap="sm">
        <Typography variant="caption">vertical + align=&quot;start&quot;</Typography>
        <StoryFrame width={160} height={208}>
          <ButtonGroup orientation="vertical" align="start" aria-label="Menu start">
            <Button width="full">Abrir</Button>
            <Button width="full" variant="outline">
              Renomear
            </Button>
            <Button width="full" variant="destructive">
              Excluir
            </Button>
          </ButtonGroup>
        </StoryFrame>
      </Stack>
      <Stack gap="sm">
        <Typography variant="caption">vertical + align=&quot;between&quot;</Typography>
        <StoryFrame width={160} height={208}>
          <ButtonGroup orientation="vertical" align="between" aria-label="Menu between">
            <Button width="full">Topo</Button>
            <Button width="full" variant="outline">
              Base
            </Button>
          </ButtonGroup>
        </StoryFrame>
      </Stack>
    </Inline>
  ),
  parameters: {
    docs: {
      description: {
        story: [
          '`orientation="vertical"` preenche a **altura** do pai (`h-full`).',
          "",
          '- `align="start"` — ações no topo (coluna).',
          '- `align="between"` — primeira no topo, última na base (útil em painéis laterais).',
          "",
          'Combine com `Button width="full"` quando a coluna deve ter ações de largura igual.',
        ].join("\n"),
      },
    },
  },
}

export const NotSegmentedControl: Story = {
  decorators: [frame({ maxWidth: 512 })],
  render: () => (
    <Stack>
      <Frame label="ButtonGroup — ações independentes (vários cliques, vários efeitos)">
        <ButtonGroup align="start" aria-label="Ações">
          <Button variant="outline">Exportar</Button>
          <Button variant="outline">Arquivar</Button>
          <Button>Novo lead</Button>
        </ButtonGroup>
      </Frame>
      <Typography variant="caption">
        Para escolher <strong>uma</strong> opção entre poucas (visão lista/kanban, período), use{" "}
        <Typography variant="caption" mono>
          SegmentedControl
        </Typography>{" "}
        — não force estado pressed à mão dentro de um ButtonGroup.
      </Typography>
    </Stack>
  ),
  parameters: {
    docs: {
      description: {
        story: [
          "**Anti-padrão:** usar `ButtonGroup` como se fosse toggle de opções.",
          "",
          "| Precisa de… | Componente |",
          "|---|---|",
          "| Várias ações que disparam coisas diferentes | `ButtonGroup` |",
          "| Uma seleção entre 2–5 opções sempre visíveis | `SegmentedControl` |",
          "| Uma seleção em lista longa | `Select` / `RadioGroup` |",
        ].join("\n"),
      },
    },
  },
}

export const PhilosophyPolaris: Story = {
  name: "Philosophy · Polaris / Braid",
  decorators: [frame({ maxWidth: 576 })],
  render: () => (
    <Stack>
      <Typography variant="subtitle">O que fechamos com ButtonGroup</Typography>
      <Typography variant="body" tone="muted">
        Controles sem escape hatch + padrões de ação fechados. O restante do layout também vem de
        componentes: Stack, Inline e Grid para os blocos, PageLayout para a página, FormLayout para
        formulários e FilterBar para filtros.
      </Typography>
      <Frame label="Padrão fechado (ações)">
        <ButtonGroup align="between">
          <Button variant="ghost">Voltar</Button>
          <ButtonGroup width="fit">
            <Button variant="outline">Salvar rascunho</Button>
            <Button>Publicar</Button>
          </ButtonGroup>
        </ButtonGroup>
      </Frame>
      <Typography variant="caption">
        Mesmo com Stack e Inline na lib, o{" "}
        <Typography variant="caption" mono>
          ButtonGroup
        </Typography>{" "}
        continua fazendo sentido: ele é semântica de <em>ações</em>, não de layout genérico. Um{" "}
        <Typography variant="caption" mono>
          Inline
        </Typography>{" "}
        não sabe que são botões; o grupo sabe gap, wrap e o contrato de alinhamento das toolbars.
      </Typography>
    </Stack>
  ),
  parameters: {
    docs: {
      description: {
        story: [
          "### Mapa mental",
          "",
          "1. **Controles:** componentes fechados, sem `className` / `style` / `asChild`.",
          "2. **Ações:** `ButtonGroup` para toolbars e rodapés de formulário e de dialog.",
          "3. **Layout:** `Stack`, `Inline` e `Grid` para os blocos; `PageLayout`, `FormLayout` e `FilterBar` para a estrutura da tela.",
          "",
          "O app não escreve `flex` / `gap`: `className` é erro de lint (`lint/amf-ui.grit`).",
        ].join("\n"),
      },
    },
  },
}

export const StacksOnPhone: Story = {
  decorators: [frame({ maxWidth: 512 })],
  render: () => (
    <Stack gap="lg">
      <Frame label="Duas ações de texto: coluna no celular">
        <ButtonGroup align="end" aria-label="Ações do formulário">
          <Button variant="outline">Cancelar</Button>
          <Button>Salvar proposta</Button>
        </ButtonGroup>
      </Frame>
      <Frame label="Voltar + grupo aninhado: coluna no celular">
        <ButtonGroup align="between" aria-label="Navegação do assistente">
          <Button variant="outline">Voltar</Button>
          <ButtonGroup width="fit" aria-label="Avançar">
            <Button variant="ghost">Salvar rascunho</Button>
            <Button>Continuar</Button>
          </ButtonGroup>
        </ButtonGroup>
      </Frame>
      <Frame label="Ação + botão que abre um menu: coluna no celular">
        <ButtonGroup align="end" aria-label="Ações da lista">
          <Button variant="outline">Exportar</Button>
          <DropdownMenu
            trigger={<Button>Mais ações</Button>}
            items={[
              { label: "Duplicar", onSelect: () => {} },
              { label: "Arquivar", onSelect: () => {} },
            ]}
          />
        </ButtonGroup>
      </Frame>
      <Frame label="Ação + ação desabilitada com explicação: coluna no celular">
        <ButtonGroup align="end" aria-label="Aprovação">
          <Button variant="outline">Devolver</Button>
          <Tooltip content="Só o gestor aprova">
            <Button disabled>Aprovar</Button>
          </Tooltip>
        </ButtonGroup>
      </Frame>
      <Frame label="Ações de texto + ícone que abre um menu: o ícone fica quadrado">
        <ButtonGroup align="end" aria-label="Ações do contrato">
          <Button variant="outline">Solicitar ART</Button>
          <Button variant="outline">Solicitar CNO</Button>
          <DropdownMenu
            align="end"
            trigger={
              <IconButton
                label="Mais ações do contrato"
                icon={<MoreHorizontalIcon />}
                variant="outline"
              />
            }
            items={[
              { label: "Inativar obra", onSelect: () => {} },
              { label: "Excluir contrato", variant: "destructive", onSelect: () => {} },
            ]}
          />
        </ButtonGroup>
      </Frame>
      <Frame label="Só ícones: linha em qualquer tela">
        <ButtonGroup aria-label="Ferramentas">
          <IconButton label="Buscar" icon={<SearchIcon />} />
          <IconButton label="Notificações" icon={<BellIcon />} />
          <IconButton label="Excluir" icon={<Trash2Icon />} />
        </ButtonGroup>
      </Frame>
      <Frame label='orientation="horizontal": linha em qualquer tela'>
        <ButtonGroup orientation="horizontal" aria-label="Filtros rápidos">
          <Button variant="outline" size="sm">
            Hoje
          </Button>
          <Button variant="outline" size="sm">
            Semana
          </Button>
        </ButtonGroup>
      </Frame>
    </Stack>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Abaixo de 640px, um grupo `auto` com duas ou mais ações de texto vira coluna, cada ação na largura toda e na ordem de leitura. Um `Button` que abre um menu, um `Popover` ou um `Dialog` também conta, e um `Button` desabilitado dentro de um `Tooltip` também. Um `IconButton` no meio delas (o "⋯" de um `DropdownMenu`, por exemplo) mantém o quadrado e fica numa linha com os outros ícones, do lado do `align`. Ícones sozinhos e `orientation="horizontal"` continuam em linha. Reduza a janela para ver.',
      },
    },
  },
}

const PROPOSAL_FIELDS = [
  "Cliente",
  "CNPJ",
  "Contato",
  "E-mail",
  "Telefone",
  "Cidade",
  "Órgão",
  "Modalidade",
  "Número do edital",
  "Objeto",
  "Valor estimado",
  "Prazo de execução",
  "Garantia",
  "Responsável comercial",
]

export const Sticky: Story = {
  decorators: [frame({ maxWidth: 768 })],
  render: () => (
    <form noValidate onSubmit={(event) => event.preventDefault()}>
      <Stack gap="md">
        <Typography variant="title" as="h2">
          Proposta comercial
        </Typography>
        {PROPOSAL_FIELDS.map((label) => (
          <Input key={label} label={label} />
        ))}
        <ButtonGroup sticky align="between" aria-label="Ações da proposta">
          <Button variant="outline">Cancelar</Button>
          <ButtonGroup width="fit" aria-label="Salvar">
            <Button variant="ghost">Salvar rascunho</Button>
            <Button type="submit">Enviar proposta</Button>
          </ButtonGroup>
        </ButtonGroup>
      </Stack>
    </form>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "`sticky`: as ações da página no fim de um formulário longo ficam no rodapé da tela enquanto os campos rolam (a partir de 640px) e param no lugar delas, sob o último campo. O grupo é o último filho do conteúdo que ele fecha. No celular, fica no fim.",
      },
    },
  },
}
