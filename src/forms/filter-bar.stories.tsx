import type { Meta, StoryObj } from "@storybook/react-vite"

import { Popover } from "../overlays/popover"
import { Button } from "../primitives/button"
import { Input } from "../primitives/input"
import { Combobox } from "./combobox"
import { DateRangePicker } from "./date-range-picker"
import { FilterBar } from "./filter-bar"
import { Select } from "./select"

const meta: Meta<typeof FilterBar> = {
  title: "Forms/FilterBar",
  component: FilterBar,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: [
          "A linha de filtros acima de uma lista ou tabela: um painel com os campos lado a lado, no lugar de `flex flex-wrap items-end gap-3` e de wrappers `w-56`.",
          "",
          "- Os campos ficam lado a lado, a 12px, com a largura que a lib escolhe (224px; o período, 256px, cabe as duas datas), com as caixas alinhadas embaixo. Quando falta espaço, descem para a linha de baixo. Um botão fica com a sua própria largura.",
          "- Numa barra estreita, com menos de 512px por dentro (um celular), cada campo ocupa a largura toda, um sob o outro.",
          '- Os filhos são os filtros (`Input`, `Select`, `Combobox`, `DateRangePicker`) e, no fim, os botões ("Limpar", "Filtrar"). Use `size="sm"` nos campos e nos botões.',
          '- A barra é uma `<section>`: dê um nome com `aria-label` ("Filtros").',
          "- Para enviar os filtros, ponha a barra dentro do seu `<form>`.",
          "",
          "Para só buscar dentro de uma `DataTable`, a busca dela (`searchableColumns`) basta. Para um formulário, `FormLayout`.",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    children: {
      control: false,
      description:
        'Os filtros (`Input`, `Select`, `Combobox`, `DateRangePicker`, todos com `size="sm"`) e, no fim, os botões ("Limpar", "Filtrar").',
      table: { type: { summary: "ReactNode" } },
    },
    "aria-label": {
      control: "text",
      description: 'Nome da barra para o leitor de tela: "Filtros".',
      table: { type: { summary: "string" } },
    },
    "aria-labelledby": {
      control: false,
      description: "O `id` do título que nomeia a barra, no lugar de `aria-label`.",
      table: { type: { summary: "string" } },
    },
  },
}

export default meta
type Story = StoryObj<typeof FilterBar>

export const Leads: Story = {
  args: { "aria-label": "Filtros" },
  render: (args) => (
    <FilterBar {...args}>
      <Input label="Buscar" size="sm" />
      <Select
        label="Status"
        size="sm"
        options={[
          { value: "novo", label: "Novo" },
          { value: "visita", label: "Visita marcada" },
        ]}
      />
      <Combobox
        multiple
        label="Empreendimentos"
        size="sm"
        options={[
          { value: "bosque", label: "Residencial Bosque" },
          { value: "jardins", label: "Jardins do Lago" },
        ]}
        showBadges={false}
      />
      <DateRangePicker label="Criado entre" size="sm" />
      <Button size="sm" variant="ghost">
        Limpar
      </Button>
    </FilterBar>
  ),
}

export const MoreFilters: Story = {
  args: { "aria-label": "Filtros" },
  render: (args) => (
    <FilterBar {...args}>
      <Input label="Buscar" size="sm" />
      <Select
        label="Status"
        size="sm"
        options={[
          { value: "novo", label: "Novo" },
          { value: "visita", label: "Visita marcada" },
        ]}
      />
      <Popover
        trigger={
          <Button size="sm" variant="outline">
            Mais filtros
          </Button>
        }
      >
        <Input label="Corretor" size="sm" />
      </Popover>
      <Button size="sm" variant="ghost">
        Limpar
      </Button>
    </FilterBar>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Os filtros menos usados num `Popover`. O botão que o abre fica com a sua largura e na altura das caixas, como "Limpar".',
      },
    },
  },
}
