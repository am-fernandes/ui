<!-- Gerado por `bun run skill:api` a partir de src/. Não edite à mão: o teste scripts/lib/skill-api.test.ts falha se este arquivo e o código divergirem. -->

# API: Overlays e feedback

## `overlays/_internal/content-props`

### OverlayContentProps

`import type { OverlayContentProps } from "@amfernandesinc/ui"`

Attributes for an overlay's content panel: `id`, `data-*`, `aria-*`, `title`, `lang` and handlers, the same closed list as every component (`ClosedDomProps`). Spread before the overlay's own props, so what the overlay needs to work (its `data-slot`, its handlers, its classes) wins.

```ts
export type OverlayContentProps = Omit<
  ClosedDomProps<React.ComponentPropsWithoutRef<"div">>,
  "children" | "dir"
> & { [key: `data-${string}`]: string | undefined }
```

## `overlays/_internal/modal-state`

### ModalFooter

`import type { ModalFooter } from "@amfernandesinc/ui"`

What the footer of a modal (Dialog, Sheet) can be.

```ts
export type ModalFooter = React.ReactNode | ((helpers: ModalFooterHelpers) => React.ReactNode)
```

### ModalFooterHelpers

`import type { ModalFooterHelpers } from "@amfernandesinc/ui"`

```ts
export interface ModalFooterHelpers {
  /**
   * Closes the modal, as the X does: `onOpenChange(false)` is called and
   * focus goes back. For "Cancelar" in an uncontrolled modal.
   */
  close: () => void
}
```

## `overlays/alert` — `@amfernandesinc/ui/alert`

### Alert

`import { Alert } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/alert"`

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `variant` | `AlertVariant` | `"default"` | — |
| `title` | `React.ReactNode` | — | — |
| `description` | `React.ReactNode` | — | — |
| `icon` | `React.ReactNode` | — | — |
| `action` | `React.ReactNode` | — | — |
| `ref` | `React.Ref<HTMLDivElement>` | — | — |

Repassa também: os atributos HTML da lista fechada da lib (`id`, `title`, `lang`, `dir`, `role`, `tabIndex`, `aria-*`, eventos `on*`, e os de formulário de um campo ou botão).

### AlertProps

`import type { AlertProps } from "@amfernandesinc/ui"`

```ts
export interface AlertProps
  extends Omit<ClosedDomProps<React.HTMLAttributes<HTMLDivElement>>, "title"> {
  /** @default "default" */
  variant?: AlertVariant
  title?: React.ReactNode
  description?: React.ReactNode
  icon?: React.ReactNode
  action?: React.ReactNode
  ref?: React.Ref<HTMLDivElement>
}
```

### AlertVariant

`import type { AlertVariant } from "@amfernandesinc/ui"`

The tone of an `Alert`: neutral, or the status it reports.

```ts
export type AlertVariant = NonNullable<VariantProps<typeof alertVariants>["variant"]>
```

## `overlays/alert-dialog` — `@amfernandesinc/ui/alert-dialog`

### AlertDialog

`import { AlertDialog } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/alert-dialog"`

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `trigger` | `React.ReactNode` | — | — |
| `title` | `React.ReactNode` | **obrigatória** | — |
| `description` | `React.ReactNode` | — | What happens if the user confirms ("Esta ação não pode ser desfeita."). Optional, but an alert dialog should have one: it is what a screen reader reads after the title, and Radix warns in development without it. |
| `open` | `boolean` | — | — |
| `defaultOpen` | `boolean` | — | — |
| `onOpenChange` | `(open: boolean) => void` | — | — |
| `onConfirm` | `() => void \| Promise<unknown>` | **obrigatória** | Called on the confirm button. Return a Promise (the request behind "Aprovar") and the dialog waits for it: the button shows a spinner, both buttons and Escape are ignored, the dialog closes when it resolves and stays open when it rejects, so the consumer can show the error inside it (in `children`) or in a toast and the user can try again. |
| `onCancel` | `() => void` | — | Called on "Cancelar" and on Escape. |
| `confirmLabel` | `string` | — | The confirm button, as a verb ("Excluir proposta"). Defaults to the `UIProvider`'s `labels.alertDialog.confirm`, or "Confirmar". |
| `cancelLabel` | `string` | — | Defaults to the `UIProvider`'s `labels.alertDialog.cancel`, or "Cancelar". |
| `tone` | `AlertDialogTone` | `"default"` | What the confirmation does: `"destructive"` (delete, cancel a contract, remove access) paints the confirm button red; `"default"` for the rest (publish, send, activate). A confirmation is never a ghost or a link. |
| `children` | `React.ReactNode` | — | — |
| `onCloseAutoFocus` | `(event: Event) => void` | — | Handler do foco ao fechar. Por padrão o foco volta para o `trigger`; sem `trigger` (aberto por `open`, a partir de um botão da página ou de um item de menu), volta para o elemento que tinha o foco quando o diálogo abriu. Chame `event.preventDefault()` para mandar o foco para outro lugar. |
| `ref` | `React.Ref<HTMLDivElement>` | — | The content panel (`[data-slot="alert-dialog-content"]`). |
| `contentProps` | `OverlayContentProps` | — | Attributes for the content panel: `id`, `data-*`, `aria-*`, handlers. The overlay's own props win over these. |

### defaultAlertDialogLabels

`import { defaultAlertDialogLabels } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/alert-dialog"`

```ts
const defaultAlertDialogLabels: AlertDialogLabels = {
  confirm: "Confirmar",
  cancel: "Cancelar",
}
```

### AlertDialogLabels

`import type { AlertDialogLabels } from "@amfernandesinc/ui"`

The library's texts in `AlertDialog`, when it gives no labels of its own.

```ts
export interface AlertDialogLabels {
  /** The confirm button. `confirmLabel` wins over it. */
  confirm: string
  /** The cancel button. `cancelLabel` wins over it. */
  cancel: string
}
```

### AlertDialogProps

`import type { AlertDialogProps } from "@amfernandesinc/ui"`

```ts
export interface AlertDialogProps {
  trigger?: React.ReactNode
  title: React.ReactNode
  /**
   * What happens if the user confirms ("Esta ação não pode ser desfeita.").
   * Optional, but an alert dialog should have one: it is what a screen
   * reader reads after the title, and Radix warns in development without it.
   */
  description?: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /**
   * Called on the confirm button. Return a Promise (the request behind
   * "Aprovar") and the dialog waits for it: the button shows a spinner, both
   * buttons and Escape are ignored, the dialog closes when it resolves and
   * stays open when it rejects, so the consumer can show the error inside it
   * (in `children`) or in a toast and the user can try again.
   */
  // biome-ignore lint/suspicious/noConfusingVoidType: a handler that returns nothing (any function the consumer already has), or a Promise to wait for
  onConfirm: () => void | Promise<unknown>
  /** Called on "Cancelar" and on Escape. */
  onCancel?: () => void
  /**
   * The confirm button, as a verb ("Excluir proposta"). Defaults to the
   * `UIProvider`'s `labels.alertDialog.confirm`, or "Confirmar".
   */
  confirmLabel?: string
  /** Defaults to the `UIProvider`'s `labels.alertDialog.cancel`, or "Cancelar". */
  cancelLabel?: string
  /**
   * What the confirmation does: `"destructive"` (delete, cancel a contract,
   * remove access) paints the confirm button red; `"default"` for the rest
   * (publish, send, activate). A confirmation is never a ghost or a link.
   * @default "default"
   */
  tone?: AlertDialogTone
  children?: React.ReactNode
  /**
   * Handler do foco ao fechar. Por padrão o foco volta para o `trigger`; sem
   * `trigger` (aberto por `open`, a partir de um botão da página ou de um item
   * de menu), volta para o elemento que tinha o foco quando o diálogo abriu.
   * Chame `event.preventDefault()` para mandar o foco para outro lugar.
   */
  onCloseAutoFocus?: (event: Event) => void
  /** The content panel (`[data-slot="alert-dialog-content"]`). */
  ref?: React.Ref<HTMLDivElement>
  /**
   * Attributes for the content panel: `id`, `data-*`, `aria-*`, handlers.
   * The overlay's own props win over these.
   */
  contentProps?: OverlayContentProps
}
```

