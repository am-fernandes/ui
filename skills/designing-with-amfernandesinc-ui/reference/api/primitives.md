<!-- Gerado por `bun run skill:api` a partir de src/. Não edite à mão: o teste scripts/lib/skill-api.test.ts falha se este arquivo e o código divergirem. -->

# API: Primitivos

## `primitives/_internal/actions`

### ActionSpec

`import type { ActionSpec } from "@amfernandesinc/ui"`

An action described as data: the library draws the button, picks its variant and puts it in place. Give `onClick`, `href` (or both), or `form` alone. A modal's Cancel action can omit all three.

```ts
export type ActionSpec = {
  /** What it does, as a verb ("Salvar proposta", "Cancelar"). */
  label: string
  /** Icon before the label (a lucide-react element). */
  icon?: React.ReactNode
  /** Not available now. */
  disabled?: boolean
  /** Running, when the work is tracked outside (`formState.isSubmitting`). */
  loading?: boolean
} & (
  | {
      /**
       * What it does. Return a Promise (the request behind "Salvar") and the
       * button shows a spinner and ignores clicks until it settles. In a
       * `Dialog` or `Sheet`, the main action closes the modal when it returns or
       * its Promise resolves, and leaves it open when it throws or rejects; a
       * second action with an `onClick` ("Limpar") leaves it open. While the
       * Promise runs, the X, Escape and the second action wait for it: give the
       * request a timeout, so a Promise that never settles cannot hold the modal
       * open.
       */
      // biome-ignore lint/suspicious/noConfusingVoidType: a handler that returns nothing, or a Promise to wait for
      onClick?: () => void | Promise<unknown>
      /**
       * Makes it a link (through the `UIProvider`'s `renderLink`). In a `Dialog`
       * or `Sheet`, a click on it also closes the modal. A click with Ctrl, ⌘,
       * Shift or Alt opens the link elsewhere and leaves the page as it is: the
       * modal stays open and `onClick` is not called.
       */
      href?: string
      form?: never
    }
  | {
      /**
       * Submits the form with this `id` (`type="submit" form="…"`): the form in
       * the body of a `Dialog` or `Sheet`. The form's `onSubmit` does the work.
       */
      form: string
      onClick?: never
      href?: never
    }
)
```

### PrimaryActionSpec

`import type { PrimaryActionSpec } from "@amfernandesinc/ui"`

The main action of a block: the one filled button.

```ts
export type PrimaryActionSpec = ActionSpec & {
  /**
   * `destructive` for an action that deletes or cannot be undone: the button
   * is red.
   * @default "default"
   */
  tone?: "default" | "destructive"
}
```

## `primitives/_internal/control-size`

### ControlSize

`import type { ControlSize } from "@amfernandesinc/ui"`

Tamanhos de controle compartilhados por botões, campos, gatilhos e toggles. A altura é a da caixa inteira (borda incluída) e vem dos tokens `--spacing-control-*` de `tokens.css`: sm 32px, md 40px, lg 44px. Um controle com borda e um sem borda do mesmo tamanho ficam alinhados numa linha. Controles que crescem com o conteúdo (Textarea, MultiInput) usam a altura mínima.

```ts
export type ControlSize = "sm" | "md" | "lg"
```

## `primitives/_internal/field-shell`

### LabelPosition

`import type { LabelPosition } from "@amfernandesinc/ui"`

```ts
export type LabelPosition = "up" | "left" | "hidden"
```

## `primitives/_internal/scale`

### AspectRatio

`import type { AspectRatio } from "@amfernandesinc/ui"`

Proportion of a picture or a video, width to height, on a closed set: `"1:1"` (avatar, logo), `"4:3"` and `"3:2"` (photo), `"16:9"` (video, banner), `"3:4"` and `"9:16"` (portrait, phone video).

```ts
export type AspectRatio = "1:1" | "4:3" | "3:2" | "16:9" | "3:4" | "9:16"
```

### Density

`import type { Density } from "@amfernandesinc/ui"`

How tight a block is: `"compact"` for dense screens, cards and narrow columns.

```ts
export type Density = "default" | "compact"
```

### HeadingLevel

`import type { HeadingLevel } from "@amfernandesinc/ui"`

Heading tag of a component's title, to fit the page outline. Semantic only: the visual size stays the same.

```ts
export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6
```

### ScrollHeight

`import type { ScrollHeight } from "@amfernandesinc/ui"`

Most height of a box that scrolls inside (a table, a list, the hours of a calendar), on a closed scale: `xs` 192px (a short list in a popover or a card), `sm` 320px, `md` 576px, `lg` 768px.

```ts
export type ScrollHeight = "xs" | "sm" | "md" | "lg"
```

### Space

`import type { Space } from "@amfernandesinc/ui"`

Space between blocks, on a closed scale: `xs` 4px, `sm` 8px, `md` 16px, `lg` 24px, `xl` 32px.

```ts
export type Space = "xs" | "sm" | "md" | "lg" | "xl"
```

## `primitives/_internal/validation-labels`

### defaultValidationLabels

`import { defaultValidationLabels } from "@amfernandesinc/ui"`

```ts
const defaultValidationLabels: ValidationLabels = {
  valueMissing: "Preencha este campo.",
  valueMissingChoice: "Escolha uma opção.",
  valueMissingCheck: "Marque esta opção para continuar.",
  valueMissingCheckGroup: "Marque pelo menos uma opção.",
  valueMissingFile: "Selecione um arquivo.",
  typeMismatchEmail: "Digite um e-mail válido, como nome@empresa.com.br.",
  typeMismatchUrl: "Digite um endereço completo, começando com https://.",
  patternMismatch: (hint) => (hint ? `Use o formato pedido: ${hint}.` : "Use o formato pedido."),
  tooShort: (minLength, length) =>
    `Use pelo menos ${minLength} caracteres (agora ${length === 1 ? "há 1" : `são ${length}`}).`,
  tooLong: (maxLength) => `Use no máximo ${maxLength} caracteres.`,
  rangeUnderflow: (min) => `O valor mínimo é ${min}.`,
  rangeOverflow: (max) => `O valor máximo é ${max}.`,
  stepMismatch: "Use um dos valores permitidos.",
  badInput: "Digite um valor válido.",
}
```

### ValidationLabels

`import type { ValidationLabels } from "@amfernandesinc/ui"`

The words under a field the browser stopped a submit on, one per kind of failure. The library's, in pt-BR, the same in every browser; the app swaps them in `<UIProvider labels={{ validation: {…} }}>`. A message the app set itself (`setCustomValidity`) is shown as it is.

```ts
export interface ValidationLabels {
  /** A required text field left empty. */
  valueMissing: string
  /** A required choice (`Select`, `Combobox`, `RadioGroup`, `SegmentedControl`) with nothing chosen. */
  valueMissingChoice: string
  /** A required `Checkbox` or `Switch` left off. */
  valueMissingCheck: string
  /** A required `CheckboxGroup` with no option checked. */
  valueMissingCheckGroup: string
  /**
   * A required `FileUpload` with no file. Its own `labels.requiredError`
   * (or `fileUpload.requiredError` in `UIProvider`) wins.
   */
  valueMissingFile: string
  /** `type="email"` with something that is not an e-mail. */
  typeMismatchEmail: string
  /** `type="url"` with something that is not an address. */
  typeMismatchUrl: string
  /** `pattern` not matched. `hint` is the field's `title`, or "". */
  patternMismatch: (hint: string) => string
  /** Shorter than `minLength`. */
  tooShort: (minLength: number, length: number) => string
  /** Longer than `maxLength`. */
  tooLong: (maxLength: number, length: number) => string
  /** Below `min`. */
  rangeUnderflow: (min: string) => string
  /** Above `max`. */
  rangeOverflow: (max: string) => string
  /** Off the `step`. */
  stepMismatch: string
  /** Something the field cannot read as a value. */
  badInput: string
}
```

## `primitives/avatar` — `@amfernandesinc/ui/avatar`

### Avatar

`import { Avatar } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/avatar"`

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `src` | `string` | — | — |
| `alt` | `string` | **obrigatória** | Who or what the avatar is ("Ana Souza"). The accessible name of the whole avatar (`role="img"`), read the same with the photo or with the fallback. |
| `fallback` | `React.ReactNode` | **obrigatória** | Shown while the photo loads, when it fails or without `src`: initials or an icon (`<UserIcon />`), which the avatar sizes to half its width. |
| `size` | `AvatarSize` | `"md"` | Diameter on the closed scale: `xs` 24px, `sm` 32px, `md` 40px, `lg` 48px, `xl` 64px. Initials scale proportionally (`35cqi`). |
| `allowedProtocols` | `string[]` | — | Allowed URL protocols for `src`. Defaults to `["http:", "https:"]` (`DEFAULT_ALLOWED_RESOURCE_PROTOCOLS`). The list replaces the default, so to accept base64 thumbnails as well, add to it: `[...DEFAULT_ALLOWED_RESOURCE_PROTOCOLS, "data:"]` (`["data:"]` alone would block https photos). `javascript:` is always blocked. |
| `loading` | `boolean` | `false` | Who it is is still loading: a circle of skeleton, the same size, takes its place. Put the area in a `SkeletonGroup` to say it is loading. |
| `ref` | `React.Ref<HTMLSpanElement>` | — | Allows getting a ref to the component instance. Once the component unmounts, React will set `ref.current` to `null` (or call the ref with `null` if you passed a callback ref). |

Repassa também: os atributos HTML da lista fechada da lib (`id`, `title`, `lang`, `dir`, `role`, `tabIndex`, `aria-*`, eventos `on*`, e os de formulário de um campo ou botão).

### AvatarProps

`import type { AvatarProps } from "@amfernandesinc/ui"`

```ts
export interface AvatarProps
  extends Omit<
    ClosedDomProps<
      React.ComponentProps<typeof AvatarPrimitive.Root>,
      never,
      React.HTMLAttributes<HTMLSpanElement>
    >,
    "children" | "asChild"
  > {
  src?: string
  /**
   * Who or what the avatar is ("Ana Souza"). The accessible name of the whole
   * avatar (`role="img"`), read the same with the photo or with the fallback.
   */
  alt: string
  /**
   * Shown while the photo loads, when it fails or without `src`: initials or
   * an icon (`<UserIcon />`), which the avatar sizes to half its width.
   */
  fallback: React.ReactNode
  /**
   * Diameter on the closed scale: `xs` 24px, `sm` 32px, `md` 40px, `lg` 48px,
   * `xl` 64px. Initials scale proportionally (`35cqi`).
   * @default "md"
   */
  size?: AvatarSize
  /**
   * Allowed URL protocols for `src`. Defaults to `["http:", "https:"]`
   * (`DEFAULT_ALLOWED_RESOURCE_PROTOCOLS`). The list replaces the default, so
   * to accept base64 thumbnails as well, add to it:
   * `[...DEFAULT_ALLOWED_RESOURCE_PROTOCOLS, "data:"]` (`["data:"]` alone
   * would block https photos). `javascript:` is always blocked.
   */
  allowedProtocols?: string[]
  /**
   * Who it is is still loading: a circle of skeleton, the same size, takes
   * its place. Put the area in a `SkeletonGroup` to say it is loading.
   */
  loading?: boolean
  ref?: React.Ref<HTMLSpanElement>
}
```

