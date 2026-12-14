"use client"

import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu"
import { Check, ChevronRight, Circle } from "lucide-react"
import * as React from "react"

import { renderLinkElement, useRenderLink } from "@/lib/_internal/link-context"
import { DEFAULT_ALLOWED_LINK_PROTOCOLS, isAllowedUrl } from "@/lib/url"
import { cn } from "@/lib/utils"
import { useComposedRefs } from "../primitives/_internal/compose-refs"
import { omitStyleProps } from "../primitives/_internal/strip-style-props"
import { motionMenu } from "./_internal/animations"
import type { OverlayContentProps } from "./_internal/content-props"
import { useLayerTheme } from "./_internal/layer-theme"
import { useOverlayContainer } from "./_internal/overlay-container"
import { asTriggerElement } from "./_internal/trigger-child"

type MenuIcon = React.ComponentType<{ className?: string }>

/** Action row. The default entry type — `type` can be omitted. */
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

/** Row with a check mark, for independent on/off options. */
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

export interface DropdownMenuRadioOption {
  value: string
  label: React.ReactNode
  icon?: MenuIcon
  disabled?: boolean
}

/** Mutually exclusive options (sort order, density…). */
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

/** Labelled section of rows. */
export interface DropdownMenuGroup {
  type: "group"
  id?: string
  label?: React.ReactNode
  items: DropdownMenuEntry[]
}

/** Row that opens a nested menu to the side. */
export interface DropdownMenuSubmenu {
  type: "submenu"
  id?: string
  label: React.ReactNode
  icon?: MenuIcon
  disabled?: boolean
  items: DropdownMenuEntry[]
}

export interface DropdownMenuSeparator {
  type: "separator"
  id?: string
}

export type DropdownMenuEntry =
  | DropdownMenuActionItem
  | DropdownMenuCheckboxItem
  | DropdownMenuRadioGroup
  | DropdownMenuGroup
  | DropdownMenuSubmenu
  | DropdownMenuSeparator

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

const contentClass = cn(
  "z-(--z-popover) min-w-[max(8rem,var(--radix-dropdown-menu-trigger-width))] overflow-y-auto overflow-x-hidden",
  "max-h-(--radix-dropdown-menu-content-available-height) rounded-container border border-border-strong bg-popover p-0.75 text-popover-foreground outline-none",
  motionMenu,
  "data-[state=open]:animate-in data-[state=closed]:animate-out",
  "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
  "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
)

// The highlighted row: the hover layer for the pointer, plus the inset focus
// ring when the keyboard took it there (5% alone is about 1.1:1). The menu
// moves focus to the row under the pointer, and the browser counts that as
// `:focus-visible`, so the panel says how it is being used (`data-modality`,
// see `useMenuModality`). In forced colours, where layers and rings of colour
// are flattened, the row takes the system highlight, as a native menu does.
const rowClass = cn(
  "relative flex w-full cursor-pointer select-none items-center gap-2 rounded-element px-2 py-1.5 text-left text-sm outline-none transition-colors",
  "focus:state-hover in-data-[modality=keyboard]:focus:focus-outline-inset",
  "forced-colors:data-highlighted:bg-[Highlight] forced-colors:data-highlighted:text-[HighlightText]",
  "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
  "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
)

// Checkbox and radio rows reserve the left gutter for their indicator.
const indicatorRowClass = cn(rowClass, "pl-8")

const labelClass = "px-2 py-1.5 text-xs font-medium text-muted-foreground"

type Modality = "keyboard" | "pointer"

/**
 * How the menu is being used: by the keyboard or by a pointer. Kept in a ref
 * (no render on every key or move) and written on the panels as
 * `data-modality`. Shared with the submenus, which open from either one.
 */
const ModalityContext = React.createContext<React.RefObject<Modality> | null>(null)

function useMenuModality() {
  const ref = React.useContext(ModalityContext)
  const mark = (modality: Modality) => (event: React.SyntheticEvent<HTMLElement>) => {
    if (ref) ref.current = modality
    event.currentTarget.setAttribute("data-modality", modality)
  }
  return {
    "data-modality": ref?.current ?? "pointer",
    onKeyDown: mark("keyboard"),
    onPointerMove: mark("pointer"),
  }
}

function Shortcut({ value }: { value?: string }) {
  if (!value) return null
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className="ml-auto pl-4 font-mono text-xs tracking-widest text-muted-foreground"
    >
      {value}
    </span>
  )
}

function keepOpenHandler(keepOpen: boolean | undefined, run?: () => void) {
  return (event: Event) => {
    if (keepOpen) event.preventDefault()
    run?.()
  }
}

function entryKey(entry: DropdownMenuEntry, index: number) {
  return entry.id ?? `${entry.type ?? "item"}-${index}`
}

/**
 * Library-only: a link row that also runs a click handler of its own with the
 * click event (the `onClick` of a Breadcrumb step folded into the "…" menu).
 * Not part of the public `DropdownMenuActionItem`.
 */
export interface LinkRowWithClick extends DropdownMenuActionItem {
  onLinkClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void
}