### AlertDialogTone

`import type { AlertDialogTone } from "@amfernandesinc/ui"`

What an `AlertDialog` confirms: an ordinary action, or one that destroys.

```ts
export type AlertDialogTone = "default" | "destructive"
```

## `overlays/collapsible` — `@amfernandesinc/ui/collapsible`

### Collapsible

`import { Collapsible } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/collapsible"`

As props são uma união: cada forma abaixo é um jeito de usar o componente.

#### `CollapsibleBaseProps & CollapsibleTitleProps`

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `triggerSide` | `"left" \| "right"` | `"right"` | — |
| `triggerLabel` | `string` | — | Name of the default trigger when it has no `title`. Defaults to the `UIProvider`'s `labels.collapsible.toggle`, or "Alternar seção". |
| `defaultOpen` | `boolean` | — | — |
| `open` | `boolean` | — | — |
| `onOpenChange` | `(open: boolean) => void` | — | — |
| `disabled` | `boolean` | — | The section cannot be opened or closed: the trigger is disabled (and the default one looks it). An open section stays readable. |
| `keepMounted` | `boolean` | `false` | Keep the content in the DOM while closed (hidden, out of the tab order), so the uncontrolled fields of a collapsed section keep what was typed. Closing then happens at once, without the collapse animation. |
| `children` | `React.ReactNode` | **obrigatória** | — |
| `title` | `React.ReactNode` | — | Text of the default trigger. |
| `trigger` | `never` | — | — |

#### `CollapsibleBaseProps & CollapsibleTriggerProps`

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `triggerSide` | `"left" \| "right"` | `"right"` | — |
| `triggerLabel` | `string` | — | Name of the default trigger when it has no `title`. Defaults to the `UIProvider`'s `labels.collapsible.toggle`, or "Alternar seção". |
| `defaultOpen` | `boolean` | — | — |
| `open` | `boolean` | — | — |
| `onOpenChange` | `(open: boolean) => void` | — | — |
| `disabled` | `boolean` | — | The section cannot be opened or closed: the trigger is disabled (and the default one looks it). An open section stays readable. |
| `keepMounted` | `boolean` | `false` | Keep the content in the DOM while closed (hidden, out of the tab order), so the uncontrolled fields of a collapsed section keep what was typed. Closing then happens at once, without the collapse animation. |
| `children` | `React.ReactNode` | **obrigatória** | — |
| `trigger` | `React.ReactNode` | **obrigatória** | Replaces the default chevron button: one element that takes a ref and spreads props (a `Button`). It gets `aria-expanded` and `disabled`. |
| `title` | `never` | — | — |


### defaultCollapsibleLabels

`import { defaultCollapsibleLabels } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/collapsible"`

```ts
const defaultCollapsibleLabels: CollapsibleLabels = {
  toggle: "Alternar seção",
}
```

### CollapsibleLabels

`import type { CollapsibleLabels } from "@amfernandesinc/ui"`

The library's texts in `Collapsible`.

```ts
export interface CollapsibleLabels {
  /** Name of the default trigger when it has no `title`. `triggerLabel` wins over it. */
  toggle: string
}
```

### CollapsibleProps

`import type { CollapsibleProps } from "@amfernandesinc/ui"`

```ts
export type CollapsibleProps = CollapsibleBaseProps &
  (CollapsibleTitleProps | CollapsibleTriggerProps)
```

## `overlays/dialog` — `@amfernandesinc/ui/dialog`

### Dialog

`import { Dialog } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/dialog"`

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `trigger` | `React.ReactNode` | — | Element that opens the dialog. Omit for fully controlled use. |
| `title` | `React.ReactNode` | **obrigatória** | Required for a11y (Radix logs a warning otherwise). |
| `description` | `React.ReactNode` | — | — |
| `children` | `React.ReactNode` | — | Body content, between the header and the footer. The dialog never grows past the screen: when the body is taller than the room left, it scrolls and title, description and footer stay in place. |
| `footer` | `ModalFooter` | — | Footer slot (renders flex-end justify with gap-2). Stays at the bottom. Also takes a function, which receives `close`: the way an uncontrolled modal closes from "Cancelar". ```tsx footer={({ close }) => ( <> <Button variant="outline" onClick={close}>Cancelar</Button> <Button type="submit" form="proposta">Salvar</Button> </> )} ``` |
| `primaryAction` | `PrimaryActionSpec` | — | The main action, as data: the library draws the filled button (red with `tone: "destructive"`) at the right of the footer. It closes the modal when its `onClick` returns or its Promise resolves (with a spinner meanwhile), and stays open when it throws or rejects. With `form`, it submits the form in the body and your `onSubmit` decides. Prefer this to `footer`. |
| `secondaryAction` | `ActionSpec` | — | The second action, outlined, before the main one. Without `onClick`, `href` or `form`, it only closes the modal: `{ label: "Cancelar" }`. With an `onClick` ("Limpar"), it runs it and the modal stays open. |
| `open` | `boolean` | — | — |
| `defaultOpen` | `boolean` | — | — |
| `onOpenChange` | `(open: boolean) => void` | — | — |
| `dismissible` | `boolean` | `true` | When `false`, prevents Escape key and overlay click from closing the dialog, and hides the X close button. Useful for required confirmations or step flows. Default `true`. |
| `hideCloseButton` | `boolean` | `false` | — |
| `closeLabel` | `string` | — | Name of the X. Defaults to the `UIProvider`'s `labels.dialog.close`, or `defaultDialogLabels.close` ("Fechar"). |
| `onOpenAutoFocus` | `(event: Event) => void` | — | Handler do auto-focus do Radix ao abrir (ex.: direcionar o foco inicial). |
| `onCloseAutoFocus` | `(event: Event) => void` | — | Handler do foco ao fechar. Por padrão o foco volta para o `trigger`; sem `trigger` (aberto por `open`, a partir de um botão da página ou de um item de menu), volta para o elemento que tinha o foco quando o diálogo abriu. Chame `event.preventDefault()` para mandar o foco para outro lugar. |
| `size` | `"sm" \| "md" \| "lg" \| "xl"` | `"md"` | Visual size of the modal. |
| `padding` | `"default" \| "compact" \| "none"` | `"default"` | Inner spacing of the panel, on the same scale as `Card` and `Popover`: `"default"` 24px, `"compact"` 16px (a short confirmation, a dense form), `"none"` for edge-to-edge content (command lists, media lightboxes). |
| `ref` | `React.Ref<HTMLDivElement>` | — | The content panel (`[data-slot="dialog-content"]`). |
| `contentProps` | `OverlayContentProps` | — | Attributes for the content panel: `id`, `data-*`, `aria-*`, handlers. The overlay's own props win over these. |

### defaultDialogLabels

`import { defaultDialogLabels } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/dialog"`

