import type { Meta, StoryObj } from "@storybook/react-vite"

import { Button } from "../primitives/button"
import { Input } from "../primitives/input"
import { Combobox } from "./combobox"
import { DateRangePicker } from "./date-range-picker"
import { FilterBar } from "./filter-bar"
import { Select } from "./select"

const meta: Meta<typeof FilterBar> = {
  title: "Forms/FilterBar",
  component: FilterBar,
  parameters: {
    docs: {
      description: {
        component: [
          "A linha de filtros acima de uma lista ou tabela, no lugar de `flex flex-wrap items-end gap-3` e de wrappers `w-56`.",
          "",
          "- Os campos ficam lado a lado com a largura que a lib escolhe (224px; o período, 256px, cabe as duas datas), com as caixas alinhadas embaixo.",
          "- Numa barra estreita (celular), cada campo ocupa a largura toda.",
          '- Use `size="sm"` nos campos e nos botões. Para enviar, ponha a barra dentro do seu `<form>`.',
        ].join("\n"),
      },
    },
  },
}

export default meta
type Story = StoryObj<typeof FilterBar>

export const Leads: Story = {
  render: () => (
    <FilterBar aria-label="Filtros">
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