function ActionRow({ item }: { item: LinkRowWithClick }) {
  // A link item goes through the app's router link, as every link of the
  // library does (a hidden Breadcrumb step is one of these).
  const renderLink = useRenderLink()
  const Icon = item.icon
  const destructive = item.variant === "destructive"
  const className = cn(rowClass, destructive && "text-destructive-text")
  const content = (
    <>
      {Icon ? <Icon className="size-4" aria-hidden /> : null}
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
      <Shortcut value={item.shortcut} />
    </>
  )

  const hrefIsSafe = item.href != null && isAllowedUrl(item.href, DEFAULT_ALLOWED_LINK_PROTOCOLS)
  const safeHref = hrefIsSafe ? item.href : undefined
  if (
    process.env.NODE_ENV !== "production" &&
    item.href != null &&
    item.href !== "" &&
    !hrefIsSafe
  ) {
    console.warn(
      `[DropdownMenu] href "${item.href}" was blocked because its protocol is not on the allowlist. Rendering the item as an action.`,
    )
  }

  if (safeHref !== undefined) {
    return (
      <DropdownMenuPrimitive.Item
        asChild
        disabled={item.disabled}
        data-slot="dropdown-menu-item"
        data-variant={item.variant ?? "default"}
        className={className}
        onSelect={keepOpenHandler(item.keepOpen, item.onSelect)}
      >
        {renderLinkElement(renderLink, {
          href: safeHref,
          onClick: item.onLinkClick,
          target: item.target,
          rel: item.target === "_blank" ? "noopener noreferrer" : undefined,
          children: content,
        })}
      </DropdownMenuPrimitive.Item>
    )
  }

  return (
    <DropdownMenuPrimitive.Item
      disabled={item.disabled}
      data-slot="dropdown-menu-item"
      data-variant={item.variant ?? "default"}
      className={className}
      onSelect={keepOpenHandler(item.keepOpen, item.onSelect)}
    >
      {content}
    </DropdownMenuPrimitive.Item>
  )
}

function CheckboxRow({ item }: { item: DropdownMenuCheckboxItem }) {
  const Icon = item.icon
  return (
    <DropdownMenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      checked={item.checked}
      onCheckedChange={(checked) => item.onCheckedChange(checked === true)}
      disabled={item.disabled}
      className={indicatorRowClass}
      onSelect={keepOpenHandler(item.keepOpen)}
    >
      <span className="absolute left-2 flex size-4 items-center justify-center">
        <DropdownMenuPrimitive.ItemIndicator>
          <Check className="size-4" aria-hidden />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {Icon ? <Icon className="size-4" aria-hidden /> : null}
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
      <Shortcut value={item.shortcut} />
    </DropdownMenuPrimitive.CheckboxItem>
  )
}

function RadioGroupRows({ group }: { group: DropdownMenuRadioGroup }) {
  const labelId = React.useId()
  return (
    <DropdownMenuPrimitive.RadioGroup
      data-slot="dropdown-menu-radio-group"
      value={group.value}
      onValueChange={group.onValueChange}
      aria-labelledby={group.label ? labelId : undefined}
    >
      {group.label ? (
        <DropdownMenuPrimitive.Label id={labelId} className={labelClass}>
          {group.label}
        </DropdownMenuPrimitive.Label>
      ) : null}
      {group.options.map((option) => {
        const Icon = option.icon
        return (
          <DropdownMenuPrimitive.RadioItem
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            data-slot="dropdown-menu-radio-item"
            className={indicatorRowClass}
            onSelect={keepOpenHandler(group.keepOpen)}
          >
            <span className="absolute left-2 flex size-4 items-center justify-center">
              <DropdownMenuPrimitive.ItemIndicator>
                <Circle className="size-2 fill-current" aria-hidden />
              </DropdownMenuPrimitive.ItemIndicator>
            </span>
            {Icon ? <Icon className="size-4" aria-hidden /> : null}
            <span className="min-w-0 flex-1 truncate">{option.label}</span>
          </DropdownMenuPrimitive.RadioItem>
        )
      })}
    </DropdownMenuPrimitive.RadioGroup>
  )
}

function GroupRows({ group }: { group: DropdownMenuGroup }) {
  const labelId = React.useId()
  return (
    <DropdownMenuPrimitive.Group
      data-slot="dropdown-menu-group"
      aria-labelledby={group.label ? labelId : undefined}
    >
      {group.label ? (
        <DropdownMenuPrimitive.Label id={labelId} className={labelClass}>
          {group.label}
        </DropdownMenuPrimitive.Label>
      ) : null}
      <Entries items={group.items} />
    </DropdownMenuPrimitive.Group>
  )
}

