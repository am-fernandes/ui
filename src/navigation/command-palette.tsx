"use client"

import { Command as CommandPrimitive } from "cmdk"
import { SearchIcon } from "lucide-react"
import * as React from "react"

import { matchesSearch } from "@/lib/text"
import { cn } from "@/lib/utils"
import { libraryClass } from "../overlays/_internal/library-class"
import { Dialog } from "../overlays/dialog"
import { mergeLabels, useLibraryLabels } from "../primitives/_internal/library-labels"

export interface CommandPaletteItem {
  /**
   * Stable identity of the item: what `value`/`onValueChange` report for it.
   * Give one whenever two items can share a label ("Exportar" in two groups,
   * two clients with the same name); without it the label is used.
   */
  id?: string
  label?: string
  icon?: React.ComponentType<{ className?: string }>
  shortcut?: string
  onSelect: () => void
  disabled?: boolean
  render?: React.ReactNode
  keywords?: string[]
}

/**
 * The cmdk value of each item. cmdk tells items apart by value only: two
 * items with the same value are highlighted together and Enter runs the
 * first. The `id` when there is one; else the label, made unique by its
 * position when another item has the same one. Items with neither (only
 * `render`) let cmdk read their text.
 */
function itemValues(groups: CommandPaletteGroup[]) {
  const labelCount = new Map<string, number>()
  for (const group of groups) {
    for (const item of group.items) {
      if (item.id == null && item.label) {
        labelCount.set(item.label, (labelCount.get(item.label) ?? 0) + 1)
      }
    }
  }
  // Values that are not text to search (an id, a label with its position):
  // the search looks at the label and keywords instead.
  const opaque = new Set<string>()
  const values = groups.map((group, gi) =>
    group.items.map((item, ii): string | undefined => {
      if (item.id != null) {
        opaque.add(item.id.trim())
        return item.id
      }
      if (!item.label) return undefined
      if (labelCount.get(item.label) === 1) return item.label
      const unique = `${item.label} (${gi + 1}.${ii + 1})`
      opaque.add(unique.trim())
      return unique
    }),
  )
  return { values, opaque }
}

/**
 * Search the way people type in Portuguese: no accents, any case
 * ("configuracoes" finds "Configurações"), in the label and the keywords.
 */
function makeFilter(opaque: Set<string>) {
  return (value: string, search: string, keywords?: string[]) => {
    const text = opaque.has(value) ? (keywords ?? []) : [value, ...(keywords ?? [])]
    return matchesSearch(text.join(" "), search) ? 1 : 0
  }
}

export interface CommandPaletteGroup {
  heading?: React.ReactNode
  items: CommandPaletteItem[]
}

export interface CommandPaletteLabels {
  /** Search input placeholder. */
  placeholder: string
  /** Empty-state message shown when no item matches the search. */
  emptyMessage: React.ReactNode
  /**
   * Loader text rendered when `loading={true}`. When it is a string it also
   * names the progress bar for screen readers.
   */
  loading: React.ReactNode
  /** Accessible name of the list of results (screen readers only). */
  list: string
}

export const defaultCommandPaletteLabels: CommandPaletteLabels = {
  placeholder: "Buscar...",
  emptyMessage: "Nenhum resultado",
  loading: "Carregando…",
  list: "Resultados",
}

const DEFAULT_LOADING_NAME = "Carregando…"

export interface CommandPaletteProps {
  open: boolean
  onOpenChange?: (open: boolean) => void
  groups: CommandPaletteGroup[]
  placeholder?: string
  emptyMessage?: React.ReactNode
  loading?: boolean
  title: string
  description?: string
  /**
   * The search term typed in the field (controlled). Pair it with
   * `onSearchChange`; leave both out and the palette keeps the term itself.
   */
  search?: string
  /**
   * Called with the typed term on every change. For a server search (a lead
   * by CPF, a contract by number) fetch with it, pass the results in
   * `groups`, show `loading` meanwhile and set `shouldFilter={false}`.
   */
  onSearchChange?: (search: string) => void
  /**
   * `false` turns the local filtering off: the palette shows exactly what
   * `groups` holds, already filtered by your server for `search`.
   * @default true
   */
  shouldFilter?: boolean
  /**
   * The highlighted item, the one Enter would choose (arrow keys and the
   * pointer move it). Not the search term: that is `search`.
   */
  value?: string
  /** Called when the highlighted item changes. See `value`. */
  onValueChange?: (value: string) => void
  /**
   * Close the palette (`onOpenChange(false)`) once an item is chosen, after
   * its `onSelect`. Set `false` for a palette that stays open between
   * commands.
   * @default true
   */
  closeOnSelect?: boolean
  /**
   * Override individual UI strings. Defaults are pt-BR. The standalone
   * `placeholder` and `emptyMessage` props still win when provided.
   */
  labels?: Partial<CommandPaletteLabels>
}