```ts
const defaultDialogLabels: DialogLabels = {
  close: "Fechar",
}
```

### DialogLabels

`import type { DialogLabels } from "@amfernandesinc/ui"`

The library's texts in `Dialog` and `Sheet`.

```ts
export interface DialogLabels {
  /** Name of the X. A modal's own `closeLabel` wins over it. */
  close: string
}
```

### DialogProps

`import type { DialogProps } from "@amfernandesinc/ui"`

```ts
export interface DialogProps {
  /** Element that opens the dialog. Omit for fully controlled use. */
  trigger?: React.ReactNode
  /** Required for a11y (Radix logs a warning otherwise). */
  title: React.ReactNode
  description?: React.ReactNode
  /**
   * Body content, between the header and the footer. The dialog never grows
   * past the screen: when the body is taller than the room left, it scrolls
   * and title, description and footer stay in place.
   */
  children?: React.ReactNode
  /**
   * Footer slot (renders flex-end justify with gap-2). Stays at the bottom.
   *
   * Also takes a function, which receives `close`: the way an uncontrolled
   * modal closes from "Cancelar".
   *
   * ```tsx
   * footer={({ close }) => (
   *   <>
   *     <Button variant="outline" onClick={close}>Cancelar</Button>
   *     <Button type="submit" form="proposta">Salvar</Button>
   *   </>
   * )}
   * ```
   */
  footer?: ModalFooter
  /**
   * The main action, as data: the library draws the filled button (red with
   * `tone: "destructive"`) at the right of the footer. It closes the modal
   * when its `onClick` returns or its Promise resolves (with a spinner
   * meanwhile), and stays open when it throws or rejects. With `form`, it
   * submits the form in the body and your `onSubmit` decides. Prefer this to
   * `footer`.
   */
  primaryAction?: PrimaryActionSpec
  /**
   * The second action, outlined, before the main one. Without `onClick`,
   * `href` or `form`, it only closes the modal: `{ label: "Cancelar" }`.
   * With an `onClick` ("Limpar"), it runs it and the modal stays open.
   */
  secondaryAction?: ActionSpec
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /**
   * When `false`, prevents Escape key and overlay click from closing the dialog,
   * and hides the X close button. Useful for required confirmations or step flows.
   * Default `true`.
   */
  dismissible?: boolean
  hideCloseButton?: boolean
  /**
   * Name of the X. Defaults to the `UIProvider`'s `labels.dialog.close`, or
   * `defaultDialogLabels.close` ("Fechar").
   */
  closeLabel?: string
  /** Handler do auto-focus do Radix ao abrir (ex.: direcionar o foco inicial). */
  onOpenAutoFocus?: (event: Event) => void
  /**
   * Handler do foco ao fechar. Por padrão o foco volta para o `trigger`; sem
   * `trigger` (aberto por `open`, a partir de um botão da página ou de um item
   * de menu), volta para o elemento que tinha o foco quando o diálogo abriu.
   * Chame `event.preventDefault()` para mandar o foco para outro lugar.
   */
  onCloseAutoFocus?: (event: Event) => void
  /** Visual size of the modal. */
  size?: "sm" | "md" | "lg" | "xl"
  /**
   * Inner spacing of the panel, on the same scale as `Card` and `Popover`:
   * `"default"` 24px, `"compact"` 16px (a short confirmation, a dense form),
   * `"none"` for edge-to-edge content (command lists, media lightboxes).
   * @default "default"
   */
  padding?: "default" | "compact" | "none"
  /** The content panel (`[data-slot="dialog-content"]`). */
  ref?: React.Ref<HTMLDivElement>
  /**
   * Attributes for the content panel: `id`, `data-*`, `aria-*`, handlers.
   * The overlay's own props win over these.
   */
  contentProps?: OverlayContentProps
}
```

## `overlays/dropdown-menu` — `@amfernandesinc/ui/dropdown-menu`

### DropdownMenu

`import { DropdownMenu } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/dropdown-menu"`

Menu of actions anchored to a trigger. Data-driven: describe the rows in `items` (actions, links, checkboxes, radio groups, labelled groups, separators and submenus) and the component renders them with full keyboard support (arrows, Home/End, typeahead, Escape returns focus). For page navigation use `AppShell`/`Tabs`; for picking a form value use `Combobox`.

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `trigger` | `React.ReactNode` | **obrigatória** | Element that opens the menu — usually a `Button` or an `IconButton`. It receives the trigger props and ref, so it must be a single element that spreads props onto a focusable node. |
| `items` | `DropdownMenuEntry[]` | **obrigatória** | — |
| `open` | `boolean` | — | — |
| `defaultOpen` | `boolean` | — | — |
| `onOpenChange` | `(open: boolean) => void` | — | — |
| `side` | `"top" \| "right" \| "bottom" \| "left"` | `"bottom"` | Where the menu opens. The gap to the trigger (4px) is the library's. |
| `align` | `"start" \| "center" \| "end"` | `"start"` | — |
| `modal` | `boolean` | `true` | When `true` (default) the rest of the page is inert while the menu is open: a click outside only closes it. Set `false` for the "…" menu of a table row: with one row's menu open, a click on another row's "…" closes it and opens that one at once (with `modal`, it takes two clicks). Also for a menu inside a toolbar that must keep scrolling. |
| `ref` | `React.Ref<HTMLDivElement>` | — | The menu panel (`[data-slot="dropdown-menu-content"]`). |
| `contentProps` | `OverlayContentProps` | — | Attributes for the menu panel: `id`, `data-*`, `aria-*`, handlers. The menu's own props win over these (its key and pointer handlers among them). |

### DropdownMenuActionItem

`import type { DropdownMenuActionItem } from "@amfernandesinc/ui"`

Action row. The default entry type — `type` can be omitted.

```ts
export interface DropdownMenuActionItem {
  type?: "item"
  /** Stable React key. Needed only when the list reorders or filters. */
  id?: string
  label: React.ReactNode
  icon?: MenuIcon
  /** Hint on the right, e.g. "⌘D". Display only — wire the shortcut yourself. */
  shortcut?: string
  onSelect?: () => void
  /**
   * Turns the row into a real link (middle-click / ⌘-click keep working).
   * Unsafe protocols (`javascript:`, `vbscript:`, `file:`…) are dropped and
   * the row falls back to a plain action.
   */
  href?: string
  /** Link target. `"_blank"` also sets `rel="noopener noreferrer"`. */
  target?: React.HTMLAttributeAnchorTarget
  /** `"destructive"` paints the row in the error colour (delete, archive). */
  variant?: "default" | "destructive"
  disabled?: boolean
  /** Keep the menu open after selecting (e.g. a counter you click repeatedly). */
  keepOpen?: boolean
}
```

### DropdownMenuCheckboxItem

`import type { DropdownMenuCheckboxItem } from "@amfernandesinc/ui"`

Row with a check mark, for independent on/off options.

```ts
export interface DropdownMenuCheckboxItem {
  type: "checkbox"
  id?: string
  label: React.ReactNode
  icon?: MenuIcon
  shortcut?: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  disabled?: boolean
  /** Keep the menu open after toggling (e.g. show/hide several columns). */
  keepOpen?: boolean
}
```

### DropdownMenuEntry

`import type { DropdownMenuEntry } from "@amfernandesinc/ui"`

```ts
export type DropdownMenuEntry =
  | DropdownMenuActionItem
  | DropdownMenuCheckboxItem
  | DropdownMenuRadioGroup
  | DropdownMenuGroup
  | DropdownMenuSubmenu
  | DropdownMenuSeparator
```

