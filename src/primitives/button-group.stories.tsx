import type { Meta, StoryObj } from "@storybook/react-vite"
import { BellIcon, PlusIcon, SearchIcon, Trash2Icon } from "lucide-react"
import type { ReactNode } from "react"

import { Button } from "./button"
import { ButtonGroup } from "./button-group"
import { IconButton } from "./icon-button"
import { Input } from "./input"
import { Typography } from "./typography"

/**
 * Frame that shows the container edges so `align` is visible: the group is
 * always `w-full` (or `h-full` when vertical) inside this box.
 */
function Frame({
  children,
  className = "w-full max-w-md",
  label,
}: {
  children: ReactNode
  className?: string
  label?: string
}) {
  return (
    <div className="flex w-full flex-col gap-2">
      {label ? (
        <Typography variant="caption" tone="muted">
          {label}
        </Typography>
      ) : null}
      <div
        className={`rounded-element border border-dashed border-border-strong bg-card/40 p-3 ${className}`}
      >
        {children}
      </div>
    </div>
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
          "Depois que os componentes **deixaram de aceitar `className` / `style` / `asChild`**, o layout da página continua no app (`flex`, `grid`, `gap-*`). Isso é deliberado — mas gera um padrão repetido e feio:",
          "",
          "```tsx",
          "// ❌ wrappers só para “empurrar” o botão",
          '<div className="justify-self-start"><Button>Salvar</Button></div>',
          '<span className="ml-auto"><IconButton … /></span>',
          '<div className="flex justify-end gap-2">…</div>',
          "```",
          "",
          "`ButtonGroup` fecha **esse** buraco — o das *ações* — sem virar um engine de layout completo.",
          "",
          "### Onde isso se encaixa: Polaris / Braid vs. AMF UI",
          "",
          "| Nível | O que fecha | Exemplo |",
          "|---|---|---|",
          "| **Controles** (já feito) | Aparência do componente | `Button` sem `className` |",
          '| **Padrões de produto** (este componente) | Agrupamento e alinhamento de *ações* | `ButtonGroup align="end"` |',
          "| **Layout de página** (Polaris / Braid) | Espaço e estrutura da tela inteira | `Stack`, `Inline`, `Columns`, `Box` |",
          "",
          "Shopify Polaris e SEEK Braid vão até o terceiro nível: quase não se escreve `flex`/`gap` no app. AMF UI **ainda não** faz isso — o layout da página continua Tailwind. `ButtonGroup` é o degrau intermediário (o “D” da discussão de arquitetura): ataca os wrappers que mais aparecem em toolbars, rodapés de form/dialog e `ml-auto`, **sem** introduzir `Stack`/`Inline` genéricos.",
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
          "| Layout geral da página (stacks, colunas) | Tailwind no app — ou, no futuro, primitivos tipo Polaris |",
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
    <Frame label="Container (borda tracejada) — o grupo preenche a largura">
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
          "Brinque com `align` e `orientation`. A borda tracejada é só o container da story — no app, o pai é a célula de grid, o rodapé do dialog, a toolbar, etc.",
      },
    },
  },
}

