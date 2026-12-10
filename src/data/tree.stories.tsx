import type { Meta, StoryObj } from "@storybook/react-vite"
import { File, Folder, Settings } from "lucide-react"
import { useState } from "react"

import { frame } from "../../.storybook/frame"
import { Card } from "./card"
import { Tree, type TreeNodeData } from "./tree"

const meta = {
  title: "Data/Tree",
  component: Tree,
  tags: ["autodocs"],
  decorators: [frame({ width: 320 })],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: [
          'Árvore hierárquica recursiva (`role="tree"` com `role="treeitem"`/`role="group"`). Suporta single-select, ícones por nó e modo controlled ou uncontrolled para expansão.',
          "",
          "**Props:**",
          "- `data: TreeNodeData[]` — nós raiz. Cada nó pode ter `children` (recursivo).",
          "- `defaultExpanded?: string[] | Set<string>` — ids inicialmente expandidos (uncontrolled).",
          "- `expanded?: string[] | Set<string>` — ids expandidos (controlado).",
          "- `onExpandedChange?: (next: Set<string>) => void` — ao abrir ou fechar um nó.",
          "- `selected?: string` / `defaultSelected?: string` — nó selecionado (controlado ou não).",
          "- `onSelectedChange?: (id: string) => void` — ao selecionar um nó.",
          '- `onLoadChildren?: (node) => void` — um nó com `hasChildren` e sem `children` pede os filhos ao abrir; uma linha "Carregando…" aparece até eles chegarem.',
          "- `labels?: Partial<TreeLabels>` — textos fixos (`loading`, `depthLimit`, `cycle`).",
          "",
          "**Clique:** a seta abre e fecha sem mudar a seleção; o nome seleciona e abre uma pasta fechada.",
          "",
          "**Teclado (padrão treeview da WAI-ARIA):** setas para cima e para baixo percorrem os itens visíveis em qualquer nível; direita abre ou entra no primeiro filho; esquerda fecha ou volta ao pai; Home e End; Enter seleciona (e abre ou fecha uma pasta); Espaço seleciona; digitar uma letra pula para o próximo item que começa com ela.",
          "",
          "Dê um nome à árvore com `aria-label` ou `aria-labelledby`.",
          "",
          "**Shape do nó (`TreeNodeData`):**",
          "```ts",
          "interface TreeNodeData {",
          "  id: string                                            // único na árvore",
          "  label: React.ReactNode                                 // texto/JSX renderizado",
          "  icon?: React.ComponentType<{ className?: string }>     // ex.: ícones do lucide-react",
          "  children?: TreeNodeData[]                              // ausente => nó folha",
          "}",
          "```",
          "",
          "**Exemplo de uso:**",
          "",
          "```tsx",
          'import { Tree, type TreeNodeData } from "@amfernandesinc/ui"',
          'import { File, Folder } from "lucide-react"',
          "",
          "const data: TreeNodeData[] = [",
          "  {",
          '    id: "src",',
          '    label: "src",',
          "    icon: Folder,",
          '    children: [{ id: "index.ts", label: "index.ts", icon: File }],',
          "  },",
          "]",
          "",
          '<Tree data={data} defaultExpanded={["src"]} />',
          "```",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    data: {
      control: "object",
      description: "Árvore de nós. Estrutura recursiva (`children` aninhados).",
      table: { type: { summary: "TreeNodeData[]" } },
    },
    defaultExpanded: {
      control: "object",
      description: "Ids inicialmente expandidos (uncontrolled).",
      table: { type: { summary: "string[]" } },
    },
    expanded: {
      control: false,
      description: "Set controlado de ids expandidos. Use junto com `onExpandedChange`.",
      table: { type: { summary: "Set<string>" } },
    },
    selected: {
      control: "text",
      description: "Id do nó selecionado (single-select).",
      table: { type: { summary: "string" } },
    },
    onSelectedChange: {
      control: false,
      description: "Disparado ao clicar em um nó.",
      table: { type: { summary: "(id: string) => void" }, category: "Eventos" },
    },
    onExpandedChange: {
      control: false,
      description: "Disparado ao expandir/colapsar um nó (modo controlled).",
      table: { type: { summary: "(next: Set<string>) => void" }, category: "Eventos" },
    },
  },
} satisfies Meta<typeof Tree>

export default meta
type Story = StoryObj<typeof meta>

const fsTree: TreeNodeData[] = [
  {
    id: "src",
    label: "src",
    icon: Folder,
    children: [
      {
        id: "components",
        label: "components",
        icon: Folder,
        children: [
          { id: "button.tsx", label: "button.tsx", icon: File },
          { id: "input.tsx", label: "input.tsx", icon: File },
        ],
      },
      { id: "index.ts", label: "index.ts", icon: File },
    ],
  },
  {
    id: "config",
    label: "config",
    icon: Folder,
    children: [{ id: "tsconfig.json", label: "tsconfig.json", icon: Settings }],
  },
  { id: "readme", label: "README.md", icon: File },
]

export const Default: Story = {
  args: {
    "aria-label": "Arquivos do projeto",
    data: fsTree,
    defaultExpanded: ["src", "components"],
  },
  render: (args) => (
    <Card padding="compact">
      <Tree {...args} />
    </Card>
  ),
}

export const Controlled: Story = {
  args: { data: fsTree },
  render: () => {
    const [expanded, setExpanded] = useState(new Set<string>(["src"]))
    const [selected, setSelected] = useState<string | undefined>("button.tsx")
    return (
      <Card padding="compact">
        <Tree
          aria-label="Arquivos do projeto"
          data={fsTree}
          expanded={expanded}
          onExpandedChange={setExpanded}
          selected={selected}
          onSelectedChange={setSelected}
        />
      </Card>
    )
  },
}

const empreendimentos: TreeNodeData[] = [
  { id: "aurora", label: "Residencial Aurora", icon: Folder, hasChildren: true },
  { id: "parque", label: "Parque das Águas", icon: Folder, hasChildren: true },
]

export const LazyChildren: Story = {
  name: "Lazy Children",
  args: { data: empreendimentos },
  render: () => {
    const [data, setData] = useState(empreendimentos)
    return (
      <Card padding="compact">
        <Tree
          aria-label="Empreendimentos"
          data={data}
          onLoadChildren={(node) => {
            // Num app real: buscar as unidades no servidor.
            window.setTimeout(() => {
              setData((current) =>
                current.map((n) =>
                  n.id === node.id
                    ? {
                        ...n,
                        children: ["Bloco A", "Bloco B", "Bloco C"].map((bloco) => ({
                          id: `${node.id}-${bloco}`,
                          label: bloco,
                          icon: Folder,
                        })),
                      }
                    : n,
                ),
              )
            }, 800)
          }}
        />
      </Card>
    )
  },
  parameters: {
    docs: {
      description: {
        story:
          'Um nó com `hasChildren` e sem `children` pede os filhos em `onLoadChildren` quando é aberto, e mostra "Carregando…" até o consumidor passar os filhos.',
      },
    },
  },
}