### DropdownMenuGroup

`import type { DropdownMenuGroup } from "@amfernandesinc/ui"`

Labelled section of rows.

```ts
export interface DropdownMenuGroup {
  type: "group"
  id?: string
  label?: React.ReactNode
  items: DropdownMenuEntry[]
}
```

### DropdownMenuProps

`import type { DropdownMenuProps } from "@amfernandesinc/ui"`

```ts
export interface DropdownMenuProps {
  /**
   * Element that opens the menu — usually a `Button` or an `IconButton`. It
   * receives the trigger props and ref, so it must be a single element that
   * spreads props onto a focusable node.
   */
  trigger: React.ReactNode
  items: DropdownMenuEntry[]
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /**
   * Where the menu opens. The gap to the trigger (4px) is the library's.
   * @default "bottom"
   */
  side?: "top" | "right" | "bottom" | "left"
  /** @default "start" */
  align?: "start" | "center" | "end"
  /**
   * When `true` (default) the rest of the page is inert while the menu is
   * open: a click outside only closes it.
   *
   * Set `false` for the "…" menu of a table row: with one row's menu open, a
   * click on another row's "…" closes it and opens that one at once (with
   * `modal`, it takes two clicks). Also for a menu inside a toolbar that must
   * keep scrolling.
   * @default true
   */
  modal?: boolean
  /** The menu panel (`[data-slot="dropdown-menu-content"]`). */
  ref?: React.Ref<HTMLDivElement>
  /**
   * Attributes for the menu panel: `id`, `data-*`, `aria-*`, handlers. The
   * menu's own props win over these (its key and pointer handlers among them).
   */
  contentProps?: OverlayContentProps
}
```

### DropdownMenuRadioGroup

`import type { DropdownMenuRadioGroup } from "@amfernandesinc/ui"`

Mutually exclusive options (sort order, density…).

```ts
export interface DropdownMenuRadioGroup {
  type: "radio"
  id?: string
  /** Optional heading above the options. */
  label?: React.ReactNode
  value: string
  onValueChange: (value: string) => void
  options: DropdownMenuRadioOption[]
  keepOpen?: boolean
}
```

### DropdownMenuRadioOption

`import type { DropdownMenuRadioOption } from "@amfernandesinc/ui"`

```ts
export interface DropdownMenuRadioOption {
  value: string
  label: React.ReactNode
  icon?: MenuIcon
  disabled?: boolean
}
```

### DropdownMenuSeparator

`import type { DropdownMenuSeparator } from "@amfernandesinc/ui"`

```ts
export interface DropdownMenuSeparator {
  type: "separator"
  id?: string
}
```

### DropdownMenuSubmenu

`import type { DropdownMenuSubmenu } from "@amfernandesinc/ui"`

Row that opens a nested menu to the side.

```ts
export interface DropdownMenuSubmenu {
  type: "submenu"
  id?: string
  label: React.ReactNode
  icon?: MenuIcon
  disabled?: boolean
  items: DropdownMenuEntry[]
}
```

## `overlays/popover` — `@amfernandesinc/ui/popover`

### Popover

`import { Popover } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/popover"`

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `trigger` | `React.ReactNode` | — | Element that opens and closes the popover, and that it points at. |
| `anchor` | `React.ReactNode` | — | Element the popover points at without opening it: a table cell, a field, a line of text. Open it with `open`. Use it instead of `trigger` when something else opens the popover; without either one the popover has nowhere to go. |
| `children` | `React.ReactNode` | — | — |
| `open` | `boolean` | — | — |
| `defaultOpen` | `boolean` | — | — |
| `onOpenChange` | `(open: boolean) => void` | — | — |
| `align` | `"start" \| "center" \| "end"` | `"center"` | — |
| `side` | `"top" \| "right" \| "bottom" \| "left"` | — | Where the panel opens. The gap to the trigger (4px) and the room kept from the edges of the screen (8px) are the library's. |
| `width` | `PopoverWidth` | `"md"` | Panel width on the closed scale: `sm` 224px, `md` 288px, `lg` 384px, `auto` hugs content, `trigger` matches the trigger width. |
| `padding` | `PopoverPadding` | `"default"` | Inner spacing: `"default"` 16px, `"compact"` 5px (lists, mini calendars), `"none"` 0px (edge-to-edge panels). |
| `modal` | `boolean` | — | — |
| `aria-label` | `string` | — | Name of the popover, which is a `role="dialog"`: "Filtros", "Cidades". Without this or `aria-labelledby` it is named by its trigger; with neither a name nor a trigger, a warning in development. |
| `aria-labelledby` | `string` | — | Id of the element that names the popover (its title). |
| `onInteractOutside` | `PopoverContentProps["onInteractOutside"]` | — | — |
| `onPointerDownOutside` | `PopoverContentProps["onPointerDownOutside"]` | — | — |
| `onFocusOutside` | `PopoverContentProps["onFocusOutside"]` | — | — |
| `onEscapeKeyDown` | `PopoverContentProps["onEscapeKeyDown"]` | — | — |
| `ref` | `React.Ref<HTMLDivElement>` | — | The content panel (`[data-slot="popover-content"]`). |
| `contentProps` | `OverlayContentProps` | — | Attributes for the content panel: `id`, `data-*`, `aria-*`, handlers. The overlay's own props win over these. |

### PopoverPadding

`import type { PopoverPadding } from "@amfernandesinc/ui"`

```ts
export type PopoverPadding = "default" | "compact" | "none"
```

### PopoverProps

`import type { PopoverProps } from "@amfernandesinc/ui"`

```ts
export interface PopoverProps {
  /** Element that opens and closes the popover, and that it points at. */
  trigger?: React.ReactNode
  /**
   * Element the popover points at without opening it: a table cell, a field,
   * a line of text. Open it with `open`. Use it instead of `trigger` when
   * something else opens the popover; without either one the popover has
   * nowhere to go.
   */
  anchor?: React.ReactNode
  children?: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  align?: "start" | "center" | "end"
  /**
   * Where the panel opens. The gap to the trigger (4px) and the room kept
   * from the edges of the screen (8px) are the library's.
   */
  side?: "top" | "right" | "bottom" | "left"
  /**
   * Panel width on the closed scale: `sm` 224px, `md` 288px, `lg` 384px,
   * `auto` hugs content, `trigger` matches the trigger width.
   * @default "md"
   */
  width?: PopoverWidth
  /**
   * Inner spacing: `"default"` 16px, `"compact"` 5px (lists, mini calendars),
   * `"none"` 0px (edge-to-edge panels).
   * @default "default"
   */
  padding?: PopoverPadding
  modal?: boolean
  /**
   * Name of the popover, which is a `role="dialog"`: "Filtros", "Cidades".
   * Without this or `aria-labelledby` it is named by its trigger; with
   * neither a name nor a trigger, a warning in development.
   */
  "aria-label"?: string
  /** Id of the element that names the popover (its title). */
  "aria-labelledby"?: string
  onInteractOutside?: PopoverContentProps["onInteractOutside"]
  onPointerDownOutside?: PopoverContentProps["onPointerDownOutside"]
  onFocusOutside?: PopoverContentProps["onFocusOutside"]
  onEscapeKeyDown?: PopoverContentProps["onEscapeKeyDown"]
  /** The content panel (`[data-slot="popover-content"]`). */
  ref?: React.Ref<HTMLDivElement>
  /**
   * Attributes for the content panel: `id`, `data-*`, `aria-*`, handlers.
   * The overlay's own props win over these.
   */
  contentProps?: OverlayContentProps
}
```