export const AlignMatrix: Story = {
  render: () => (
    <div className="flex w-full max-w-lg flex-col gap-6">
      {(["start", "center", "end", "between"] as const).map((align) => (
        <Frame key={align} label={`align="${align}"`} className="w-full">
          <ButtonGroup align={align} aria-label={`Exemplo ${align}`}>
            <Button variant="outline">Secundária</Button>
            <Button>Primária</Button>
          </ButtonGroup>
        </Frame>
      ))}
    </div>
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
  render: () => (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="grid grid-cols-[1fr_auto] gap-4 rounded-element border border-dashed border-border-strong p-3">
        <Input label="Cliente" defaultValue="Ana Souza" />
        <div className="flex flex-col justify-end">
          <ButtonGroup align="start" aria-label="Ação do campo">
            <Button>Salvar</Button>
          </ButtonGroup>
        </div>
      </div>
      <Typography variant="caption" tone="muted">
        Grid de 2 colunas: o ButtonGroup com align=&quot;start&quot; na célula da direita ocupa a
        largura da célula e ancora o botão no início — sem a utility justify-self-start.
      </Typography>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: [
          "**Caso Polaris-intermediário clássico.** Sem `ButtonGroup`, o app fazia:",
          "",
          "```tsx",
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
    <Frame label='align="between" — Voltar | ações' className="w-full max-w-lg">
      <ButtonGroup align="between" aria-label="Barra da página">
        <Button variant="outline">Voltar</Button>
        <ButtonGroup aria-label="Ações">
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
          "  <ButtonGroup>…</ButtonGroup>",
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
    <Frame label="Rodapé de dialog / form" className="w-full max-w-md">
      <div className="flex flex-col gap-4">
        <Input label="Nome da proposta" defaultValue="Torre B · 1204" />
        <ButtonGroup align="end" aria-label="Ações do formulário">
          <Button variant="outline">Cancelar</Button>
          <Button type="submit">Salvar</Button>
        </ButtonGroup>
      </div>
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
    <Frame label="Cluster destrutivo + cancelar" className="w-full max-w-md">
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
    <Frame label="Um único filho — ainda assim use ButtonGroup se precisar alinhar">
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
    <div className="flex gap-6">
      <Frame label='vertical + align="start"' className="flex h-52 w-40 flex-col">
        <ButtonGroup orientation="vertical" align="start" aria-label="Menu start">
          <Button width="full">Abrir</Button>
          <Button width="full" variant="outline">
            Renomear
          </Button>
          <Button width="full" variant="destructive">
            Excluir
          </Button>
        </ButtonGroup>
      </Frame>
      <Frame label='vertical + align="between"' className="flex h-52 w-40 flex-col">
        <ButtonGroup orientation="vertical" align="between" aria-label="Menu between">
          <Button width="full">Topo</Button>
          <Button width="full" variant="outline">
            Base
          </Button>
        </ButtonGroup>
      </Frame>
    </div>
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
  render: () => (
    <div className="flex w-full max-w-lg flex-col gap-4">
      <Frame label="ButtonGroup — ações independentes (vários cliques, vários efeitos)">
        <ButtonGroup align="start" aria-label="Ações">
          <Button variant="outline">Exportar</Button>
          <Button variant="outline">Arquivar</Button>
          <Button>Novo lead</Button>
        </ButtonGroup>
      </Frame>
      <Typography variant="caption" tone="muted">
        Para escolher <strong>uma</strong> opção entre poucas (visão lista/kanban, período), use{" "}
        <code className="font-mono text-xs">SegmentedControl</code> — não force estado pressed à mão
        dentro de um ButtonGroup.
      </Typography>
    </div>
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
  render: () => (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <Typography variant="subtitle">O que fechamos com ButtonGroup</Typography>
      <Typography variant="body" tone="muted">
        Controles sem escape hatch + padrões de ação fechados. Ainda <em>não</em> é um sistema
        Stack/Inline/Columns: o restante do layout (grids de formulário, páginas, cards) continua
        com Tailwind no app.
      </Typography>
      <Frame label="Padrão fechado (ações)">
        <ButtonGroup align="between">
          <Button variant="ghost">Voltar</Button>
          <ButtonGroup>
            <Button variant="outline">Salvar rascunho</Button>
            <Button>Publicar</Button>
          </ButtonGroup>
        </ButtonGroup>
      </Frame>
      <Typography variant="caption" tone="muted">
        Se um dia a lib adotar primitivos estilo Polaris/Braid (`Stack`, `Inline`), o{" "}
        <code className="font-mono text-xs">ButtonGroup</code> continua fazendo sentido: ele é
        semântica de <em>ações</em>, não de layout genérico. Um{" "}
        <code className="font-mono text-xs">Inline</code> não sabe que são botões; o grupo sabe gap,
        wrap e o contrato de alinhamento das toolbars.
      </Typography>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: [
          "### Mapa mental",
          "",
          "1. **Hoje (AMF UI):** componentes fechados + `ButtonGroup` para ações + Tailwind para o resto.",
          "2. **Amanhã (opcional):** `FormLayout` / `Toolbar` / `FilterBar` como outros padrões de produto.",
          "3. **Polaris/Braid completo:** só se a empresa quiser dona do *ritmo de página* inteiro — outro produto, outra curva.",
          "",
          "`ButtonGroup` é o experimento D da proposta arquitetural: máximo de valor no ponto que mais gera wrapper, mínimo de superfície de API.",
        ].join("\n"),
      },
    },
  },
}

export const StacksOnPhone: Story = {
  render: () => (
    <div className="flex w-full max-w-lg flex-col gap-6">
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
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Abaixo de 640px, um grupo `auto` com duas ou mais ações de texto vira coluna, cada ação na largura toda e na ordem de leitura. Ícones e `orientation="horizontal"` continuam em linha. Reduza a janela para ver.',
      },
    },
  },
}