function SubmenuRow({ item }: { item: DropdownMenuSubmenu }) {
  const Icon = item.icon
  // Same container as the menu itself (the modal it was opened from, if any).
  const container = useOverlayContainer()
  const modality = useMenuModality()
  // A submenu opened from a dark menu is dark too.
  const theme = useLayerTheme()
  return (
    <DropdownMenuPrimitive.Sub>
      <DropdownMenuPrimitive.SubTrigger
        ref={theme.anchorRef}
        data-slot="dropdown-menu-sub-trigger"
        disabled={item.disabled}
        className={cn(
          rowClass,
          "data-[state=open]:bg-accent data-[state=open]:text-accent-foreground",
        )}
      >
        {Icon ? <Icon className="size-4" aria-hidden /> : null}
        <span className="min-w-0 flex-1 truncate">{item.label}</span>
        <ChevronRight className="ml-auto size-4" aria-hidden />
      </DropdownMenuPrimitive.SubTrigger>
      <DropdownMenuPrimitive.Portal container={container}>
        <DropdownMenuPrimitive.SubContent
          {...modality}
          ref={theme.contentRef}
          data-slot="dropdown-menu-sub-content"
          sideOffset={4}
          collisionPadding={8}
          loop
          className={cn(
            contentClass,
            "origin-(--radix-dropdown-menu-content-transform-origin)",
            theme.className,
          )}
        >
          <Entries items={item.items} />
        </DropdownMenuPrimitive.SubContent>
      </DropdownMenuPrimitive.Portal>
    </DropdownMenuPrimitive.Sub>
  )
}

function Entries({ items }: { items: DropdownMenuEntry[] }) {
  return (
    <>
      {items.map((entry, index) => {
        const key = entryKey(entry, index)
        switch (entry.type) {
          case "separator":
            return (
              <DropdownMenuPrimitive.Separator
                key={key}
                data-slot="dropdown-menu-separator"
                className="-mx-1 my-1 h-px bg-border"
              />
            )
          case "checkbox":
            return <CheckboxRow key={key} item={entry} />
          case "radio":
            return <RadioGroupRows key={key} group={entry} />
          case "group":
            return <GroupRows key={key} group={entry} />
          case "submenu":
            return <SubmenuRow key={key} item={entry} />
          default:
            return <ActionRow key={key} item={entry} />
        }
      })}
    </>
  )
}

/**
 * Menu of actions anchored to a trigger. Data-driven: describe the rows in
 * `items` (actions, links, checkboxes, radio groups, labelled groups,
 * separators and submenus) and the component renders them with full
 * keyboard support (arrows, Home/End, typeahead, Escape returns focus).
 *
 * For page navigation use `AppShell`/`Tabs`; for picking a form value use
 * `Combobox`.
 */
function DropdownMenu({
  trigger,
  items,
  open,
  defaultOpen,
  onOpenChange,
  side = "bottom",
  align = "start",
  modal = true,
  ref,
  contentProps,
}: DropdownMenuProps) {
  // Inside a Dialog, AlertDialog or Sheet the menu renders into the modal (not
  // into <body>): see `OverlayContainerProvider`. `null`: the modal is still
  // mounting and its element comes in the next pass.
  const container = useOverlayContainer()
  // Opened from the keyboard (Enter, Space, ↓ on the trigger), the first row
  // is focused before any key reaches the panel: the trigger tells it.
  const modality = React.useRef<Modality>("pointer")
  // Opened from a dark part of the page, the menu is dark too.
  const theme = useLayerTheme()
  const contentRef = useComposedRefs(theme.contentRef, ref)

  return (
    <DropdownMenuPrimitive.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      modal={modal}
    >
      <DropdownMenuPrimitive.Trigger
        asChild
        data-slot="dropdown-menu-trigger"
        ref={theme.anchorRef}
        onKeyDown={() => {
          modality.current = "keyboard"
        }}
        onPointerDown={() => {
          modality.current = "pointer"
        }}
      >
        {asTriggerElement(trigger)}
      </DropdownMenuPrimitive.Trigger>
      {container === null ? null : (
        <DropdownMenuPrimitive.Portal container={container}>
          <ModalityContext.Provider value={modality}>
            <MenuContent
              side={side}
              align={align}
              className={theme.className}
              items={items}
              contentRef={contentRef}
              contentProps={contentProps}
            />
          </ModalityContext.Provider>
        </DropdownMenuPrimitive.Portal>
      )}
    </DropdownMenuPrimitive.Root>
  )
}

function MenuContent({
  side,
  align,
  className,
  items,
  contentRef,
  contentProps,
}: Pick<DropdownMenuProps, "side" | "align" | "items" | "contentProps"> & {
  className?: string
  contentRef?: React.Ref<HTMLDivElement>
}) {
  const modality = useMenuModality()
  return (
    <DropdownMenuPrimitive.Content
      {...omitStyleProps(contentProps ?? {})}
      ref={contentRef}
      {...modality}
      data-slot="dropdown-menu-content"
      side={side}
      align={align}
      sideOffset={4}
      collisionPadding={8}
      loop
      className={cn(
        contentClass,
        "origin-(--radix-dropdown-menu-content-transform-origin)",
        className,
      )}
    >
      <Entries items={items} />
    </DropdownMenuPrimitive.Content>
  )
}

DropdownMenu.displayName = "DropdownMenu"

export { DropdownMenu }