### PopoverWidth

`import type { PopoverWidth } from "@amfernandesinc/ui"`

```ts
export type PopoverWidth = "sm" | "md" | "lg" | "auto" | "trigger"
```

## `overlays/progress` — `@amfernandesinc/ui/progress`

### Progress

`import { Progress } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/progress"`

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `value` | `number \| null` | — | How far it got, from 0 to `max`. `null` or `undefined`: indeterminate (it is running, nobody knows how long it takes), drawn as a moving segment. |
| `max` | `number` | `100` | The value of "done": 7 for step 3 of 7. |
| `size` | `ProgressSize` | `"md"` | Track height: `"sm"` 4px (compact rows, uploads), `"md"` 8px (default). |
| `label` | `string` | — | What is running ("Enviando documentos"), shown above the bar and naming it. Without it, name the bar with `aria-label` or `aria-labelledby`. |
| `ref` | `React.Ref<React.ComponentRef<typeof ProgressPrimitive.Root>>` | — | — |

Repassa também: props de `@radix-ui/react-progress` (`ProgressProps`); os atributos HTML da lista fechada da lib (`id`, `title`, `lang`, `dir`, `role`, `tabIndex`, `aria-*`, eventos `on*`, e os de formulário de um campo ou botão).

### ProgressProps

`import type { ProgressProps } from "@amfernandesinc/ui"`

```ts
export interface ProgressProps
  extends Omit<
    ClosedDomProps<
      React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root>,
      never,
      React.HTMLAttributes<HTMLDivElement>
    >,
    "value" | "max" | "asChild"
  > {
  /**
   * How far it got, from 0 to `max`. `null` or `undefined`: indeterminate (it
   * is running, nobody knows how long it takes), drawn as a moving segment.
   */
  value?: number | null
  /** The value of "done": 7 for step 3 of 7. @default 100 */
  max?: number
  /** Track height: `"sm"` 4px (compact rows, uploads), `"md"` 8px (default). @default "md" */
  size?: ProgressSize
  /**
   * What is running ("Enviando documentos"), shown above the bar and naming
   * it. Without it, name the bar with `aria-label` or `aria-labelledby`.
   */
  label?: string
  ref?: React.Ref<React.ComponentRef<typeof ProgressPrimitive.Root>>
}
```

### ProgressSize

`import type { ProgressSize } from "@amfernandesinc/ui"`

```ts
export type ProgressSize = "sm" | "md"
```

## `overlays/sheet` — `@amfernandesinc/ui/sheet`

### Sheet

`import { Sheet } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/sheet"`

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `side` | `SheetSide` | `"right"` | — |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | Width of a side panel (`left`, `right`) from the `sm` breakpoint up: `sm` 320px, `md` 384px, `lg` 672px. Below it, 3/4 of the screen. Top and bottom panels take the whole width. |
| `trigger` | `React.ReactNode` | — | — |
| `title` | `React.ReactNode` | **obrigatória** | — |
| `description` | `React.ReactNode` | — | — |
| `children` | `React.ReactNode` | — | Body of the panel. It takes the room between the header and the footer and scrolls when its content is taller than that. |
| `footer` | `ModalFooter` | — | Footer slot, at the bottom of the panel (flex-end, gap-2). Also takes a function, which receives `close`: the way an uncontrolled modal closes from "Cancelar". ```tsx footer={({ close }) => ( <> <Button variant="outline" onClick={close}>Cancelar</Button> <Button type="submit" form="proposta">Salvar</Button> </> )} ``` |
| `primaryAction` | `PrimaryActionSpec` | — | The main action, as data: the library draws the filled button (red with `tone: "destructive"`) at the right of the footer. It closes the modal when its `onClick` returns or its Promise resolves (with a spinner meanwhile), and stays open when it throws or rejects. With `form`, it submits the form in the body and your `onSubmit` decides. Prefer this to `footer`. |
| `secondaryAction` | `ActionSpec` | — | The second action, outlined, before the main one. Without `onClick`, `href` or `form`, it only closes the modal: `{ label: "Cancelar" }`. With an `onClick` ("Limpar"), it runs it and the modal stays open. |
| `open` | `boolean` | — | — |
| `defaultOpen` | `boolean` | — | — |
| `onOpenChange` | `(open: boolean) => void` | — | — |
| `dismissible` | `boolean` | `true` | When `false`, Escape and a press outside do not close the panel, and the X is hidden: for a step that has to end on one of the footer's buttons. |
| `closeLabel` | `string` | — | Name of the X. Defaults to the `UIProvider`'s `labels.dialog.close`, or `defaultDialogLabels.close` ("Fechar"). |
| `hideCloseButton` | `boolean` | `false` | — |
| `onOpenAutoFocus` | `(event: Event) => void` | — | Radix's auto-focus on open (e.g. to choose the first focused field). |
| `onCloseAutoFocus` | `(event: Event) => void` | — | Handler do foco ao fechar. Por padrão o foco volta para o `trigger`; sem `trigger` (aberto por `open`, a partir de um botão da página ou de um item de menu), volta para o elemento que tinha o foco quando o painel abriu. Chame `event.preventDefault()` para mandar o foco para outro lugar. |
| `ref` | `React.Ref<HTMLDivElement>` | — | The content panel (`[data-slot="sheet-content"]`). |
| `contentProps` | `OverlayContentProps` | — | Attributes for the content panel: `id`, `data-*`, `aria-*`, handlers. The overlay's own props win over these. |

### SheetProps

`import type { SheetProps } from "@amfernandesinc/ui"`

```ts
export interface SheetProps {
  /** @default "right" */
  side?: SheetSide
  /**
   * Width of a side panel (`left`, `right`) from the `sm` breakpoint up:
   * `sm` 320px, `md` 384px, `lg` 672px. Below it, 3/4 of the screen. Top and
   * bottom panels take the whole width.
   * @default "md"
   */
  size?: "sm" | "md" | "lg"
  trigger?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  /**
   * Body of the panel. It takes the room between the header and the footer
   * and scrolls when its content is taller than that.
   */
  children?: React.ReactNode
  /**
   * Footer slot, at the bottom of the panel (flex-end, gap-2).
   *
   * Also takes a function, which receives `close`: the way an uncontrolled
   * modal closes from "Cancelar".
   *
   * ```tsx
   * footer={({ close }) => (
   *   <>
   *     <Button variant="outline" onClick={close}>Cancelar</Button>
   *     <Button type="submit" form="proposta">Salvar</Button>
   *   </>
   * )}
   * ```
   */
  footer?: ModalFooter
  /**
   * The main action, as data: the library draws the filled button (red with
   * `tone: "destructive"`) at the right of the footer. It closes the modal
   * when its `onClick` returns or its Promise resolves (with a spinner
   * meanwhile), and stays open when it throws or rejects. With `form`, it
   * submits the form in the body and your `onSubmit` decides. Prefer this to
   * `footer`.
   */
  primaryAction?: PrimaryActionSpec
  /**
   * The second action, outlined, before the main one. Without `onClick`,
   * `href` or `form`, it only closes the modal: `{ label: "Cancelar" }`.
   * With an `onClick` ("Limpar"), it runs it and the modal stays open.
   */
  secondaryAction?: ActionSpec
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /**
   * When `false`, Escape and a press outside do not close the panel, and the
   * X is hidden: for a step that has to end on one of the footer's buttons.
   * @default true
   */
  dismissible?: boolean
  /**
   * Name of the X. Defaults to the `UIProvider`'s `labels.dialog.close`, or
   * `defaultDialogLabels.close` ("Fechar").
   */
  closeLabel?: string
  hideCloseButton?: boolean
  /** Radix's auto-focus on open (e.g. to choose the first focused field). */
  onOpenAutoFocus?: (event: Event) => void
  /**
   * Handler do foco ao fechar. Por padrão o foco volta para o `trigger`; sem
   * `trigger` (aberto por `open`, a partir de um botão da página ou de um item
   * de menu), volta para o elemento que tinha o foco quando o painel abriu.
   * Chame `event.preventDefault()` para mandar o foco para outro lugar.
   */
  onCloseAutoFocus?: (event: Event) => void
  /** The content panel (`[data-slot="sheet-content"]`). */
  ref?: React.Ref<HTMLDivElement>
  /**
   * Attributes for the content panel: `id`, `data-*`, `aria-*`, handlers.
   * The overlay's own props win over these.
   */
  contentProps?: OverlayContentProps
}
```