### AvatarSize

`import type { AvatarSize } from "@amfernandesinc/ui"`

```ts
export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl"
```

## `primitives/badge` — `@amfernandesinc/ui/badge`

### Badge

`import { Badge } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/badge"`

A short status label ("Aprovado", "Pendente", a count). It is a `<span>`, so it can sit in a sentence or a table cell; with `href` it renders as a link.

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `variant` | `BadgeVariant` | `"default"` | — |
| `dot` | `boolean` | `false` | Dot + label instead of a filled chip. Use it in dense tables, where a column of filled badges would outweigh the content. |
| `shape` | `BadgeShape` | `"default"` | Visual shape of the badge: `"default"` is the standard rounded-inner status chip; `"counter"` is a compact 20px pill for notification counts. |
| `icon` | `React.ComponentType<{ className?: string }>` | — | Icon before the label, as a component (`icon={CheckCircle2}`, from lucide-react). The badge sizes it (12px) and hides it from screen readers: the label says the status. Not drawn with `dot` or `shape="counter"`. |
| `href` | `string` | — | Turns the badge into a real link (`<a>`, or the `UIProvider`'s `renderLink`). Unsafe protocols (`javascript:`, `vbscript:`, `file:`…) are dropped and the badge renders as a plain `<span>`. |
| `target` | `React.HTMLAttributeAnchorTarget` | — | Link target (only with `href`). `"_blank"` also sets `rel="noopener noreferrer"`. |
| `rel` | `string` | — | Link `rel` (only with `href`). |
| `loading` | `boolean` | `false` | The status is still loading: a pill of skeleton in the badge's shape takes its place, as wide as `children` (give a likely label, "Pendente"). |
| `ref` | `React.Ref<HTMLSpanElement>` | — | — |

Repassa também: os atributos HTML da lista fechada da lib (`id`, `title`, `lang`, `dir`, `role`, `tabIndex`, `aria-*`, eventos `on*`, e os de formulário de um campo ou botão).

### BadgeProps

`import type { BadgeProps } from "@amfernandesinc/ui"`

```ts
export interface BadgeProps extends ClosedDomProps<React.HTMLAttributes<HTMLSpanElement>> {
  /** @default "default" */
  variant?: BadgeVariant
  /**
   * Dot + label instead of a filled chip. Use it in dense tables, where a
   * column of filled badges would outweigh the content.
   */
  dot?: boolean
  /**
   * Visual shape of the badge: `"default"` is the standard rounded-inner status
   * chip; `"counter"` is a compact 20px pill for notification counts.
   * @default "default"
   */
  shape?: BadgeShape
  /**
   * Icon before the label, as a component (`icon={CheckCircle2}`, from
   * lucide-react). The badge sizes it (12px) and hides it from screen readers:
   * the label says the status. Not drawn with `dot` or `shape="counter"`.
   */
  icon?: React.ComponentType<{ className?: string }>
  /**
   * Turns the badge into a real link (`<a>`, or the `UIProvider`'s `renderLink`). Unsafe
   * protocols (`javascript:`, `vbscript:`, `file:`…) are dropped and the badge
   * renders as a plain `<span>`.
   */
  href?: string
  /** Link target (only with `href`). `"_blank"` also sets `rel="noopener noreferrer"`. */
  target?: React.HTMLAttributeAnchorTarget
  /** Link `rel` (only with `href`). */
  rel?: string
  /**
   * The status is still loading: a pill of skeleton in the badge's shape
   * takes its place, as wide as `children` (give a likely label, "Pendente").
   */
  loading?: boolean
  ref?: React.Ref<HTMLSpanElement>
}
```

### BadgeShape

`import type { BadgeShape } from "@amfernandesinc/ui"`

```ts
export type BadgeShape = "default" | "counter"
```

### BadgeVariant

`import type { BadgeVariant } from "@amfernandesinc/ui"`

```ts
export type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>["variant"]>
```

## `primitives/button` — `@amfernandesinc/ui/button`

### Button

`import { Button } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/button"`

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `variant` | `ButtonVariant` | `"default"` | — |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | `sm` 32px, `md` 40px, `lg` 44px: the height of the whole box, the same as an `Input`, an `IconButton` or a `Toggle` of that size. |
| `width` | `ButtonWidth` | `"fit"` | `fit` hugs the label. `full` spans its container (`w-full min-w-0`), without altering flex height in a column. |
| `truncate` | `boolean` | `false` | Truncate long text with an ellipsis on a single line instead of overflowing its container, and show the full label in the library's `Tooltip` when truncated. Buttons never wrap to multiple lines. |
| `href` | `string` | — | Renders the button as a link (`<a>`, or the `UIProvider`'s `renderLink`). Unsafe protocols (`javascript:`, `vbscript:`, `file:`…) are dropped and the control falls back to a `<button>`. |
| `target` | `React.HTMLAttributeAnchorTarget` | — | Link target (only with `href`). `"_blank"` also sets `rel="noopener noreferrer"`. |
| `rel` | `string` | — | Link `rel` (only with `href`). |
| `onClick` | `React.MouseEventHandler<HTMLElement>` | — | — |
| `loading` | `boolean` | — | The action is running. A spinner takes the place of the label, which keeps its space (the width does not change), and the button ignores clicks and the keyboard. It is not natively disabled: it stays focused and is announced as busy and unavailable (`aria-busy`, `aria-disabled`). |
| `type` | `"button" \| "submit" \| "reset"` | `"button"` | `"button"` by default, so a button inside a `<form>` (Cancelar, Voltar, Adicionar item) never submits it by accident. Pass `"submit"` on the button that sends the form. Ignored when `href` renders a link. |
| `labels` | `Partial<ButtonLabels>` | — | Text for screen readers. Defaults in `defaultButtonLabels`. |
| `children` | `ButtonText` | — | The label: text only. An icon goes in `icon`, sized and spaced by the library; a button with only an icon is an `IconButton`. |
| `icon` | `React.ReactNode` | — | An icon beside the label (e.g. a lucide-react element). Decorative: the label names the button. |
| `iconPosition` | `"start" \| "end"` | `"start"` | Which side of the label the icon goes. `"end"` for "next" and menus ("Continuar →", "Ações ▾"). |
| `ref` | `React.Ref<HTMLButtonElement>` | — | — |

Repassa também: os atributos HTML da lista fechada da lib (`id`, `title`, `lang`, `dir`, `role`, `tabIndex`, `aria-*`, eventos `on*`, e os de formulário de um campo ou botão).

### defaultButtonLabels

`import { defaultButtonLabels } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/button"`

```ts
const defaultButtonLabels: ButtonLabels = {
  loading: "Carregando…",
}
```

### ButtonLabels

`import type { ButtonLabels } from "@amfernandesinc/ui"`

```ts
export interface ButtonLabels {
  /** Read to screen-reader users when the button starts loading. */
  loading: string
}
```

### ButtonProps

`import type { ButtonProps } from "@amfernandesinc/ui"`

```ts
export interface ButtonProps
  extends Omit<
    ClosedDomProps<React.ButtonHTMLAttributes<HTMLButtonElement>, ButtonDomProp>,
    "onClick"
  > {
  /** @default "default" */
  variant?: ButtonVariant
  /**
   * `sm` 32px, `md` 40px, `lg` 44px: the height of the whole box, the same as
   * an `Input`, an `IconButton` or a `Toggle` of that size. @default "md"
   */
  size?: "sm" | "md" | "lg"
  /**
   * `fit` hugs the label. `full` spans its container (`w-full min-w-0`),
   * without altering flex height in a column.
   * @default "fit"
   */
  width?: ButtonWidth
  /**
   * Truncate long text with an ellipsis on a single line instead of overflowing
   * its container, and show the full label in the library's `Tooltip` when
   * truncated. Buttons never wrap to multiple lines.
   * @default false
   */
  truncate?: boolean
  /**
   * Renders the button as a link (`<a>`, or the `UIProvider`'s `renderLink`). Unsafe
   * protocols (`javascript:`, `vbscript:`, `file:`…) are dropped and the
   * control falls back to a `<button>`.
   */
  href?: string
  /** Link target (only with `href`). `"_blank"` also sets `rel="noopener noreferrer"`. */
  target?: React.HTMLAttributeAnchorTarget
  /** Link `rel` (only with `href`). */
  rel?: string
  onClick?: React.MouseEventHandler<HTMLElement>
  /**
   * The action is running. A spinner takes the place of the label, which
   * keeps its space (the width does not change), and the button ignores
   * clicks and the keyboard. It is not natively disabled: it stays focused
   * and is announced as busy and unavailable (`aria-busy`, `aria-disabled`).
   */
  loading?: boolean
  /**
   * `"button"` by default, so a button inside a `<form>` (Cancelar, Voltar,
   * Adicionar item) never submits it by accident. Pass `"submit"` on the
   * button that sends the form. Ignored when `href` renders a link.
   * @default "button"
   */
  type?: "button" | "submit" | "reset"
  /** Text for screen readers. Defaults in `defaultButtonLabels`. */
  labels?: Partial<ButtonLabels>
  /**
   * The label: text only. An icon goes in `icon`, sized and spaced by the
   * library; a button with only an icon is an `IconButton`.
   */
  children?: ButtonText
  /** An icon beside the label (e.g. a lucide-react element). Decorative: the label names the button. */
  icon?: React.ReactNode
  /**
   * Which side of the label the icon goes. `"end"` for "next" and menus
   * ("Continuar →", "Ações ▾").
   * @default "start"
   */
  iconPosition?: "start" | "end"
  ref?: React.Ref<HTMLButtonElement>
}
```

### ButtonText

`import type { ButtonText } from "@amfernandesinc/ui"`

What a button says: text, a number, or a list of them (`Salvar {n}`). `false`, `null` and `undefined` render nothing, for `{cond && "x"}`.

```ts
export type ButtonText = string | number | boolean | null | undefined | readonly ButtonText[]
```

### ButtonVariant

`import type { ButtonVariant } from "@amfernandesinc/ui"`

The look of a `Button`: one filled primary per area, the rest quieter.

```ts
export type ButtonVariant = NonNullable<VariantProps<typeof buttonVariants>["variant"]>
```

### ButtonWidth

`import type { ButtonWidth } from "@amfernandesinc/ui"`

```ts
export type ButtonWidth = "fit" | "full"
```

## `primitives/button-group` — `@amfernandesinc/ui/button-group`

### ButtonGroup

`import { ButtonGroup } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/button-group"`

Lays out `Button` / `IconButton` (and similar actions) with a fixed gap and closed alignment. Spans the container so placement is decided by `align` instead of wrappers (`justify-self-start`, `ml-auto`, `flex justify-end`). Closes action clustering only: the rest of the layout comes from `Stack`, `Inline`, `Grid`, `PageLayout`, `FormLayout` and `FilterBar`. Not a `SegmentedControl` — mutually exclusive options stay there.

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `children` | `React.ReactNode` | **obrigatória** | — |
| `align` | `ButtonGroupAlign` | `"start"` | Where the buttons sit along the main axis. The group spans its container (`w-full` / `h-full`), so `start` replaces a `justify-self-start` wrapper, `end` replaces `ml-auto` / `justify-end`, and `between` spreads actions across the row. In the `footer` of a `Dialog` or a `Sheet`, a group with no `align` goes to the end. |
| `orientation` | `ButtonGroupOrientation` | `"auto"` | `auto` is a row that stacks on a phone (under 640px) when it holds two or more text actions (`Button`, or a nested group): each one full width, in reading order, instead of wrapping unevenly and cutting labels. An `IconButton` among them (a "⋯" that opens a `DropdownMenu`, too) keeps its square, on a line with the next icons, placed by `align`. A row of `IconButton`s, or a group in the `AppShell`'s bar, stays a row. `horizontal` is a row on every screen (a toolbar); `vertical`, a column on every screen (a narrow panel), where an `IconButton` keeps its square too. |
| `width` | `ButtonGroupWidth` | `"full"` | `full` spans the container, so `align` places the actions. `fit` hugs the actions: use it for a group nested inside `align="between"`, where the outer group already puts it at the right edge. |
| `sticky` | `boolean` | `false` | The page's own actions at the end of a long form ("Salvar", "Cancelar"): from 640px up, the group becomes a bar that stays at the bottom of the screen while the content above it scrolls, and settles at its place when the end arrives. It sticks while its parent is on screen, so make it the last child of the content it closes (the `<form>` or the `Stack` of the page), not wrapped in a box of its own. On a phone it stays at the end. In the `AppShell`, the field that gets the focus is never left under it. In a `Dialog` or a `Sheet`, the footer already stays in view: leave it off. |
| `aria-label` | `string` | — | Name of the group when the set of actions is meaningful ("Ações do formulário"). Omit for a purely visual cluster. |
| `ref` | `React.Ref<HTMLDivElement>` | — | — |

Repassa também: os atributos HTML da lista fechada da lib (`id`, `title`, `lang`, `dir`, `role`, `tabIndex`, `aria-*`, eventos `on*`, e os de formulário de um campo ou botão).

### ButtonGroupAlign

`import type { ButtonGroupAlign } from "@amfernandesinc/ui"`

```ts
export type ButtonGroupAlign = "start" | "center" | "end" | "between"
```

### ButtonGroupOrientation

`import type { ButtonGroupOrientation } from "@amfernandesinc/ui"`

```ts
export type ButtonGroupOrientation = "auto" | "horizontal" | "vertical"
```

### ButtonGroupProps

`import type { ButtonGroupProps } from "@amfernandesinc/ui"`

```ts
export interface ButtonGroupProps
  extends Omit<ClosedDomProps<React.HTMLAttributes<HTMLDivElement>>, "role"> {
  children: React.ReactNode
  /**
   * Where the buttons sit along the main axis. The group spans its container
   * (`w-full` / `h-full`), so `start` replaces a `justify-self-start` wrapper,
   * `end` replaces `ml-auto` / `justify-end`, and `between` spreads actions
   * across the row. In the `footer` of a `Dialog` or a `Sheet`, a group with
   * no `align` goes to the end.
   * @default "start"
   */
  align?: ButtonGroupAlign
  /**
   * `auto` is a row that stacks on a phone (under 640px) when it holds two
   * or more text actions (`Button`, or a nested group): each one full width,
   * in reading order, instead of wrapping unevenly and cutting labels. An
   * `IconButton` among them (a "⋯" that opens a `DropdownMenu`, too) keeps
   * its square, on a line with the next icons, placed by `align`. A row of
   * `IconButton`s, or a group in the `AppShell`'s bar, stays a row.
   * `horizontal` is a row on every screen (a toolbar); `vertical`, a column
   * on every screen (a narrow panel), where an `IconButton` keeps its square
   * too.
   * @default "auto"
   */
  orientation?: ButtonGroupOrientation
  /**
   * `full` spans the container, so `align` places the actions. `fit` hugs the
   * actions: use it for a group nested inside `align="between"`, where the
   * outer group already puts it at the right edge.
   * @default "full"
   */
  width?: ButtonGroupWidth
  /**
   * The page's own actions at the end of a long form ("Salvar", "Cancelar"):
   * from 640px up, the group becomes a bar that stays at the bottom of the
   * screen while the content above it scrolls, and settles at its place when
   * the end arrives. It sticks while its parent is on screen, so make it the
   * last child of the content it closes (the `<form>` or the `Stack` of the
   * page), not wrapped in a box of its own. On a phone it stays at the end.
   * In the `AppShell`, the field that gets the focus is never left under it.
   * In a `Dialog` or a `Sheet`, the footer already stays in view: leave it
   * off.
   * @default false
   */
  sticky?: boolean
  /**
   * Name of the group when the set of actions is meaningful
   * ("Ações do formulário"). Omit for a purely visual cluster.
   */
  "aria-label"?: string
  ref?: React.Ref<HTMLDivElement>
}
```

### ButtonGroupWidth

`import type { ButtonGroupWidth } from "@amfernandesinc/ui"`

```ts
export type ButtonGroupWidth = "full" | "fit"
```

## `primitives/checkbox` — `@amfernandesinc/ui/checkbox`

### Checkbox

`import { Checkbox } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/checkbox"`

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `label` | `React.ReactNode` | — | — |
| `description` | `React.ReactNode` | — | — |
| `error` | `string` | — | — |
| `checked` | `boolean \| "indeterminate"` | — | `true`, `false` ou `"indeterminate"`: o estado misto de um "selecionar todos" quando só parte dos itens está marcada. Um clique no estado misto marca a caixa. |
| `defaultChecked` | `boolean \| "indeterminate"` | — | — |
| `onCheckedChange` | `(checked: boolean) => void` | — | Recebe sempre `true` ou `false`: um clique nunca produz o estado misto. |
| `readOnly` | `boolean` | — | Só leitura: mostra o estado, recebe foco e vai no formulário, mas o clique, o Espaço e o clique no rótulo não mudam o valor. A caixa perde o preenchimento da cor primária, como o fundo de um campo só leitura. Com `required`, o asterisco fica e o formulário não exige a marcação, como num campo de texto só leitura. |
| `id` | `string` | — | — |
| `ref` | `React.Ref<HTMLButtonElement>` | — | Allows getting a ref to the component instance. Once the component unmounts, React will set `ref.current` to `null` (or call the ref with `null` if you passed a callback ref). |

Repassa também: props de `@radix-ui/react-checkbox` (`CheckboxProps`); os atributos HTML da lista fechada da lib (`id`, `title`, `lang`, `dir`, `role`, `tabIndex`, `aria-*`, eventos `on*`, e os de formulário de um campo ou botão).

### CheckboxProps

`import type { CheckboxProps } from "@amfernandesinc/ui"`

```ts
export interface CheckboxProps
  extends Omit<
    ClosedDomProps<
      React.ComponentProps<typeof CheckboxPrimitive.Root>,
      "name" | "value" | "disabled" | "form",
      React.ButtonHTMLAttributes<HTMLButtonElement>
    >,
    // The control is a button: onChange/onInput never fire. The value comes
    // through onCheckedChange (react-hook-form: a Controller, not register).
    "id" | "checked" | "defaultChecked" | "onCheckedChange" | "asChild" | "onChange" | "onInput"
  > {
  label?: React.ReactNode
  description?: React.ReactNode
  error?: string
  /**
   * `true`, `false` ou `"indeterminate"`: o estado misto de um "selecionar
   * todos" quando só parte dos itens está marcada. Um clique no estado misto
   * marca a caixa.
   */
  checked?: boolean | "indeterminate"
  defaultChecked?: boolean | "indeterminate"
  /** Recebe sempre `true` ou `false`: um clique nunca produz o estado misto. */
  onCheckedChange?: (checked: boolean) => void
  /**
   * Só leitura: mostra o estado, recebe foco e vai no formulário, mas o
   * clique, o Espaço e o clique no rótulo não mudam o valor. A caixa perde o
   * preenchimento da cor primária, como o fundo de um campo só leitura. Com
   * `required`, o asterisco fica e o formulário não exige a marcação, como
   * num campo de texto só leitura.
   */
  readOnly?: boolean
  id?: string
  ref?: React.Ref<HTMLButtonElement>
}
```

## `primitives/checkbox-group` — `@amfernandesinc/ui/checkbox-group`

### CheckboxGroup

`import { CheckboxGroup } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/checkbox-group"`

Several choices out of a short list ("Interesses: Apartamento, Casa, Terreno"): the checkbox version of `RadioGroup`, with the same name, description, error and orientation. One `Checkbox` stays for a single yes or no ("Aceito os termos").

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `label` | `React.ReactNode` | — | The question the options answer ("Interesses"): the name of the group. |
| `description` | `React.ReactNode` | — | — |
| `error` | `string` | — | — |
| `options` | `CheckboxGroupOption[]` | **obrigatória** | The options, in order. Up to about six; more, a `Combobox multiple`. |
| `value` | `string[]` | — | The checked values, controlled, in the order of `options`. |
| `defaultValue` | `string[]` | — | The values checked at first, when the group keeps its own. |
| `onValueChange` | `(value: string[]) => void` | — | Receives every checked value, in the order of `options`. |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | — |
| `required` | `boolean` | — | At least one option checked. The group is announced as required, and a native form stops with "Marque pelo menos uma opção." under it. |
| `disabled` | `boolean` | — | — |
| `readOnly` | `boolean` | — | Só leitura: as opções mostram o estado, recebem foco e vão no formulário, mas nenhum clique (nem o "selecionar todos") muda o valor. Com `required`, o formulário não exige uma opção marcada. |
| `name` | `string` | — | Sends each checked option in a native form, as `name=value`. |
| `form` | `string` | — | The id of the `<form>` the values go with, when the group is outside it. |
| `selectAll` | `React.ReactNode` | — | A box above the options that checks or clears them all, with this text ("Todas as permissões"). Shows the mixed state while only some are checked; the options are indented under it. It is not sent in the form. |
| `labels` | `Partial<CheckboxGroupLabels>` | — | Texts of the group. Defaults in `defaultCheckboxGroupLabels`. |
| `id` | `string` | — | — |
| `ref` | `React.Ref<HTMLDivElement>` | — | — |

Repassa também: os atributos HTML da lista fechada da lib (`id`, `title`, `lang`, `dir`, `role`, `tabIndex`, `aria-*`, eventos `on*`, e os de formulário de um campo ou botão).

### defaultCheckboxGroupLabels

`import { defaultCheckboxGroupLabels } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/checkbox-group"`

```ts
const defaultCheckboxGroupLabels: CheckboxGroupLabels = {
  required: "obrigatório",
}
```

### CheckboxGroupLabels

`import type { CheckboxGroupLabels } from "@amfernandesinc/ui"`

```ts
export interface CheckboxGroupLabels {
  /**
   * Read with the group's name when it is `required`: a group cannot be
   * `aria-required`, so its name says it.
   */
  required: string
}
```

### CheckboxGroupOption

`import type { CheckboxGroupOption } from "@amfernandesinc/ui"`

```ts
export interface CheckboxGroupOption {
  value: string
  label: React.ReactNode
  /** A line under the label: what checking it means ("Pode aprovar propostas"). */
  description?: React.ReactNode
  disabled?: boolean
}
```

### CheckboxGroupProps

`import type { CheckboxGroupProps } from "@amfernandesinc/ui"`

```ts
export interface CheckboxGroupProps
  extends Omit<ClosedDomProps<React.HTMLAttributes<HTMLDivElement>>, "id" | "onChange"> {
  /** The question the options answer ("Interesses"): the name of the group. */
  label?: React.ReactNode
  description?: React.ReactNode
  error?: string
  /** The options, in order. Up to about six; more, a `Combobox multiple`. */
  options: CheckboxGroupOption[]
  /** The checked values, controlled, in the order of `options`. */
  value?: string[]
  /** The values checked at first, when the group keeps its own. */
  defaultValue?: string[]
  /** Receives every checked value, in the order of `options`. */
  onValueChange?: (value: string[]) => void
  /** @default "vertical" */
  orientation?: "vertical" | "horizontal"
  /**
   * At least one option checked. The group is announced as required, and a
   * native form stops with "Marque pelo menos uma opção." under it.
   */
  required?: boolean
  disabled?: boolean
  /**
   * Só leitura: as opções mostram o estado, recebem foco e vão no
   * formulário, mas nenhum clique (nem o "selecionar todos") muda o valor.
   * Com `required`, o formulário não exige uma opção marcada.
   */
  readOnly?: boolean
  /** Sends each checked option in a native form, as `name=value`. */
  name?: string
  /** The id of the `<form>` the values go with, when the group is outside it. */
  form?: string
  /**
   * A box above the options that checks or clears them all, with this text
   * ("Todas as permissões"). Shows the mixed state while only some are
   * checked; the options are indented under it. It is not sent in the form.
   */
  selectAll?: React.ReactNode
  /** Texts of the group. Defaults in `defaultCheckboxGroupLabels`. */
  labels?: Partial<CheckboxGroupLabels>
  id?: string
  ref?: React.Ref<HTMLDivElement>
}
```

## `primitives/grid` — `@amfernandesinc/ui/grid`

### Grid

`import { Grid } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/grid"`

Blocks in columns with a fixed space, in place of `grid gap-4 sm:grid-cols-2 xl:grid-cols-4`: KPIs, cards, charts side by side. The columns follow the grid's own width. For fields, `FormLayout`; for blocks one under the other, `Stack`.

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `children` | `React.ReactNode` | **obrigatória** | The blocks, one per cell: `Card`, `KpiCard`, a chart. |
| `columns` | `GridColumns` | `2` | How many blocks side by side when there is room: `4` for KPIs, `3` for cards of a list, `2` for charts. The lib picks when to wrap from the grid's own width, not the screen's: under that, 2 per row, then 1. |
| `gap` | `Space` | `"md"` | Space between the blocks, across and down: `md` 16px, `lg` 24px. |
| `as` | `"div" \| "section"` | `"div"` | `section` for a named part of the page ("Indicadores"): give it `aria-label` or `aria-labelledby`. |
| `ref` | `React.Ref<HTMLDivElement>` | — | — |

Repassa também: os atributos HTML da lista fechada da lib (`id`, `title`, `lang`, `dir`, `role`, `tabIndex`, `aria-*`, eventos `on*`, e os de formulário de um campo ou botão).

### GridColumns

`import type { GridColumns } from "@amfernandesinc/ui"`

```ts
export type GridColumns = 2 | 3 | 4
```

### GridProps

`import type { GridProps } from "@amfernandesinc/ui"`

```ts
export interface GridProps extends ClosedDomProps<React.HTMLAttributes<HTMLDivElement>> {
  /** The blocks, one per cell: `Card`, `KpiCard`, a chart. */
  children: React.ReactNode
  /**
   * How many blocks side by side when there is room: `4` for KPIs, `3` for
   * cards of a list, `2` for charts. The lib picks when to wrap from the
   * grid's own width, not the screen's: under that, 2 per row, then 1.
   * @default 2
   */
  columns?: GridColumns
  /**
   * Space between the blocks, across and down: `md` 16px, `lg` 24px.
   * @default "md"
   */
  gap?: Space
  /**
   * `section` for a named part of the page ("Indicadores"): give it
   * `aria-label` or `aria-labelledby`.
   * @default "div"
   */
  as?: "div" | "section"
  ref?: React.Ref<HTMLDivElement>
}
```

## `primitives/icon-button` — `@amfernandesinc/ui/icon-button`

### IconButton

`import { IconButton } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/icon-button"`

Square button with only an icon. Unlike `Button`, the accessible name is mandatory (`label`) and shows up as a tooltip, so the action is never a mystery for mouse or screen-reader users. Defaults to `type="button"` so an icon inside a form (clear, copy, toggle visibility) never submits it by accident.

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `icon` | `React.ReactNode` | **obrigatória** | The icon (e.g. a lucide-react element). Sized to 16px (20px at `lg`). |
| `label` | `string` | **obrigatória** | What the button does ("Editar", "Notificações"). Required: it is the accessible name and, by default, the tooltip text. |
| `variant` | `IconButtonVariant` | `"ghost"` | Same colours as `Button`. |
| `size` | `IconButtonSize` | `"md"` | — |
| `disabled` | `boolean` | `false` | The action is not available. The button is dimmed and ignores clicks and the keyboard, but it is never natively disabled: it is `aria-disabled`, so Tab still reaches it and its tooltip still says what it is. An icon with no tooltip and no focus would be a mystery, in a table row above all. |
| `loading` | `boolean` | `false` | The action is running: a spinner takes the place of the icon and the button ignores clicks, keeping the focus (`aria-busy`, `aria-disabled`). |
| `tooltip` | `boolean` | `true` | Show `label` as a tooltip on hover/focus. |
| `tooltipSide` | `TooltipProps["side"]` | `"top"` | Tooltip side. |
| `labels` | `Partial<ButtonLabels>` | — | Text for screen readers (`loading`). Defaults in `defaultButtonLabels`. |
| `ref` | `React.Ref<HTMLButtonElement>` | — | — |

Repassa também: os atributos HTML da lista fechada da lib (`id`, `title`, `lang`, `dir`, `role`, `tabIndex`, `aria-*`, eventos `on*`, e os de formulário de um campo ou botão).

### IconButtonProps

`import type { IconButtonProps } from "@amfernandesinc/ui"`

```ts
export interface IconButtonProps
  extends Omit<
    ClosedDomProps<React.ButtonHTMLAttributes<HTMLButtonElement>, ButtonDomProp>,
    "children" | "aria-label"
  > {
  /** The icon (e.g. a lucide-react element). Sized to 16px (20px at `lg`). */
  icon: React.ReactNode
  /**
   * What the button does ("Editar", "Notificações"). Required: it is the
   * accessible name and, by default, the tooltip text.
   */
  label: string
  /** Same colours as `Button`. @default "ghost" */
  variant?: IconButtonVariant
  /** @default "md" */
  size?: IconButtonSize
  /**
   * The action is not available. The button is dimmed and ignores clicks and
   * the keyboard, but it is never natively disabled: it is `aria-disabled`,
   * so Tab still reaches it and its tooltip still says what it is. An icon
   * with no tooltip and no focus would be a mystery, in a table row above all.
   */
  disabled?: boolean
  /**
   * The action is running: a spinner takes the place of the icon and the
   * button ignores clicks, keeping the focus (`aria-busy`, `aria-disabled`).
   */
  loading?: boolean
  /** Show `label` as a tooltip on hover/focus. @default true */
  tooltip?: boolean
  /** Tooltip side. @default "top" */
  tooltipSide?: TooltipProps["side"]
  /** Text for screen readers (`loading`). Defaults in `defaultButtonLabels`. */
  labels?: Partial<ButtonLabels>
  ref?: React.Ref<HTMLButtonElement>
}
```

### IconButtonSize

`import type { IconButtonSize } from "@amfernandesinc/ui"`

`sm` 32px — dense rows (table actions, menu footers); `md` 40px; `lg` 44px — touch target. A square of the shared control height, so it lines up with a `Button` or an `Input` of the same size.

```ts
export type IconButtonSize = ControlSize
```

### IconButtonVariant

`import type { IconButtonVariant } from "@amfernandesinc/ui"`

```ts
export type IconButtonVariant = "default" | "destructive" | "outline" | "secondary" | "ghost"
```

## `primitives/inline` — `@amfernandesinc/ui/inline`

### Inline

`import { Inline } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/inline"`

Items side by side that wrap to the next line when there is no room, with a fixed space between them, in place of `flex flex-wrap gap-*`: a row of filters, badges, a title beside its status. For actions, `ButtonGroup`; for blocks one under the other, `Stack`.

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `children` | `React.ReactNode` | **obrigatória** | — |
| `gap` | `Space` | `"sm"` | Space between the items: `xs` 4px, `sm` 8px, `md` 16px, `lg` 24px, `xl` 32px. The same space separates the lines when the row wraps. |
| `align` | `InlineAlign` | `"start"` | Where the items sit along the row. |
| `alignY` | `InlineAlignY` | `"center"` | Where the items sit across the row. `end` lines up their bottoms, e.g. a button next to a taller block. Fields side by side go in `FilterBar` or `FormLayout`, not here: a field takes the whole width of the row. |
| `as` | `"div" \| "section"` | `"div"` | `section` for a named part of the page (a row of filters): give it `aria-label` or `aria-labelledby`. |
| `ref` | `React.Ref<HTMLDivElement>` | — | — |

Repassa também: os atributos HTML da lista fechada da lib (`id`, `title`, `lang`, `dir`, `role`, `tabIndex`, `aria-*`, eventos `on*`, e os de formulário de um campo ou botão).

### InlineAlign

`import type { InlineAlign } from "@amfernandesinc/ui"`

```ts
export type InlineAlign = "start" | "center" | "end" | "between"
```

### InlineAlignY

`import type { InlineAlignY } from "@amfernandesinc/ui"`

```ts
export type InlineAlignY = "start" | "center" | "end"
```

### InlineProps

`import type { InlineProps } from "@amfernandesinc/ui"`

```ts
export interface InlineProps extends ClosedDomProps<React.HTMLAttributes<HTMLDivElement>> {
  children: React.ReactNode
  /**
   * Space between the items: `xs` 4px, `sm` 8px, `md` 16px, `lg` 24px, `xl`
   * 32px. The same space separates the lines when the row wraps.
   * @default "sm"
   */
  gap?: Space
  /** Where the items sit along the row. @default "start" */
  align?: InlineAlign
  /**
   * Where the items sit across the row. `end` lines up their bottoms, e.g. a
   * button next to a taller block. Fields side by side go in `FilterBar` or
   * `FormLayout`, not here: a field takes the whole width of the row.
   * @default "center"
   */
  alignY?: InlineAlignY
  /**
   * `section` for a named part of the page (a row of filters): give it
   * `aria-label` or `aria-labelledby`.
   * @default "div"
   */
  as?: "div" | "section"
  ref?: React.Ref<HTMLDivElement>
}
```

## `primitives/input` — `@amfernandesinc/ui/input`

### Input

`import { Input } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/input"`

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `type` | `InputType` | `"text"` | The kind of text. Only text kinds: the others draw the browser's own picker, and the library has a component for each. |
| `label` | `React.ReactNode` | — | — |
| `labelPosition` | `LabelPosition` | — | — |
| `description` | `React.ReactNode` | — | — |
| `error` | `string` | — | — |
| `required` | `boolean` | — | — |
| `leadingIcon` | `React.ReactNode` | — | Icon at the start of the box (`<SearchIcon />`): the field sizes it to 16px. |
| `trailingIcon` | `React.ReactNode` | — | Icon or `IconButton` at the end of the box (show password, clear). An icon is sized to 16px. |
| `size` | `ControlSize` | `"md"` | `sm` 32px, `md` 40px, `lg` 44px: the height of the bordered box, the same as a `Button` of that size. (Not the native `size` attribute.) |
| `ref` | `React.Ref<HTMLInputElement>` | — | — |

Repassa também: os atributos HTML da lista fechada da lib (`id`, `title`, `lang`, `dir`, `role`, `tabIndex`, `aria-*`, eventos `on*`, e os de formulário de um campo ou botão).

### InputProps

`import type { InputProps } from "@amfernandesinc/ui"`

```ts
export interface InputProps
  extends ClosedDomProps<React.InputHTMLAttributes<HTMLInputElement>, FieldDomProp> {
  /**
   * The kind of text. Only text kinds: the others draw the browser's own
   * picker, and the library has a component for each.
   * @default "text"
   */
  type?: InputType
  label?: React.ReactNode
  labelPosition?: LabelPosition
  description?: React.ReactNode
  error?: string
  required?: boolean
  /** Icon at the start of the box (`<SearchIcon />`): the field sizes it to 16px. */
  leadingIcon?: React.ReactNode
  /**
   * Icon or `IconButton` at the end of the box (show password, clear). An
   * icon is sized to 16px.
   */
  trailingIcon?: React.ReactNode
  /**
   * `sm` 32px, `md` 40px, `lg` 44px: the height of the bordered box, the same
   * as a `Button` of that size. (Not the native `size` attribute.)
   * @default "md"
   */
  size?: ControlSize
  ref?: React.Ref<HTMLInputElement>
}
```

### InputType

`import type { InputType } from "@amfernandesinc/ui"`

The text kinds of `<input>`. Every other `type` draws the browser's own UI (a date or colour picker, a range, a file chooser, number spinners), which the library replaces: `DateInput`, `TimePicker`, `Slider`, `FileUpload`, `NumberInput`, `Checkbox`.

```ts
export type InputType = "text" | "email" | "password" | "search" | "tel" | "url"
```

## `primitives/number-input` — `@amfernandesinc/ui/number-input`

### NumberInput

`import { NumberInput } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/number-input"`

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `value` | `number \| null` | — | The number, or `null` for an empty field (never `0` for empty). Controlled. |
| `defaultValue` | `number \| null` | `null` | Initial value of an uncontrolled field. |
| `onValueChange` | `(value: number \| null) => void` | — | Called with the number, or `null` when the field is emptied. |
| `decimals` | `number` | `0` | Decimal places allowed and shown (up to). `0` takes whole numbers only. |
| `min` | `number` | — | Smallest value. A smaller number is kept as typed: the field shows `labels.belowMin` when it is left, on Enter or on submit, and is invalid for the browser, so a native submit stops on it. The arrows and the stepper buttons stop at it. A negative `min` lets the minus sign be typed. |
| `max` | `number` | — | Largest value, as `min`, with `labels.aboveMax`. |
| `step` | `number` | `1` | What the arrows and the stepper buttons add or take. PageUp/PageDown move ten steps. |
| `prefix` | `React.ReactNode` | — | Fixed text before the number, inside the field. |
| `suffix` | `React.ReactNode` | — | Unit after the number, inside the field ("m²", "andares"). |
| `steppers` | `boolean` | `false` | Shows − and + buttons in the field. They do not take focus from the input. |
| `labels` | `Partial<NumberInputLabels>` | — | — |
| `required` | `boolean` | — | — |
| `ref` | `React.Ref<HTMLInputElement>` | — | — |
| `label` | `React.ReactNode` | — | — |
| `size` | `ControlSize` | `"md"` | `sm` 32px, `md` 40px, `lg` 44px: the height of the bordered box, the same as a `Button` of that size. (Not the native `size` attribute.) |
| `labelPosition` | `LabelPosition` | — | — |
| `description` | `React.ReactNode` | — | — |
| `error` | `string` | — | — |

Repassa também: os atributos HTML da lista fechada da lib (`id`, `title`, `lang`, `dir`, `role`, `tabIndex`, `aria-*`, eventos `on*`, e os de formulário de um campo ou botão).

### defaultNumberInputLabels

`import { defaultNumberInputLabels } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/number-input"`

```ts
const defaultNumberInputLabels: NumberInputLabels = {
  increment: "Aumentar",
  decrement: "Diminuir",
  belowMin: (min) => `O valor mínimo é ${min}.`,
  aboveMax: (max) => `O valor máximo é ${max}.`,
}
```

### NumberInputLabels

`import type { NumberInputLabels } from "@amfernandesinc/ui"`

```ts
export interface NumberInputLabels {
  /** Name of the "+" stepper button. */
  increment: string
  /** Name of the "−" stepper button. */
  decrement: string
  belowMin: (min: string) => string
  aboveMax: (max: string) => string
}
```

### NumberInputProps

`import type { NumberInputProps } from "@amfernandesinc/ui"`

```ts
export interface NumberInputProps
  extends Omit<
    InputProps,
    | "value"
    | "defaultValue"
    | "onChange"
    | "type"
    | "min"
    | "max"
    | "step"
    | "prefix"
    | "leadingIcon"
    | "trailingIcon"
    | "inputMode"
  > {
  /** The number, or `null` for an empty field (never `0` for empty). Controlled. */
  value?: number | null
  /** Initial value of an uncontrolled field. */
  defaultValue?: number | null
  /** Called with the number, or `null` when the field is emptied. */
  onValueChange?: (value: number | null) => void
  /** Decimal places allowed and shown (up to). `0` takes whole numbers only. @default 0 */
  decimals?: number
  /**
   * Smallest value. A smaller number is kept as typed: the field shows
   * `labels.belowMin` when it is left, on Enter or on submit, and is invalid
   * for the browser, so a native submit stops on it. The arrows and the
   * stepper buttons stop at it. A negative `min` lets the minus sign be typed.
   */
  min?: number
  /** Largest value, as `min`, with `labels.aboveMax`. */
  max?: number
  /** What the arrows and the stepper buttons add or take. PageUp/PageDown move ten steps. @default 1 */
  step?: number
  /** Fixed text before the number, inside the field. */
  prefix?: React.ReactNode
  /** Unit after the number, inside the field ("m²", "andares"). */
  suffix?: React.ReactNode
  /** Shows − and + buttons in the field. They do not take focus from the input. */
  steppers?: boolean
  labels?: Partial<NumberInputLabels>
}
```

## `primitives/radio-group` — `@amfernandesinc/ui/radio-group`

### RadioGroup

`import { RadioGroup } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/radio-group"`

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `label` | `React.ReactNode` | — | — |
| `description` | `React.ReactNode` | — | — |
| `error` | `string` | — | — |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | — |
| `options` | `RadioGroupOption[]` | **obrigatória** | The choices, in order. |
| `form` | `string` | — | The id of the `<form>` the field goes with, when it sits outside it. |
| `id` | `string` | — | — |
| `ref` | `React.Ref<HTMLDivElement>` | — | Allows getting a ref to the component instance. Once the component unmounts, React will set `ref.current` to `null` (or call the ref with `null` if you passed a callback ref). |

Repassa também: props de `@radix-ui/react-radio-group` (`RadioGroupProps`); os atributos HTML da lista fechada da lib (`id`, `title`, `lang`, `dir`, `role`, `tabIndex`, `aria-*`, eventos `on*`, e os de formulário de um campo ou botão).

### RadioGroupOption

`import type { RadioGroupOption } from "@amfernandesinc/ui"`

```ts
export interface RadioGroupOption {
  value: string
  label: React.ReactNode
  disabled?: boolean
  icon?: React.ComponentType<{ className?: string }>
}
```

### RadioGroupProps

`import type { RadioGroupProps } from "@amfernandesinc/ui"`

```ts
export interface RadioGroupProps
  extends Omit<
    ClosedDomProps<
      React.ComponentProps<typeof RadioGroupPrimitive.Root>,
      "defaultValue",
      React.HTMLAttributes<HTMLDivElement>
    >,
    "id" | "orientation" | "asChild"
  > {
  label?: React.ReactNode
  description?: React.ReactNode
  error?: string
  orientation?: "vertical" | "horizontal"
  /** The choices, in order. */
  options: RadioGroupOption[]
  /** The id of the `<form>` the field goes with, when it sits outside it. */
  form?: string
  id?: string
  ref?: React.Ref<HTMLDivElement>
}
```

## `primitives/segmented-control` — `@amfernandesinc/ui/segmented-control`

### SegmentedControl

`import { SegmentedControl } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/segmented-control"`

A row of mutually exclusive options with exactly one selected — an input, not navigation. Use it to switch how the same content is shown ("Lista | Grade", "Dia | Semana | Mês") or as a compact choice in a form. For switching between different panels of content use `Tabs`; for an independent on/off use `Toggle`. Built on Radix RadioGroup: `role="radiogroup"`, the four arrow keys move and select, one Tab stop for the whole group.

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `options` | `SegmentedControlOption[]` | **obrigatória** | 2–5 mutually exclusive options, always visible. |
| `value` | `string` | — | — |
| `defaultValue` | `string` | — | — |
| `onValueChange` | `(value: string) => void` | — | — |
| `label` | `string` | **obrigatória** | Name of the group ("Visualização", "Período"). By default it is not drawn (`labelPosition="hidden"`): the options are expected to make sense on their own next to the content they control. In a form, draw it with `labelPosition="up"` or `"left"`. |
| `labelPosition` | `LabelPosition` | `"hidden"` | Where the label goes. |
| `description` | `React.ReactNode` | — | Help text under the control, read with the group. |
| `error` | `string` | — | Error message under the control: marks the group invalid and is read with it. |
| `size` | `ControlSize` | `"md"` | `sm` 32px, `md` 40px, `lg` 44px: the height of the whole track, the same as a `Button` or an `Input` of that size. |
| `fill` | `boolean` | `false` | Stretch the segments equally to fill the container. |
| `iconOnly` | `boolean` | `false` | Show only the icons; each label becomes the accessible name and a tooltip. |
| `disabled` | `boolean` | — | — |
| `name` | `string` | — | Form field name. Renders a hidden input, so the choice is submitted with the form. |
| `form` | `string` | — | The id of the `<form>` the field goes with, when it sits outside it. |
| `required` | `boolean` | — | — |
| `ref` | `React.Ref<HTMLDivElement>` | — | — |

Repassa também: os atributos HTML da lista fechada da lib (`id`, `title`, `lang`, `dir`, `role`, `tabIndex`, `aria-*`, eventos `on*`, e os de formulário de um campo ou botão).

### SegmentedControlOption

`import type { SegmentedControlOption } from "@amfernandesinc/ui"`

```ts
export interface SegmentedControlOption {
  value: string
  label: string
  icon?: React.ComponentType<{ className?: string }>
  disabled?: boolean
}
```

### SegmentedControlProps

`import type { SegmentedControlProps } from "@amfernandesinc/ui"`

```ts
export interface SegmentedControlProps
  extends Omit<
    ClosedDomProps<React.HTMLAttributes<HTMLDivElement>>,
    "onChange" | "children" | "dir"
  > {
  /** 2–5 mutually exclusive options, always visible. */
  options: SegmentedControlOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /**
   * Name of the group ("Visualização", "Período"). By default it is not drawn
   * (`labelPosition="hidden"`): the options are expected to make sense on
   * their own next to the content they control. In a form, draw it with
   * `labelPosition="up"` or `"left"`.
   */
  label: string
  /** Where the label goes. @default "hidden" */
  labelPosition?: LabelPosition
  /** Help text under the control, read with the group. */
  description?: React.ReactNode
  /** Error message under the control: marks the group invalid and is read with it. */
  error?: string
  /**
   * `sm` 32px, `md` 40px, `lg` 44px: the height of the whole track, the same
   * as a `Button` or an `Input` of that size. @default "md"
   */
  size?: ControlSize
  /** Stretch the segments equally to fill the container. */
  fill?: boolean
  /** Show only the icons; each label becomes the accessible name and a tooltip. */
  iconOnly?: boolean
  disabled?: boolean
  /** Form field name. Renders a hidden input, so the choice is submitted with the form. */
  name?: string
  /** The id of the `<form>` the field goes with, when it sits outside it. */
  form?: string
  required?: boolean
  ref?: React.Ref<HTMLDivElement>
}
```

## `primitives/separator` — `@amfernandesinc/ui/separator`

### Separator

`import { Separator } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/separator"`

A 1px line between things that have no border of their own: rows inside a `Card`, sections of a form without cards. Not next to a `Card`, a table or another bordered block, where the border already separates and the line only floats in the gap. Vertical, it goes between the items of an `Inline` (the actions of a toolbar) and takes the height of that row.

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `ref` | `React.Ref<HTMLDivElement>` | — | Allows getting a ref to the component instance. Once the component unmounts, React will set `ref.current` to `null` (or call the ref with `null` if you passed a callback ref). |

Repassa também: props de `@radix-ui/react-separator` (`SeparatorProps`); os atributos HTML da lista fechada da lib (`id`, `title`, `lang`, `dir`, `role`, `tabIndex`, `aria-*`, eventos `on*`, e os de formulário de um campo ou botão).

### SeparatorProps

`import type { SeparatorProps } from "@amfernandesinc/ui"`

```ts
export interface SeparatorProps
  extends Omit<
    ClosedDomProps<
      React.ComponentProps<typeof SeparatorPrimitive.Root>,
      never,
      React.HTMLAttributes<HTMLDivElement>
    >,
    "children" | "asChild"
  > {
  ref?: React.Ref<HTMLDivElement>
}
```

## `primitives/skeleton` — `@amfernandesinc/ui/skeleton`

### Skeleton

`import { Skeleton } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/skeleton"`

A pulsing block in the shape of content that is still loading. It is only a picture (`aria-hidden`): a table of skeletons is not sixteen things to read. Put the blocks of one loading area in a `SkeletonGroup`, which tells screen readers, once, that it is loading.

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `variant` | `SkeletonVariant` | — | What it stands for, sized by the library: `text` (a line of body text; `lines` for a paragraph), `title`, `avatar` (40px circle), `control` (a field, 40px tall), `button`, `block` (a chart, an image, 160px tall). Prefer it to `width`/`height`, which override it. |
| `lines` | `number` | `1` | With `variant="text"`, how many lines: the last one shorter, as a paragraph ends. `height` and `shape` apply to each line, `width` to the whole paragraph. Give the lines a fixed `height` (`3`…`96`): `full` and the fractions have no height to fill here, and the lines collapse. |
| `width` | `SkeletonSize` | — | Width on the closed scale. `full` fills the parent. |
| `height` | `SkeletonSize` | — | Height on the closed scale. `full` fills the parent. |
| `shape` | `SkeletonShape` | `"rect" ("circle" with 'variant="avatar"')` | Shape of the block: `"rect"` (`rounded-inner`) or `"circle"` (`rounded-full`, for avatar placeholders). |
| `ref` | `React.Ref<HTMLDivElement>` | — | — |

Repassa também: os atributos HTML da lista fechada da lib (`id`, `title`, `lang`, `dir`, `role`, `tabIndex`, `aria-*`, eventos `on*`, e os de formulário de um campo ou botão).

### SkeletonGroup

`import { SkeletonGroup } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/skeleton"`

The one status of a loading area (`role="status"`): its `Skeleton` blocks are hidden, and it says "Carregando…" in their place. Lay the blocks out inside it as the content will be.

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `labels` | `Partial<SkeletonLabels>` | — | Text for screen readers. Defaults in `defaultSkeletonLabels`. |
| `ref` | `React.Ref<HTMLDivElement>` | — | — |

Repassa também: os atributos HTML da lista fechada da lib (`id`, `title`, `lang`, `dir`, `role`, `tabIndex`, `aria-*`, eventos `on*`, e os de formulário de um campo ou botão).

### SkeletonText

`import { SkeletonText } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/skeleton"`

Text still loading, in the shape of the text: the words, unseen, on the skeleton's fill, line by line. The bar has the width of the real text and breaks where it would, with no width written by hand. Unlike `Skeleton` (a `<div>`), it goes inside a `<p>`, a heading, a label or a button. Put it in the element the text will be in (the same `Typography` variant), so it has the same font and size.

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `children` | `React.ReactNode` | **obrigatória** | The text that will be there (a fixed label) or one of about its length. |
| `ref` | `React.Ref<HTMLSpanElement>` | — | — |

Repassa também: os atributos HTML da lista fechada da lib (`id`, `title`, `lang`, `dir`, `role`, `tabIndex`, `aria-*`, eventos `on*`, e os de formulário de um campo ou botão).

### defaultSkeletonLabels

`import { defaultSkeletonLabels } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/skeleton"`

```ts
const defaultSkeletonLabels: SkeletonLabels = {
  loading: "Carregando…",
}
```

### SkeletonGroupProps

`import type { SkeletonGroupProps } from "@amfernandesinc/ui"`

```ts
export interface SkeletonGroupProps extends ClosedDomProps<React.HTMLAttributes<HTMLDivElement>> {
  /** Text for screen readers. Defaults in `defaultSkeletonLabels`. */
  labels?: Partial<SkeletonLabels>
  ref?: React.Ref<HTMLDivElement>
}
```

### SkeletonLabels

`import type { SkeletonLabels } from "@amfernandesinc/ui"`

```ts
export interface SkeletonLabels {
  /**
   * Read once when the group appears. Also the name of a `Typography`
   * heading in `loading`.
   */
  loading: string
}
```

### SkeletonProps

`import type { SkeletonProps } from "@amfernandesinc/ui"`

```ts
export interface SkeletonProps extends ClosedDomProps<React.HTMLAttributes<HTMLDivElement>> {
  /**
   * What it stands for, sized by the library: `text` (a line of body text;
   * `lines` for a paragraph), `title`, `avatar` (40px circle), `control` (a
   * field, 40px tall), `button`, `block` (a chart, an image, 160px tall).
   * Prefer it to `width`/`height`, which override it.
   */
  variant?: SkeletonVariant
  /**
   * With `variant="text"`, how many lines: the last one shorter, as a
   * paragraph ends. `height` and `shape` apply to each line, `width` to the
   * whole paragraph. Give the lines a fixed `height` (`3`…`96`): `full` and
   * the fractions have no height to fill here, and the lines collapse.
   * @default 1
   */
  lines?: number
  /** Width on the closed scale. `full` fills the parent. */
  width?: SkeletonSize
  /** Height on the closed scale. `full` fills the parent. */
  height?: SkeletonSize
  /**
   * Shape of the block: `"rect"` (`rounded-inner`) or `"circle"` (`rounded-full`,
   * for avatar placeholders).
   * @default "rect" ("circle" with `variant="avatar"`)
   */
  shape?: SkeletonShape
  ref?: React.Ref<HTMLDivElement>
}
```

### SkeletonShape

`import type { SkeletonShape } from "@amfernandesinc/ui"`

```ts
export type SkeletonShape = "rect" | "circle"
```

### SkeletonSize

`import type { SkeletonSize } from "@amfernandesinc/ui"`

```ts
export type SkeletonSize = (typeof skeletonSizes)[number]
```

### SkeletonTextProps

`import type { SkeletonTextProps } from "@amfernandesinc/ui"`

```ts
export interface SkeletonTextProps extends ClosedDomProps<React.HTMLAttributes<HTMLSpanElement>> {
  /** The text that will be there (a fixed label) or one of about its length. */
  children: React.ReactNode
  ref?: React.Ref<HTMLSpanElement>
}
```

### SkeletonVariant

`import type { SkeletonVariant } from "@amfernandesinc/ui"`

What the block stands for, sized by the library: the line of a text, a title, an avatar, a field, a button, or a block of content.

```ts
export type SkeletonVariant = "text" | "title" | "avatar" | "control" | "button" | "block"
```

## `primitives/slider` — `@amfernandesinc/ui/slider`

### Slider

`import { Slider } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/slider"`

As props são uma união: cada forma abaixo é um jeito de usar o componente.

#### `SliderSingleProps`

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `range` | `false` | — | Two thumbs, a minimum and a maximum, when `true`. One thumb by default. |
| `value` | `number` | — | — |
| `defaultValue` | `number` | — | — |
| `onValueChange` | `(value: number) => void` | — | — |
| `onValueCommit` | `(value: number) => void` | — | Called when a drag or a key press ends, with the final value. |
| `label` | `React.ReactNode` | — | — |
| `aria-label` | `string` | — | Name for a slider with no visible `label`. |
| `description` | `React.ReactNode` | — | — |
| `error` | `string` | — | — |
| `disabled` | `boolean` | — | — |
| `min` | `number` | `0` | — |
| `max` | `number` | `100` | — |
| `step` | `number` | `1` | — |
| `showValue` | `boolean` | — | Shows the current value (or range) next to the label, formatted by `formatValue`. |
| `formatValue` | `(value: number) => string` | — | Text of a value: next to the label with `showValue`, and what a screen reader says for each thumb. Defaults to the Brazilian number format ("1.250", "2,5"). |
| `marks` | `Array<number \| SliderMark>` | — | Ticks under the track, with optional labels (`[0, 50, 100]` or `{ value, label }`). |
| `name` | `string` | — | Field name: a hidden input per thumb carries the value (a range sends the name twice). |
| `form` | `string` | — | — |
| `labels` | `Partial<SliderLabels>` | — | — |
| `id` | `string` | — | — |
| `ref` | `React.Ref<HTMLSpanElement>` | — | — |

#### `SliderRangeProps`

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `range` | `true` | **obrigatória** | Two thumbs: a minimum and a maximum. |
| `value` | `[number, number]` | — | — |
| `defaultValue` | `[number, number]` | — | — |
| `onValueChange` | `(value: [number, number]) => void` | — | — |
| `onValueCommit` | `(value: [number, number]) => void` | — | — |
| `minStepsBetweenThumbs` | `number` | `0` | Steps the two thumbs keep between them. |
| `label` | `React.ReactNode` | — | — |
| `aria-label` | `string` | — | Name for a slider with no visible `label`. |
| `description` | `React.ReactNode` | — | — |
| `error` | `string` | — | — |
| `disabled` | `boolean` | — | — |
| `min` | `number` | `0` | — |
| `max` | `number` | `100` | — |
| `step` | `number` | `1` | — |
| `showValue` | `boolean` | — | Shows the current value (or range) next to the label, formatted by `formatValue`. |
| `formatValue` | `(value: number) => string` | — | Text of a value: next to the label with `showValue`, and what a screen reader says for each thumb. Defaults to the Brazilian number format ("1.250", "2,5"). |
| `marks` | `Array<number \| SliderMark>` | — | Ticks under the track, with optional labels (`[0, 50, 100]` or `{ value, label }`). |
| `name` | `string` | — | Field name: a hidden input per thumb carries the value (a range sends the name twice). |
| `form` | `string` | — | — |
| `labels` | `Partial<SliderLabels>` | — | — |
| `id` | `string` | — | — |
| `ref` | `React.Ref<HTMLSpanElement>` | — | — |


### defaultSliderLabels

`import { defaultSliderLabels } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/slider"`

```ts
const defaultSliderLabels: SliderLabels = {
  min: "mínimo",
  max: "máximo",
}
```

### SliderLabels

`import type { SliderLabels } from "@amfernandesinc/ui"`

```ts
export interface SliderLabels {
  /** Added to the name of the first thumb of a range ("Preço mínimo"). */
  min: string
  /** Added to the name of the second thumb of a range ("Preço máximo"). */
  max: string
}
```

### SliderMark

`import type { SliderMark } from "@amfernandesinc/ui"`

```ts
export interface SliderMark {
  value: number
  /** Text under the tick. Without it, only the tick shows. */
  label?: string
}
```

### SliderProps

`import type { SliderProps } from "@amfernandesinc/ui"`

```ts
export type SliderProps = SliderSingleProps | SliderRangeProps
```

### SliderRangeProps

`import type { SliderRangeProps } from "@amfernandesinc/ui"`

```ts
export interface SliderRangeProps extends SliderBaseProps {
  /** Two thumbs: a minimum and a maximum. */
  range: true
  value?: [number, number]
  defaultValue?: [number, number]
  onValueChange?: (value: [number, number]) => void
  onValueCommit?: (value: [number, number]) => void
  /** Steps the two thumbs keep between them. @default 0 */
  minStepsBetweenThumbs?: number
}
```

### SliderSingleProps

`import type { SliderSingleProps } from "@amfernandesinc/ui"`

```ts
export interface SliderSingleProps extends SliderBaseProps {
  /** Two thumbs, a minimum and a maximum, when `true`. One thumb by default. */
  range?: false
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  /** Called when a drag or a key press ends, with the final value. */
  onValueCommit?: (value: number) => void
}
```

## `primitives/stack` — `@amfernandesinc/ui/stack`

### Stack

`import { Stack } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/stack"`

Blocks one under the other with a fixed space between them, in place of `space-y-*` or `flex flex-col gap-*`. For blocks side by side, `Inline`; for a whole page, `PageLayout`; for fields, `FormLayout`.

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `children` | `React.ReactNode` | **obrigatória** | — |
| `gap` | `Space` | `"md"` | Space between the blocks: `xs` 4px, `sm` 8px, `md` 16px, `lg` 24px (sections of a page), `xl` 32px. |
| `align` | `StackAlign` | `"stretch"` | Where the blocks sit across: `stretch` fills the width (cards, fields), the others keep each block at its own width. |
| `as` | `"div" \| "section"` | `"div"` | `section` for a named part of the page: give it `aria-labelledby` (its heading's `id`) or `aria-label`. |
| `ref` | `React.Ref<HTMLDivElement>` | — | — |

Repassa também: os atributos HTML da lista fechada da lib (`id`, `title`, `lang`, `dir`, `role`, `tabIndex`, `aria-*`, eventos `on*`, e os de formulário de um campo ou botão).

### StackAlign

`import type { StackAlign } from "@amfernandesinc/ui"`

```ts
export type StackAlign = "stretch" | "start" | "center" | "end"
```

### StackProps

`import type { StackProps } from "@amfernandesinc/ui"`

```ts
export interface StackProps extends ClosedDomProps<React.HTMLAttributes<HTMLDivElement>> {
  children: React.ReactNode
  /**
   * Space between the blocks: `xs` 4px, `sm` 8px, `md` 16px, `lg` 24px
   * (sections of a page), `xl` 32px.
   * @default "md"
   */
  gap?: Space
  /**
   * Where the blocks sit across: `stretch` fills the width (cards, fields),
   * the others keep each block at its own width.
   * @default "stretch"
   */
  align?: StackAlign
  /**
   * `section` for a named part of the page: give it `aria-labelledby` (its
   * heading's `id`) or `aria-label`.
   * @default "div"
   */
  as?: "div" | "section"
  ref?: React.Ref<HTMLDivElement>
}
```

## `primitives/switch` — `@amfernandesinc/ui/switch`

### Switch

`import { Switch } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/switch"`

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `label` | `React.ReactNode` | — | — |
| `description` | `React.ReactNode` | — | — |
| `error` | `string` | — | — |
| `id` | `string` | — | — |
| `ref` | `React.Ref<HTMLButtonElement>` | — | Allows getting a ref to the component instance. Once the component unmounts, React will set `ref.current` to `null` (or call the ref with `null` if you passed a callback ref). |

Repassa também: props de `@radix-ui/react-switch` (`SwitchProps`); os atributos HTML da lista fechada da lib (`id`, `title`, `lang`, `dir`, `role`, `tabIndex`, `aria-*`, eventos `on*`, e os de formulário de um campo ou botão).

### SwitchProps

`import type { SwitchProps } from "@amfernandesinc/ui"`

```ts
export interface SwitchProps
  extends Omit<
    ClosedDomProps<
      React.ComponentProps<typeof SwitchPrimitive.Root>,
      "name" | "value" | "disabled" | "form" | "defaultChecked",
      React.ButtonHTMLAttributes<HTMLButtonElement>
    >,
    // The control is a button: onChange/onInput never fire. The value comes
    // through onCheckedChange (react-hook-form: a Controller, not register).
    "id" | "asChild" | "onChange" | "onInput"
  > {
  label?: React.ReactNode
  description?: React.ReactNode
  error?: string
  id?: string
  ref?: React.Ref<HTMLButtonElement>
}
```

## `primitives/text-link` — `@amfernandesinc/ui/text-link`

### TextLink

`import { TextLink } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/text-link"`

A link inside text: a sentence, a table cell, a description ("veja o contrato", "abrir no mapa"). Inherits the size of the text around it. For an action that looks like a button (a call to action, a toolbar), use `Button` with `href`.

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `href` | `string` | **obrigatória** | Where it goes. A path (`/propostas/12`) goes through the `UIProvider`'s `renderLink`, so the router navigates without reloading. Unsafe protocols (`javascript:`, `vbscript:`, `file:`…) are dropped and the text renders without a link. |
| `children` | `React.ReactNode` | **obrigatória** | The words of the link, inside a sentence ("veja o [contrato]"). |
| `external` | `boolean` | `true for an address of another site, false otherwise` | Opens in a new tab, with a ↗ icon and "(abre em nova aba)" for screen readers. By default, an address of another site (`https://…`, `//…`, read as the browser reads it) opens in a new tab; a path, `#…` or `?…` stays in the app. Pass `false` for an absolute address of the app itself. |
| `labels` | `Partial<TextLinkLabels>` | — | Texts for screen readers. Defaults in `defaultTextLinkLabels`. |
| `ref` | `React.Ref<HTMLAnchorElement>` | — | — |

Repassa também: os atributos HTML da lista fechada da lib (`id`, `title`, `lang`, `dir`, `role`, `tabIndex`, `aria-*`, eventos `on*`, e os de formulário de um campo ou botão).

### defaultTextLinkLabels

`import { defaultTextLinkLabels } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/text-link"`

```ts
const defaultTextLinkLabels: TextLinkLabels = {
  newTab: "(abre em nova aba)",
}
```

### TextLinkLabels

`import type { TextLinkLabels } from "@amfernandesinc/ui"`

```ts
export interface TextLinkLabels {
  /** Read after the text of a link that opens in a new tab. */
  newTab: string
}
```

### TextLinkProps

`import type { TextLinkProps } from "@amfernandesinc/ui"`

```ts
export interface TextLinkProps
  extends ClosedDomProps<React.AnchorHTMLAttributes<HTMLAnchorElement>> {
  /**
   * Where it goes. A path (`/propostas/12`) goes through the `UIProvider`'s
   * `renderLink`, so the router navigates without reloading. Unsafe
   * protocols (`javascript:`, `vbscript:`, `file:`…) are dropped and the
   * text renders without a link.
   */
  href: string
  /** The words of the link, inside a sentence ("veja o [contrato]"). */
  children: React.ReactNode
  /**
   * Opens in a new tab, with a ↗ icon and "(abre em nova aba)" for screen
   * readers. By default, an address of another site (`https://…`, `//…`,
   * read as the browser reads it) opens in a new tab; a path, `#…` or `?…`
   * stays in the app. Pass `false` for an absolute address of the app itself.
   * @default true for an address of another site, false otherwise
   */
  external?: boolean
  /** Texts for screen readers. Defaults in `defaultTextLinkLabels`. */
  labels?: Partial<TextLinkLabels>
  ref?: React.Ref<HTMLAnchorElement>
}
```

## `primitives/textarea` — `@amfernandesinc/ui/textarea`

### Textarea

`import { Textarea } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/textarea"`

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `label` | `React.ReactNode` | — | — |
| `labelPosition` | `LabelPosition` | — | — |
| `description` | `React.ReactNode` | — | — |
| `error` | `string` | — | — |
| `required` | `boolean` | — | — |
| `autoResize` | `boolean` | — | — |
| `maxLength` | `number` | — | Besides limiting what can be typed, shows a counter ("27/500"). The counter is part of the field's description, read when the field gets focus; it is not announced at every key. Reaching the limit is announced once. |
| `labels` | `Partial<TextareaLabels>` | — | Text for screen readers. Defaults in `defaultTextareaLabels`. |
| `size` | `ControlSize` | `"md"` | Minimum height and padding: with `rows={1}` the box is 32px (`sm`), 40px (`md`) or 44px (`lg`), the height of an `Input` of that size. More rows and `autoResize` grow from there. |
| `ref` | `React.Ref<HTMLTextAreaElement>` | — | — |

Repassa também: os atributos HTML da lista fechada da lib (`id`, `title`, `lang`, `dir`, `role`, `tabIndex`, `aria-*`, eventos `on*`, e os de formulário de um campo ou botão).

### defaultTextareaLabels

`import { defaultTextareaLabels } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/textarea"`

```ts
const defaultTextareaLabels: TextareaLabels = {
  characterCount: (count, max) => `${count} de ${max} caracteres`,
  limitReached: (max) => `Limite de ${max} caracteres atingido`,
}
```

### TextareaLabels

`import type { TextareaLabels } from "@amfernandesinc/ui"`

```ts
export interface TextareaLabels {
  /** How a screen reader reads the counter, shown on screen as "27/500". */
  characterCount: (count: number, max: number) => string
  /** Announced once, when what is typed reaches `maxLength`. */
  limitReached: (max: number) => string
}
```

### TextareaProps

`import type { TextareaProps } from "@amfernandesinc/ui"`

```ts
export interface TextareaProps
  extends ClosedDomProps<React.TextareaHTMLAttributes<HTMLTextAreaElement>, FieldDomProp | "rows"> {
  label?: React.ReactNode
  labelPosition?: LabelPosition
  description?: React.ReactNode
  error?: string
  required?: boolean
  autoResize?: boolean
  /**
   * Besides limiting what can be typed, shows a counter ("27/500"). The
   * counter is part of the field's description, read when the field gets
   * focus; it is not announced at every key. Reaching the limit is announced
   * once.
   */
  maxLength?: number
  /** Text for screen readers. Defaults in `defaultTextareaLabels`. */
  labels?: Partial<TextareaLabels>
  /**
   * Minimum height and padding: with `rows={1}` the box is 32px (`sm`), 40px
   * (`md`) or 44px (`lg`), the height of an `Input` of that size. More rows
   * and `autoResize` grow from there.
   * @default "md"
   */
  size?: ControlSize
  ref?: React.Ref<HTMLTextAreaElement>
}
```

## `primitives/toggle` — `@amfernandesinc/ui/toggle`

### Toggle

`import { Toggle } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/toggle"`

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `variant` | `ToggleVariant` | `"default"` | — |
| `size` | `ControlSize` | `"md"` | `sm` 32px, `md` 40px, `lg` 44px: the height of the whole box, the same as a `Button` or an `Input` of that size. |
| `ref` | `React.Ref<React.ElementRef<typeof TogglePrimitive.Root>>` | — | — |

Repassa também: props de `@radix-ui/react-toggle` (`ToggleProps`); os atributos HTML da lista fechada da lib (`id`, `title`, `lang`, `dir`, `role`, `tabIndex`, `aria-*`, eventos `on*`, e os de formulário de um campo ou botão).

### ToggleProps

`import type { ToggleProps } from "@amfernandesinc/ui"`

```ts
export interface ToggleProps
  extends Omit<
    ClosedDomProps<
      React.ComponentPropsWithoutRef<typeof TogglePrimitive.Root>,
      "disabled",
      React.ButtonHTMLAttributes<HTMLButtonElement>
    >,
    "asChild"
  > {
  /** @default "default" */
  variant?: ToggleVariant
  /**
   * `sm` 32px, `md` 40px, `lg` 44px: the height of the whole box, the same as
   * a `Button` or an `Input` of that size.
   * @default "md"
   */
  size?: ControlSize
  ref?: React.Ref<React.ElementRef<typeof TogglePrimitive.Root>>
}
```

### ToggleVariant

`import type { ToggleVariant } from "@amfernandesinc/ui"`

The colour of a pressed `Toggle`.

```ts
export type ToggleVariant = NonNullable<VariantProps<typeof toggleVariants>["variant"]>
```

## `primitives/token` — `@amfernandesinc/ui/token`

### Token

`import { Token } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/token"`

Compact tinted chip for inline metadata, filters and selections — removable, clickable or a link. For a solid status label ("Aprovado", "Pendente") use `Badge`. The clickable part and the remove button are siblings (never nested): the label's hit area is stretched over the whole chip, with the × on top.

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `label` | `string` | **obrigatória** | — |
| `color` | `TokenColor` | `"gray"` | Categorical colour. |
| `size` | `"sm" \| "md"` | `"md"` | — |
| `icon` | `React.ComponentType<{ className?: string }>` | — | — |
| `onRemove` | `() => void` | — | Renders an × button ("Remover {label}"). |
| `onClick` | `(event: React.MouseEvent<HTMLElement>) => void` | — | Makes the whole token a button; with `href`, runs on the link's click. Receives the event: `event.preventDefault()` stops the link. |
| `href` | `string` | — | Makes the whole token a link. Unsafe protocols (`javascript:`…) are dropped and the token renders as plain text (or a button with `onClick`). |
| `target` | `React.HTMLAttributeAnchorTarget` | — | Link target. `"_blank"` also sets `rel="noopener noreferrer"`. |
| `disabled` | `boolean` | `false` | — |
| `labels` | `Partial<TokenLabels>` | — | — |
| `ref` | `React.Ref<HTMLSpanElement>` | — | — |

Repassa também: os atributos HTML da lista fechada da lib (`id`, `title`, `lang`, `dir`, `role`, `tabIndex`, `aria-*`, eventos `on*`, e os de formulário de um campo ou botão).

### defaultTokenLabels

`import { defaultTokenLabels } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/token"`

```ts
const defaultTokenLabels: TokenLabels = {
  remove: (label) => `Remover ${label}`,
}
```

### TokenColor

`import type { TokenColor } from "@amfernandesinc/ui"`

```ts
export type TokenColor =
  | "gray"
  | "red"
  | "orange"
  | "yellow"
  | "green"
  | "teal"
  | "blue"
  | "purple"
  | "pink"
```

### TokenLabels

`import type { TokenLabels } from "@amfernandesinc/ui"`

```ts
export interface TokenLabels {
  /** Accessible name of the remove button. */
  remove: (label: string) => string
}
```

### TokenProps

`import type { TokenProps } from "@amfernandesinc/ui"`

```ts
export interface TokenProps
  extends Omit<ClosedDomProps<React.HTMLAttributes<HTMLSpanElement>>, "onClick" | "children"> {
  label: string
  /** Categorical colour. @default "gray" */
  color?: TokenColor
  /** @default "md" */
  size?: "sm" | "md"
  icon?: React.ComponentType<{ className?: string }>
  /** Renders an × button ("Remover {label}"). */
  onRemove?: () => void
  /**
   * Makes the whole token a button; with `href`, runs on the link's click.
   * Receives the event: `event.preventDefault()` stops the link.
   */
  onClick?: (event: React.MouseEvent<HTMLElement>) => void
  /**
   * Makes the whole token a link. Unsafe protocols (`javascript:`…) are
   * dropped and the token renders as plain text (or a button with `onClick`).
   */
  href?: string
  /** Link target. `"_blank"` also sets `rel="noopener noreferrer"`. */
  target?: React.HTMLAttributeAnchorTarget
  disabled?: boolean
  labels?: Partial<TokenLabels>
  ref?: React.Ref<HTMLSpanElement>
}
```

## `primitives/typography` — `@amfernandesinc/ui/typography`

### Typography

`import { Typography } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/typography"`

| Prop | Tipo | Padrão | Descrição |
|---|---|---|---|
| `variant` | `TypographyVariant` | `"body"` | — |
| `as` | `TypographyAs` | — | Override the rendered element. Defaults to a semantic tag per variant. |
| `htmlFor` | `string` | — | With `as="label"`: the `id` of the control the text names. Ignored on any other element. |
| `tone` | `TypographyTone` | — | Colour of the text. Omit to keep the variant's natural tone (every variant inherits the surrounding colour except `caption`, which is muted). Pass `"inherit"` to explicitly inherit surrounding colour even on `caption`. |
| `align` | `TypographyAlign` | `the element's own` | Horizontal alignment. |
| `weight` | `TypographyWeight` | — | Override the font weight within the system scale (`400`, `500`, `600`). |
| `tabular` | `boolean` | `false` | Align digits vertically (`tabular-nums`), for KPIs, prices and counts. |
| `mono` | `boolean` | `false` | Geist Mono, for what is read character by character: an ID, a contract number, a hash, a code. |
| `truncate` | `boolean` | `false` | Single-line ellipsis truncation (`min-w-0 truncate`). Cut text shows the whole of it in the library's tooltip on hover, as `Button truncate` does. |
| `loading` | `boolean` | `false` | The text is still loading: the words in `children` (the real ones, or some of about their length) turn into a bar of skeleton, line by line, with the font and size of the variant. The bar is hidden from screen readers; a heading (`h1`–`h6`) is named "Carregando…" meanwhile, the text of `labels.skeleton.loading` in the `UIProvider`. |
| `ref` | `React.Ref<HTMLElement>` | — | — |

Repassa também: os atributos HTML da lista fechada da lib (`id`, `title`, `lang`, `dir`, `role`, `tabIndex`, `aria-*`, eventos `on*`, e os de formulário de um campo ou botão).

### TypographyAlign

`import type { TypographyAlign } from "@amfernandesinc/ui"`

```ts
export type TypographyAlign = "start" | "center" | "end"
```

### TypographyAs

`import type { TypographyAs } from "@amfernandesinc/ui"`

```ts
export type TypographyAs =
  | "div"
  | "span"
  | "p"
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "h5"
  | "h6"
  | "label"
  | "small"
  | "blockquote"
```

### TypographyProps

`import type { TypographyProps } from "@amfernandesinc/ui"`

```ts
export interface TypographyProps extends ClosedDomProps<React.HTMLAttributes<HTMLElement>> {
  /** @default "body" */
  variant?: TypographyVariant
  /** Override the rendered element. Defaults to a semantic tag per variant. */
  as?: TypographyAs
  /**
   * With `as="label"`: the `id` of the control the text names. Ignored on
   * any other element.
   */
  htmlFor?: string
  /**
   * Colour of the text. Omit to keep the variant's natural tone (every variant
   * inherits the surrounding colour except `caption`, which is muted). Pass
   * `"inherit"` to explicitly inherit surrounding colour even on `caption`.
   */
  tone?: TypographyTone
  /** Horizontal alignment. @default the element's own */
  align?: TypographyAlign
  /** Override the font weight within the system scale (`400`, `500`, `600`). */
  weight?: TypographyWeight
  /** Align digits vertically (`tabular-nums`), for KPIs, prices and counts. */
  tabular?: boolean
  /**
   * Geist Mono, for what is read character by character: an ID, a contract
   * number, a hash, a code.
   */
  mono?: boolean
  /**
   * Single-line ellipsis truncation (`min-w-0 truncate`). Cut text shows the
   * whole of it in the library's tooltip on hover, as `Button truncate` does.
   */
  truncate?: boolean
  /**
   * The text is still loading: the words in `children` (the real ones, or
   * some of about their length) turn into a bar of skeleton, line by line,
   * with the font and size of the variant. The bar is hidden from screen
   * readers; a heading (`h1`–`h6`) is named "Carregando…" meanwhile, the
   * text of `labels.skeleton.loading` in the `UIProvider`.
   */
  loading?: boolean
  ref?: React.Ref<HTMLElement>
}
```

### TypographyTone

`import type { TypographyTone } from "@amfernandesinc/ui"`

```ts
export type TypographyTone = "inherit" | "muted" | "destructive"
```

### TypographyVariant

`import type { TypographyVariant } from "@amfernandesinc/ui"`

```ts
export type TypographyVariant = NonNullable<VariantProps<typeof typographyVariants>["variant"]>
```

### TypographyWeight

`import type { TypographyWeight } from "@amfernandesinc/ui"`

```ts
export type TypographyWeight = "normal" | "medium" | "semibold"
```