function CommandPalette({
  open,
  onOpenChange,
  groups,
  placeholder,
  emptyMessage,
  loading,
  title,
  description = "",
  search,
  onSearchChange,
  shouldFilter = true,
  value,
  onValueChange,
  closeOnSelect = true,
  labels,
}: CommandPaletteProps) {
  const mergedLabels: CommandPaletteLabels = mergeLabels(
    defaultCommandPaletteLabels,
    useLibraryLabels("commandPalette"),
    labels,
  )
  const resolvedPlaceholder = placeholder ?? mergedLabels.placeholder
  const resolvedEmptyMessage = emptyMessage ?? mergedLabels.emptyMessage
  // cmdk only reports the highlighted item when it is controlled, so the
  // palette holds it when the consumer does not.
  const [highlighted, setHighlighted] = React.useState("")
  React.useEffect(() => {
    if (!open) setHighlighted("")
  }, [open])
  const { values, opaque } = itemValues(groups)
  const filter = makeFilter(opaque)
  const handleValueChange = (next: string) => {
    if (value === undefined) setHighlighted(next)
    onValueChange?.(next)
  }
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description || undefined}
      hideCloseButton
      padding="none"
      // Title and description are for screen readers only. Hiding their text
      // was not enough: their empty rows and the gaps between them left a
      // strip above the field. The elements themselves go out of the flow.
      {...{
        [libraryClass]:
          "overflow-hidden *:data-[slot=dialog-description]:sr-only *:data-[slot=dialog-title]:sr-only",
      }}
    >
      <CommandPrimitive
        data-slot="command-palette"
        // Names the search field (cmdk renders a hidden <label> for it).
        label={title}
        value={value ?? highlighted}
        onValueChange={handleValueChange}
        shouldFilter={shouldFilter}
        filter={filter}
        className="flex h-full w-full flex-col"
      >
        <div
          data-slot="command-input-wrap"
          className="flex items-center gap-2 border-b px-3"
          cmdk-input-wrapper=""
        >
          <SearchIcon className="size-4 shrink-0 opacity-50" aria-hidden="true" />
          <CommandPrimitive.Input
            value={search}
            onValueChange={onSearchChange}
            placeholder={resolvedPlaceholder}
            className="flex w-full rounded-element bg-transparent py-3 text-sm outline-none placeholder:text-placeholder"
          />
        </div>
        <CommandPrimitive.List
          data-slot="command-list"
          label={mergedLabels.list}
          className="max-h-75 overflow-y-auto overflow-x-hidden"
        >
          {loading ? (
            <CommandPrimitive.Loading
              label={
                typeof mergedLabels.loading === "string"
                  ? mergedLabels.loading
                  : DEFAULT_LOADING_NAME
              }
              className="py-6 text-center text-sm text-muted-foreground"
            >
              {mergedLabels.loading}
            </CommandPrimitive.Loading>
          ) : (
            <CommandPrimitive.Empty className="py-6 text-center text-sm text-muted-foreground">
              {resolvedEmptyMessage}
            </CommandPrimitive.Empty>
          )}
          {groups.map((group, gi) => (
            <CommandPrimitive.Group
              // biome-ignore lint/suspicious/noArrayIndexKey: groups are positional in the prop array
              key={`g-${gi}`}
              heading={group.heading}
              className={cn(
                "overflow-hidden p-0.75 text-foreground",
                "**:[[cmdk-group-heading]]:px-2 **:[[cmdk-group-heading]]:py-1.5 **:[[cmdk-group-heading]]:text-xs **:[[cmdk-group-heading]]:font-medium **:[[cmdk-group-heading]]:text-muted-foreground",
              )}
            >
              {group.items.map((item, ii) => {
                const itemValue = values[gi]?.[ii]
                // When the value is not the label (an id, or a label made
                // unique), the label still has to be found by the search.
                const keywords =
                  item.label && itemValue !== item.label
                    ? [item.label, ...(item.keywords ?? [])]
                    : item.keywords
                return (
                  <CommandPrimitive.Item
                    key={itemValue ?? `${gi}-${ii}`}
                    value={itemValue}
                    disabled={item.disabled}
                    keywords={keywords}
                    onSelect={() => {
                      item.onSelect()
                      if (closeOnSelect) onOpenChange?.(false)
                    }}
                    className={cn(
                      "relative flex cursor-default select-none items-center gap-2 rounded-element px-2 py-1.5 text-sm outline-none transition-colors",
                      "aria-selected:state-hover",
                      // The layer is a background image, which forced colours
                      // drop, and the focus stays in the search field: the
                      // active item takes an outline there (as in Combobox).
                      "forced-colors:aria-selected:outline-2 forced-colors:aria-selected:outline-solid forced-colors:aria-selected:-outline-offset-2",
                      "data-[disabled='true']:pointer-events-none data-[disabled='true']:opacity-50",
                    )}
                  >
                    {item.render ?? (
                      <>
                        {item.icon ? <item.icon className="size-4" /> : null}
                        <span>{item.label}</span>
                        {item.shortcut ? (
                          <span className="ml-auto text-xs tracking-widest text-muted-foreground">
                            {item.shortcut}
                          </span>
                        ) : null}
                      </>
                    )}
                  </CommandPrimitive.Item>
                )
              })}
            </CommandPrimitive.Group>
          ))}
        </CommandPrimitive.List>
      </CommandPrimitive>
    </Dialog>
  )
}

CommandPalette.displayName = "CommandPalette"

export { CommandPalette }