### SheetSide

`import type { SheetSide } from "@amfernandesinc/ui"`

The edge a `Sheet` slides in from.

```ts
export type SheetSide = NonNullable<VariantProps<typeof sheetVariants>["side"]>
```

## `overlays/sonner` — `@amfernandesinc/ui/sonner`

### Toaster

`import { Toaster } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/sonner"`

Container of the toasts. Mount one at the root of the app (or use `<UIProvider>`) and fire them with `toast()` from anywhere. Position (`bottom-right`), icons, colours, radius and z-index are owned by the design system and cannot be overridden per app.

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `richColors` | `boolean` | `false` | Paints typed toasts with the strong status fill (`success`, `error`, `warning`, `info`). Without it, the toast stays neutral and only the icon carries the status colour. |
| `closeButton` | `boolean` | `true` | Shows an X on every toast. On by default: an error stays until it is closed, and nobody should have to wait for a toast to leave. |
| `duration` | `number` | — | Default lifetime (ms) of non-error toasts. Errors stay until closed. |
| `expand` | `boolean` | — | Expand stacked toasts by default without hovering. |
| `visibleToasts` | `number` | — | Maximum number of visible toasts at once. |
| `labels` | `Partial<ToasterLabels>` | — | Texts read by screen readers. Defaults in `defaultToasterLabels`. |

### defaultToasterLabels

`import { defaultToasterLabels } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/sonner"`

```ts
const defaultToasterLabels: ToasterLabels = {
  region: "Notificações",
  close: "Fechar notificação",
}
```

### toast

`import { toast } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/sonner"`

Sonner's `toast`, closed: a text message and the options of `ToastOptions`. Errors (`toast.error` and the error of `toast.promise`) stay until they are closed. Anything else given at runtime (styles, position, icons, JSX) is dropped, with a warning outside production for what was not text.

```ts
const toast: ToastFn
```

### ToastAction

`import type { ToastAction } from "@amfernandesinc/ui"`

A button inside a toast: the text and what it does. The look is the library's.

```ts
export interface ToastAction {
  label: string
  onClick: (event: React.MouseEvent<HTMLButtonElement>) => void
}
```

### ToasterLabels

`import type { ToasterLabels } from "@amfernandesinc/ui"`

```ts
export interface ToasterLabels {
  /** Name of the notification region. Sonner appends the shortcut ("alt+T"). */
  region: string
  /** Name of the X of each toast. */
  close: string
}
```

### ToasterProps

`import type { ToasterProps } from "@amfernandesinc/ui"`

```ts
export interface ToasterProps {
  /**
   * Paints typed toasts with the strong status fill (`success`, `error`,
   * `warning`, `info`). Without it, the toast stays neutral and only the icon
   * carries the status colour.
   * @default false
   */
  richColors?: boolean
  /**
   * Shows an X on every toast. On by default: an error stays until it is
   * closed, and nobody should have to wait for a toast to leave.
   * @default true
   */
  closeButton?: boolean
  /** Default lifetime (ms) of non-error toasts. Errors stay until closed. */
  duration?: number
  /** Expand stacked toasts by default without hovering. */
  expand?: boolean
  /** Maximum number of visible toasts at once. */
  visibleToasts?: number
  /** Texts read by screen readers. Defaults in `defaultToasterLabels`. */
  labels?: Partial<ToasterLabels>
}
```

### ToastFn

`import type { ToastFn } from "@amfernandesinc/ui"`

```ts
export interface ToastFn {
  (message: string, data?: ToastOptions): string | number
  success: (message: string, data?: ToastOptions) => string | number
  info: (message: string, data?: ToastOptions) => string | number
  warning: (message: string, data?: ToastOptions) => string | number
  error: (message: string, data?: ToastOptions) => string | number
  loading: (message: string, data?: ToastOptions) => string | number
  message: (message: string, data?: ToastOptions) => string | number
  promise: <ToastData>(
    promise: Promise<ToastData> | (() => Promise<ToastData>),
    data?: ToastPromiseOptions<ToastData>,
  ) => ReturnType<typeof sonnerToast.promise>
  dismiss: (id?: string | number) => string | number | undefined
}
```

### ToastOptions

`import type { ToastOptions } from "@amfernandesinc/ui"`

What `toast()` accepts: the text and the behaviour, never the look. Position, icons, colours, radius and the buttons' style belong to the library; a toast says what happened and, at most, offers one action.

```ts
export interface ToastOptions {
  /** Same `id` replaces the toast in place ("Salvando…" → "Salvo."). */
  id?: string | number
  /** A second line under the message. Text only. */
  description?: string
  /** Lifetime in ms. Errors stay until closed unless this is given. */
  duration?: number
  /**
   * `false` keeps the toast until code dismisses it (`toast.dismiss(id)`):
   * no X, no swipe and no timer, unless a `duration` is given. Not with
   * `cancel`, which could not close it.
   */
  dismissible?: boolean
  /** The one thing to do about it ("Desfazer", "Tentar de novo"). */
  action?: ToastAction
  /** A secondary button that closes the toast ("Fechar", "Agora não"). */
  cancel?: ToastAction
  /**
   * Called when it is closed: the X, a swipe or `toast.dismiss(id)`. Not
   * after `cancel`, whose own `onClick` already runs.
   */
  onDismiss?: () => void
  /** Called when it leaves by itself, at the end of `duration`. */
  onAutoClose?: () => void
}
```

### ToastPromiseOptions

`import type { ToastPromiseOptions } from "@amfernandesinc/ui"`

What `toast.promise` shows while the promise runs and once it settles.

```ts
export interface ToastPromiseOptions<Data = unknown> {
  loading?: string
  success?: ToastPromiseResult | ((data: Data) => ToastPromiseResult | Promise<ToastPromiseResult>)
  error?:
    | ToastPromiseResult
    // biome-ignore lint/suspicious/noExplicitAny: a rejection can be anything; `(e: Error) => e.message` has to type-check, as in Sonner.
    | ((reason: any) => ToastPromiseResult | Promise<ToastPromiseResult>)
  description?: string
  duration?: number
  id?: string | number
}
```

### ToastPromiseResult

`import type { ToastPromiseResult } from "@amfernandesinc/ui"`

A result of `toast.promise`: the message, or the message with its options.

```ts
export type ToastPromiseResult = string | (ToastOptions & { message: string })
```

## `overlays/title-tooltips` — `@amfernandesinc/ui/title-tooltips`

### TitleTooltips

`import { TitleTooltips } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/title-tooltips"`

Shows the `title` of any element in the lib's tooltip instead of the browser's: the same look, wait and placement as `Tooltip`. Mount it once, at the root, next to `<Toaster />` (or use `<UIProvider>`). The app keeps writing `title="…"`. The wait before opening is the library's (200ms, as `Tooltip`); right after a tooltip closes, the next one opens at once, and keyboard focus opens it at once. - Under the pointer the title is blank (`title=""`), so the browser shows nothing; its text stays on `aria-label` (when it was the element's only name, as on an icon button) or `aria-description`, and the title comes back when the pointer leaves. - On keyboard focus the tooltip opens too, which the browser's never does. - Fields (`input`, `select`, `textarea`), `iframe`, `object`, `embed` and `option` keep the native title: the browser uses it for something else. `data-native-title` on an element or an ancestor keeps it too. - Touch shows nothing, as in the browser: what matters cannot live only in a tooltip.

_Sem props._

## `overlays/tooltip` — `@amfernandesinc/ui/tooltip`

### Tooltip

`import { Tooltip } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/tooltip"`

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `content` | `React.ReactNode` | **obrigatória** | — |
| `children` | `React.ReactNode` | **obrigatória** | The element the tooltip describes: one element that takes a ref and spreads props (a `Button`, an `IconButton`, a link). A disabled control (`disabled`) gets no pointer or focus events, so it cannot open a tooltip by itself. It is wrapped in a focusable `<span>` that does: the tooltip opens on hover and on keyboard focus, which is the place to say why the action is unavailable ("Só o gestor pode excluir"). Tooltips do not open on touch (a press activates the control): on a phone, say it in the page too. |
| `open` | `boolean` | — | — |
| `defaultOpen` | `boolean` | — | — |
| `onOpenChange` | `(open: boolean) => void` | — | — |
| `side` | `"top" \| "right" \| "bottom" \| "left"` | — | Where the tooltip opens. The gap to the trigger (4px) and the wait on hover (200ms; keyboard focus opens at once) are the library's. |
| `align` | `"start" \| "center" \| "end"` | — | — |
| `ref` | `React.Ref<HTMLDivElement>` | — | The content panel (`[data-slot="tooltip-content"]`). |
| `contentProps` | `OverlayContentProps` | — | Attributes for the content panel: `id`, `data-*`, `aria-*`, handlers. The overlay's own props win over these. |

### TooltipProps

`import type { TooltipProps } from "@amfernandesinc/ui"`

```ts
export interface TooltipProps {
  content: React.ReactNode
  /**
   * The element the tooltip describes: one element that takes a ref and
   * spreads props (a `Button`, an `IconButton`, a link).
   *
   * A disabled control (`disabled`) gets no pointer or focus events, so it
   * cannot open a tooltip by itself. It is wrapped in a focusable `<span>`
   * that does: the tooltip opens on hover and on keyboard focus, which is the
   * place to say why the action is unavailable ("Só o gestor pode excluir").
   * Tooltips do not open on touch (a press activates the control): on a
   * phone, say it in the page too.
   */
  children: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /**
   * Where the tooltip opens. The gap to the trigger (4px) and the wait on
   * hover (200ms; keyboard focus opens at once) are the library's.
   */
  side?: "top" | "right" | "bottom" | "left"
  align?: "start" | "center" | "end"
  /** The content panel (`[data-slot="tooltip-content"]`). */
  ref?: React.Ref<HTMLDivElement>
  /**
   * Attributes for the content panel: `id`, `data-*`, `aria-*`, handlers.
   * The overlay's own props win over these.
   */
  contentProps?: OverlayContentProps
}
```

## `overlays/tour` — `@amfernandesinc/ui/tour`

### Tour

`import { Tour } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/tour"`

Guided product tour (onboarding). Points a callout at one element of the page per step, with "Voltar" / "Próximo" / "Concluir", an optional spotlight around the target and "2 de 5" progress. Non-modal: the page stays usable, clicks outside don't end the tour, Escape dismisses it, and so does the X unless `hideCloseButton` hides it. Focus moves into the callout on each step and goes back to where it was when the tour ends; Tab past the callout's controls goes to the target and on through the page. Keep tours short and never put must-know information only in a tour.

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `steps` | `TourStep[]` | **obrigatória** | — |
| `open` | `boolean` | **obrigatória** | Whether the tour is running. Start it when it makes sense for the user. |
| `onClose` | `(reason: TourCloseReason, dontShowAgain: boolean) => void` | — | Called when the tour ends. Persist completion here (e.g. localStorage) so the user doesn't see the same tour on every visit. |
| `step` | `number` | — | Controlled step index (0-based). |
| `defaultStep` | `number` | `0` | Step shown when the tour opens, uncontrolled. |
| `onStepChange` | `(index: number) => void` | — | — |
| `spotlight` | `boolean` | `true` | Dim the page around the target. |
| `showProgress` | `boolean` | `true` | Show "2 de 5" in each step. |
| `hideCloseButton` | `boolean` | — | — |
| `withDontShowAgain` | `boolean` | — | — |
| `labels` | `Partial<TourLabels>` | — | — |
| `ref` | `React.Ref<HTMLDivElement>` | — | The content panel (`[data-slot="tour-step"]`). |
| `contentProps` | `OverlayContentProps` | — | Attributes for the content panel: `id`, `data-*`, `aria-*`, handlers. The overlay's own props win over these. |

### defaultTourLabels

`import { defaultTourLabels } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/tour"`

```ts
const defaultTourLabels: TourLabels = {
  previous: "Voltar",
  next: "Próximo",
  finish: "Concluir",
  close: "Fechar tour",
  dontShowAgain: "Não mostrar novamente",
  progress: (current, total) => `${current} de ${total}`,
}
```

### TourCloseReason

`import type { TourCloseReason } from "@amfernandesinc/ui"`

`"completed"`: "Concluir" on the last step. `"dismissed"`: the X button or Escape.

```ts
export type TourCloseReason = "completed" | "dismissed"
```

### TourLabels

`import type { TourLabels } from "@amfernandesinc/ui"`

```ts
export interface TourLabels {
  previous: string
  next: string
  finish: string
  close: string
  dontShowAgain: string
  progress: (current: number, total: number) => string
}
```

### TourProps

`import type { TourProps } from "@amfernandesinc/ui"`

```ts
export interface TourProps {
  steps: TourStep[]
  /** Whether the tour is running. Start it when it makes sense for the user. */
  open: boolean
  /**
   * Called when the tour ends. Persist completion here (e.g. localStorage) so
   * the user doesn't see the same tour on every visit.
   */
  onClose?: (reason: TourCloseReason, dontShowAgain: boolean) => void
  /** Controlled step index (0-based). */
  step?: number
  /** Step shown when the tour opens, uncontrolled. @default 0 */
  defaultStep?: number
  onStepChange?: (index: number) => void
  /** Dim the page around the target. @default true */
  spotlight?: boolean
  /** Show "2 de 5" in each step. @default true */
  showProgress?: boolean
  hideCloseButton?: boolean
  withDontShowAgain?: boolean
  labels?: Partial<TourLabels>
  /** The content panel (`[data-slot="tour-step"]`). */
  ref?: React.Ref<HTMLDivElement>
  /**
   * Attributes for the content panel: `id`, `data-*`, `aria-*`, handlers.
   * The overlay's own props win over these.
   */
  contentProps?: OverlayContentProps
}
```

### TourStep

`import type { TourStep } from "@amfernandesinc/ui"`

```ts
export interface TourStep {
  /** Element to point at: a ref, a CSS selector, or a function returning the element. */
  target: TourTarget
  title: React.ReactNode
  content?: React.ReactNode
  /** Side of the target the callout sits on. @default "bottom" */
  side?: "top" | "right" | "bottom" | "left"
  /** Alignment of the callout along that side. @default "start" */
  align?: "start" | "center" | "end"
}
```

### TourTarget

`import type { TourTarget } from "@amfernandesinc/ui"`

```ts
export type TourTarget = React.RefObject<HTMLElement | null> | string | (() => HTMLElement | null)
```

## `overlays/ui-provider` — `@amfernandesinc/ui/ui-provider`

### UIProvider

`import { UIProvider } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/ui-provider"`

Single root setup for `@amfernandesinc/ui`. Mount once at the root of the app to install the theme store, mount `<Toaster />` and `<TitleTooltips />`, and provide the theme store to `<AppShell>` automatically. A `UIProvider` inside another (a section in another language, an embedded app with its own router) applies its `labels` (each component's over the outer one's) and its `renderLink` to what it wraps. The theme, the toaster and the title tooltips stay the outermost one's.

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `children` | `React.ReactNode` | **obrigatória** | — |
| `theme` | `Theme \| false` | `defaultTheme` | Theme store installed on mount (`installTheme()`) and shared with `<AppShell>` so the shell uses the same key automatically. Defaults to `defaultTheme` (`amf-ui:theme`). Pass `false` when another manager (`next-themes`) owns the `dark` class on `<html>`. |
| `themeStorageKey` | `string` | `"amf-ui:theme"` | Key under which the person's light/dark choice is saved, for an app that already saved it under its own (`"meu-app:tema"`): the simple form of `theme`, with the store made and kept by the library. Use the same key in `themeInitScript`. Ignored when `theme` is given. |
| `toaster` | `boolean \| ToasterProps` | `true` | Mount `<Toaster />` at the root. Pass an object to configure it (`richColors`, `closeButton`, `labels`), or `false` to disable. |
| `titleTooltips` | `boolean` | `true` | Mount `<TitleTooltips />` at the root so every native `title="…"` renders in the library's `Tooltip`, or `false` to disable. |
| `renderLink` | `RenderLink` | — | Your router's link, for every link of the library: `TextLink`, `Button`, `Badge` and `Token` with `href`, `Breadcrumb`, `Pagination` and the `AppShell` items. A click then navigates without reloading the page. Pass every prop on: they carry the classes, `aria-current` and the click handler. React Router: `renderLink={({ href, ...props }) => <Link to={href} {...props} />}`. Next.js: `renderLink={(props) => <Link {...props} />}`. Without it, links are plain `<a>`. |
| `labels` | `UIProviderLabels` | — | Texts the whole app shares, one key per component (`validation`, `dataTable`, `pagination`…): for an app in another language, or with its own words. The library's pt-BR by default; a component's own `labels` prop still wins. |

### UIProviderLabels

`import type { UIProviderLabels } from "@amfernandesinc/ui"`

Texts the whole app shares, swapped once at the root, one key per component (`dataTable`, `pagination`…). Each component merges its pt-BR defaults, then these, then its own `labels` prop. `Timeline` is left out: it renders on the server, where there is no context; give it `labels`.

```ts
export interface UIProviderLabels {
  /**
   * What a field says when the browser stops a submit on it ("Preencha este
   * campo.", "Escolha uma opção."). Defaults in `defaultValidationLabels`.
   */
  validation?: Partial<ValidationLabels>
  alertDialog?: Partial<AlertDialogLabels>
  appShell?: Partial<AppShellLabels>
  breadcrumb?: Partial<BreadcrumbLabels>
  /** `Button` and `IconButton`. */
  button?: Partial<ButtonLabels>
  calendar?: Partial<CalendarDayPickerLabels> & Partial<CalendarLabels>
  cepInput?: Partial<CEPInputLabels>
  checkboxGroup?: Partial<CheckboxGroupLabels>
  /** `BarChart` and `LineChart`. */
  chart?: Partial<ChartLabels>
  collapsible?: Partial<CollapsibleLabels>
  combobox?: Partial<ComboboxLabels>
  commandPalette?: Partial<CommandPaletteLabels>
  currencyInput?: Partial<CurrencyInputLabels>
  dataTable?: Partial<DataTableLabels>
  dateInput?: Partial<DateInputLabels>
  dateRangePicker?: Partial<DateRangePickerLabels>
  /** `Dialog` and `Sheet`. */
  dialog?: Partial<DialogLabels>
  fileUpload?: Partial<FileUploadLabels>
  image?: Partial<ImageLabels>
  multiInput?: Partial<MultiInputLabels>
  numberInput?: Partial<NumberInputLabels>
  pagination?: Partial<PaginationLabels>
  percentageInput?: Partial<PercentageInputLabels>
  schedule?: Partial<ScheduleLabels>
  select?: Partial<SelectLabels>
  skeleton?: Partial<SkeletonLabels>
  slider?: Partial<SliderLabels>
  stepper?: Partial<StepperLabels>
  textarea?: Partial<TextareaLabels>
  textLink?: Partial<TextLinkLabels>
  timePicker?: Partial<TimePickerLabels>
  toaster?: Partial<ToasterLabels>
  token?: Partial<TokenLabels>
  tour?: Partial<TourLabels>
  tree?: Partial<TreeLabels>
  video?: Partial<VideoLabels>
}
```

### UIProviderProps

`import type { UIProviderProps } from "@amfernandesinc/ui"`

```ts
export interface UIProviderProps {
  children: React.ReactNode
  /**
   * Theme store installed on mount (`installTheme()`) and shared with
   * `<AppShell>` so the shell uses the same key automatically. Defaults to
   * `defaultTheme` (`amf-ui:theme`). Pass `false` when another manager
   * (`next-themes`) owns the `dark` class on `<html>`.
   * @default defaultTheme
   */
  theme?: Theme | false
  /**
   * Key under which the person's light/dark choice is saved, for an app that
   * already saved it under its own (`"meu-app:tema"`): the simple form of
   * `theme`, with the store made and kept by the library. Use the same key in
   * `themeInitScript`. Ignored when `theme` is given.
   * @default "amf-ui:theme"
   */
  themeStorageKey?: string
  /**
   * Mount `<Toaster />` at the root. Pass an object to configure it
   * (`richColors`, `closeButton`, `labels`), or `false` to disable.
   * @default true
   */
  toaster?: boolean | ToasterProps
  /**
   * Mount `<TitleTooltips />` at the root so every native `title="…"` renders
   * in the library's `Tooltip`, or `false` to disable.
   * @default true
   */
  titleTooltips?: boolean
  /**
   * Your router's link, for every link of the library: `TextLink`, `Button`,
   * `Badge` and `Token` with `href`, `Breadcrumb`, `Pagination` and the
   * `AppShell` items.
   * A click then navigates without reloading the page. Pass every prop on:
   * they carry the classes, `aria-current` and the click handler.
   *
   * React Router: `renderLink={({ href, ...props }) => <Link to={href} {...props} />}`.
   * Next.js: `renderLink={(props) => <Link {...props} />}`.
   * Without it, links are plain `<a>`.
   */
  renderLink?: RenderLink
  /**
   * Texts the whole app shares, one key per component (`validation`,
   * `dataTable`, `pagination`…): for an app in another language, or with its
   * own words. The library's pt-BR by default; a component's own `labels`
   * prop still wins.
   */
  labels?: UIProviderLabels
}
```
