"use client"

import * as DialogPrimitive from "@radix-ui/react-dialog"
import { LogOut, Menu, Moon, PanelLeftClose, PanelLeftOpen, Sun, XIcon } from "lucide-react"
import * as React from "react"

import { useProvidedTheme, useThemeOwnedElsewhere } from "@/hooks/_internal/theme-context"
import { useIsMobile } from "@/hooks/use-is-mobile"
import type { Theme } from "@/hooks/use-theme"
import { useRenderLink } from "@/lib/_internal/link-context"
import { cn } from "@/lib/utils"
import { motionSheet, overlayBase } from "../overlays/_internal/animations"
import { useLayerTheme } from "../overlays/_internal/layer-theme"
import { Tooltip } from "../overlays/tooltip"
import { mergeLabels, useLibraryLabels } from "../primitives/_internal/library-labels"
import { TruncatedText } from "../primitives/_internal/truncated-text"
import { useControllableState } from "../primitives/_internal/use-controllable-state"
import { Avatar } from "../primitives/avatar"
import { IconButton } from "../primitives/icon-button"
import { Skeleton, SkeletonText } from "../primitives/skeleton"
import { Typography } from "../primitives/typography"
import { type AppShellItem, AppShellNavItem } from "./_internal/app-shell-item"
import { useStoredBoolean, writeStoredBoolean } from "./_internal/stored-boolean"

export type { AppShellItem }

export type AppShellHeight = "viewport" | "container"

/**
 * What a group with `items` does when clicked in the collapsed rail:
 * `"flyout"` opens its links in a menu beside the rail; `"expand"` expands the
 * menu with that group open and the other groups closed.
 */
export type AppShellRailGroups = "flyout" | "expand"

export interface AppShellLabels {
  /** Skip link that jumps to the page content. */
  skipToContent: string
  /** Accessible name of the `<nav>` that holds the items. */
  navigation: string
  /** Accessible title of the mobile menu dialog. */
  menu: string
  /** Mobile button that opens the menu. */
  openMenu: string
  /** Button that closes the mobile menu. */
  closeMenu: string
  /** Desktop button that collapses the menu to the icon rail. */
  collapse: string
  /** Desktop button that expands the icon rail back to the full menu. */
  expand: string
  /** Accessible name and tooltip of the brand when `onBrandClick` is set. */
  brandAction: string
  /** Theme control while the page is light. */
  useDarkTheme: string
  /** Theme control while the page is dark. */
  useLightTheme: string
  /** Signs the person in `account` out. */
  signOut: string
}

export const defaultAppShellLabels: AppShellLabels = {
  skipToContent: "Pular para o conteúdo",
  navigation: "Navegação principal",
  menu: "Menu",
  openMenu: "Abrir menu",
  closeMenu: "Fechar menu",
  collapse: "Recolher menu",
  expand: "Expandir menu",
  brandAction: "Voltar",
  useDarkTheme: "Usar tema escuro",
  useLightTheme: "Usar tema claro",
  signOut: "Sair",
}

/**
 * Who is signed in. The shell draws the row; this is not a slot.
 * Order, when the menu is expanded: avatar (unless `avatar` is `false`),
 * name, theme, sign-out.
 */
export interface AppShellAccount {
  /** Person's name, truncated. Also the avatar's accessible name. */
  name: string
  /**
   * The 32px circle. `false` drops it: no photo and no initials, and `src`
   * is ignored.
   * @default true
   */
  avatar?: boolean
  /**
   * Photo URL. Without it, or when it fails, the shell shows initials: the
   * first letter of the first name and of the last name.
   */
  src?: string
  /**
   * Signs the person out. Return a Promise and the button shows a spinner and
   * ignores double clicks until it settles.
   */
  // biome-ignore lint/suspicious/noConfusingVoidType: a sync callback or a Promise to wait for
  onSignOut: () => void | Promise<unknown>
}

/** First grapheme/code-point of the first name and of the last. One word keeps a single letter. */
function accountInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  const first = parts[0] ? (Array.from(parts[0])[0] ?? "") : ""
  const lastPart = parts.length > 1 ? parts[parts.length - 1] : undefined
  const last = lastPart ? (Array.from(lastPart)[0] ?? "") : ""
  return (first + last).toLocaleUpperCase("pt-BR")
}

function isPromiseLike(value: unknown): value is PromiseLike<unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as PromiseLike<unknown>).then === "function"
  )
}

export interface AppShellProps {
  /** Menu entries. The only required prop. */
  items: AppShellItem[]
  /** Mark the matching item as active (background accent + `aria-current="page"`). */
  isActive?: (item: AppShellItem) => boolean
  /**
   * Logo shown in the menu header (32px box) and in the mobile bar (28px box).
   * When `brandText` is present, give images an empty `alt` so the name is
   * not read twice.
   */
  brand?: React.ReactNode
  /** Product name shown next to `brand` while the menu is expanded. */
  brandText?: React.ReactNode
  /**
   * Turns `brand` into a button that calls this callback (e.g. "back to the
   * list" on a detail page). Without it the brand is not interactive.
   */
  onBrandClick?: () => void
  /**
   * Fixed bar above the content. It has the same 64px height as the menu
   * header, so the bottom borders line up. Its content is laid out in a flex
   * row; actions alone in the bar go in `<ButtonGroup align="end">`, which
   * pushes them to the right. A field right in the bar (the search, an
   * `Input` with `labelPosition="hidden"`) takes up to 320px.
   * Below 768px it moves into the mobile bar, to the right of the brand.
   */
  navbar?: React.ReactNode
  /**
   * Free area just above the account band (a version, a notice). The signed-in
   * person is `account`, drawn by the shell, not this slot. Read
   * `useAppShell().collapsed` to adapt the content to the 64px icon rail.
   */
  footer?: React.ReactNode
  /**
   * Who is signed in, in a fixed row at the bottom of the menu: avatar (unless
   * `avatar: false`), name, the theme control and sign-out. Omit it and that
   * band keeps only the theme control. There is no prop to reorder or restyle it.
   */
  account?: AppShellAccount
  /**
   * The session/account is still loading (before `account` has arrived): draws
   * the account band as skeletons (circle avatar, name bar, theme and sign-out
   * blocks) so the footer never shifts when the user arrives.
   * @default false
   */
  accountLoading?: boolean
  /**
   * Theme store the shell's control reads and writes. Inherits from
   * `<UIProvider>` when mounted inside one, else defaults to `defaultTheme`
   * (`amf-ui:theme`). Pass an explicit `createTheme` instance when overriding.
   */
  theme?: Theme
  /**
   * The light/dark control in the account band. There is no prop to move it.
   * `false` hides only that control, for a shell that does not own the page theme.
   * Under `<UIProvider theme={false}>` (another manager, like `next-themes`,
   * owns the theme) it is hidden unless `true` or a `theme` is passed here.
   * @default true, or false under `<UIProvider theme={false}>`
   */
  themeToggle?: boolean
  /**
   * `"viewport"` (`h-dvh`, default) fills the screen. `"container"` (`h-full`)
   * fills the parent box — use it below an Electron title bar or global banner.
   * @default "viewport"
   */
  height?: AppShellHeight
  /**
   * Standard content padding: 24px on desktop and 16px below 768px. Pass
   * `false` for edge-to-edge screens (maps, boards, full-bleed tables).
   * @default true
   */
  contentPadding?: boolean
  /**
   * The desktop menu is the 64px icon rail (controlled). Pair it with
   * `onCollapsedChange`; you then own the persistence (per user, in your
   * backend…) and `storageKey` is not used.
   */
  collapsed?: boolean
  /**
   * Called when the menu is collapsed or expanded (button,
   * `useAppShell().toggle`, or a rail group with `railGroups="expand"`).
   */
  onCollapsedChange?: (collapsed: boolean) => void
  /**
   * What a group with `items` does when clicked in the collapsed rail.
   * `"flyout"` opens its links in a menu beside the rail and the rail stays.
   * `"expand"` expands the menu (saved like the collapse button's choice)
   * with only that group open: the other groups close, even the one with the
   * current page, which then stands for it. Focus goes to the group.
   * @default "flyout"
   */
  railGroups?: AppShellRailGroups
  /**
   * Which groups are open, by item `id` (controlled). A group missing from
   * the object opens by itself when it has `defaultOpen` or holds the
   * current page. Pair it with `onOpenGroupsChange`. Without it the shell
   * keeps the groups the person opened or closed for as long as it is mounted.
   */
  openGroups?: Readonly<Record<string, boolean>>
  /**
   * Called with the state of the groups when the person opens or closes one,
   * or when a rail group expands the menu (`railGroups="expand"`).
   */
  onOpenGroupsChange?: (openGroups: Record<string, boolean>) => void
  /**
   * Initial collapsed state when the user never toggled the menu (the choice
   * is persisted in localStorage, see `storageKey`).
   * @default true
   */
  defaultCollapsed?: boolean
  /**
   * localStorage key for the user's choice. Give each app (or user, or
   * screen) its own; `false` keeps the choice only while the page is open.
   * @default "amf-ui:sidebar:collapsed"
   */
  storageKey?: string | false
  /**
   * The shell is still loading (the session being checked, the menu being
   * fetched): its own parts turn into skeletons, in their places, out of the
   * tab order. Covers the account band too; `accountLoading` alone skeletons only
   * that band, when only `account` has not arrived yet.
   * @default false
   */
  loading?: boolean
  /** Override any of the default pt-BR strings. */
  labels?: Partial<AppShellLabels>
  /** Page content, rendered inside `<main id="conteudo">` — the only area that scrolls. */
  children?: React.ReactNode
  /**
   * Ref to the `<main>` that scrolls. The page scrolls inside it, not the
   * window, so give it to your router's scroll restoration (or call
   * `mainRef.current.scrollTo(0, 0)` on navigation).
   */
  mainRef?: React.Ref<HTMLElement>
}

export interface AppShellState {
  /** `true` while the desktop menu is the 64px icon rail. Always `false` inside the mobile menu. */
  collapsed: boolean
  /** `true` below the `md:` breakpoint (48rem), same query as `useIsMobile`. */
  isMobile: boolean
  /** Closes the mobile menu. No-op when it is already closed. */
  closeMenu: () => void
  /** Collapses or expands the desktop menu, e.g. from a keyboard shortcut. */
  toggle: () => void
}

const AppShellContext = React.createContext<AppShellState | null>(null)

/** Shell state for content rendered inside `<AppShell>` (navbar, footer, page). */
export function useAppShell(): AppShellState {
  const shell = React.useContext(AppShellContext)
  if (!shell) {
    throw new Error("useAppShell() must be called inside <AppShell>.")
  }
  return shell
}

const STORAGE_KEY = "amf-ui:sidebar:collapsed"
const NO_GROUPS: Readonly<Record<string, boolean>> = {}

/** Ids of the groups (items with `items`), inside sections too. */
function groupIds(items: AppShellItem[]): string[] {
  return items.flatMap((item) => {
    if (item.type === "section") return groupIds(item.items ?? [])
    return item.items?.length ? [item.id] : []
  })
}
const MAIN_ID = "conteudo"
const ACCOUNT_PLACEHOLDER_NAME = "Usuário exemplo"

/** The menu entries while the shell loads: icon blocks and bars the width of their labels. */
function LoadingItems({ items, collapsed }: { items: AppShellItem[]; collapsed: boolean }) {
  return (
    <ul aria-hidden="true" data-slot="app-shell-loading-items" className="space-y-1">
      {items.map((item) =>
        item.type === "section" ? (
          <li key={item.id} className={collapsed ? "pt-1" : "pt-3"}>
            {collapsed ? (
              <div className="mx-2 mb-2 border-t border-sidebar-border" />
            ) : (
              <span className="block px-3 pb-1 text-xs font-medium">
                <SkeletonText>{item.label}</SkeletonText>
              </span>
            )}
            <LoadingItems items={item.items ?? []} collapsed={collapsed} />
          </li>
        ) : (
          <li key={item.id}>
            <LoadingRow
              label={item.label}
              collapsed={collapsed}
              labelClassName="min-w-0 truncate"
            />
          </li>
        ),
      )}
    </ul>
  )
}

/**
 * A menu row while the shell loads: the icon's block and a bar the width of
 * the label, laid out like the real row so nothing moves when it arrives.
 * `labelClassName` is the real label's, which differs between an item and
 * the collapse button.
 */
function LoadingRow({
  label,
  collapsed,
  labelClassName,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  label: React.ReactNode
  collapsed: boolean
  labelClassName: string
}) {
  return (
    <div
      {...props}
      className={cn(
        "flex w-full items-center gap-3 rounded-element px-3 py-2 text-sm font-medium",
        collapsed && "justify-center",
      )}
    >
      <Skeleton width="4" height="4" />
      {collapsed ? null : (
        <span className={labelClassName}>
          <SkeletonText>{label}</SkeletonText>
        </span>
      )}
    </div>
  )
}

const iconButtonClass = cn(
  "inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-element transition-colors",
  "state-layer",
  "focus-visible:focus-outline",
)

interface BrandMarkProps {
  brand: React.ReactNode
  onClick?: () => void
  label: string
  className: string
  withTooltip?: boolean
}

function BrandMark({ brand, onClick, label, className, withTooltip = false }: BrandMarkProps) {
  // A logo (`<img>`, `<svg>`) fills the box by itself: no class in the app.
  const box = cn(
    "shrink-0 overflow-hidden rounded-element [&>img]:size-full [&>img]:object-contain [&>svg]:size-full",
    className,
  )
  if (!onClick) {
    return (
      <span data-slot="app-shell-brand-mark" className={box}>
        {brand}
      </span>
    )
  }
  const button = (
    <button
      type="button"
      data-slot="app-shell-brand-mark"
      aria-label={label}
      onClick={onClick}
      className={cn(box, "cursor-pointer state-layer", "focus-visible:focus-outline")}
    >
      {brand}
    </button>
  )
  return withTooltip ? (
    <Tooltip content={label} side="right">
      {button}
    </Tooltip>
  ) : (
    button
  )
}

function ThemeToggleButton({
  theme,
  collapsed,
  toDark,
  toLight,
}: {
  theme: Theme
  collapsed: boolean
  toDark: string
  toLight: string
}) {
  const isDark = theme.useIsDark()
  return (
    <IconButton
      size="sm"
      variant="ghost"
      icon={isDark ? <Sun /> : <Moon />}
      label={isDark ? toLight : toDark}
      tooltipSide={collapsed ? "right" : "top"}
      onClick={() => theme.toggleTheme()}
    />
  )
}

function AppShellAccountBand({
  account,
  accountLoading,
  theme,
  themeToggle,
  collapsed,
  loading,
  labels,
}: {
  account?: AppShellAccount
  accountLoading: boolean
  theme: Theme
  themeToggle: boolean
  collapsed: boolean
  loading: boolean
  labels: AppShellLabels
}) {
  const [signingOut, setSigningOut] = React.useState(false)
  const signingOutRef = React.useRef(false)
  const mountedRef = React.useRef(true)
  React.useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const hasAccountSlot = account != null || accountLoading
  if (!hasAccountSlot && !themeToggle) return null

  const bandLoading = loading || accountLoading
  const showAvatar = hasAccountSlot && account?.avatar !== false
  const showName = hasAccountSlot && !collapsed
  const row = cn("flex gap-2 border-t p-3", collapsed ? "flex-col items-center" : "items-center")

  if (bandLoading) {
    return (
      <div data-slot="app-shell-account" aria-hidden="true" className={row}>
        {showAvatar ? <Skeleton shape="circle" width="8" height="8" /> : null}
        {showName ? (
          <span className="min-w-0 flex-1 truncate text-sm font-medium">
            <SkeletonText>{account?.name ?? ACCOUNT_PLACEHOLDER_NAME}</SkeletonText>
          </span>
        ) : null}
        {!showName && !collapsed ? <span className="flex-1" /> : null}
        {themeToggle ? <Skeleton width="8" height="8" /> : null}
        {hasAccountSlot ? <Skeleton width="8" height="8" /> : null}
      </div>
    )
  }

  const handleSignOut = () => {
    if (!account || signingOutRef.current) return
    const result = account.onSignOut()
    if (!isPromiseLike(result)) return
    signingOutRef.current = true
    setSigningOut(true)
    const done = () => {
      signingOutRef.current = false
      if (mountedRef.current) setSigningOut(false)
    }
    Promise.resolve(result).then(done, done)
  }

  const avatarEl =
    showAvatar && account != null ? (
      <Avatar
        size="sm"
        src={account.src}
        alt={account.name}
        fallback={accountInitials(account.name)}
      />
    ) : null

  return (
    <div data-slot="app-shell-account" className={row}>
      {avatarEl && collapsed && account != null ? (
        <Tooltip content={account.name} side="right">
          {avatarEl}
        </Tooltip>
      ) : (
        avatarEl
      )}
      {showName && account != null ? (
        <TruncatedText className="min-w-0 flex-1 truncate text-sm font-medium">
          {account.name}
        </TruncatedText>
      ) : null}
      {!showName && !collapsed ? <span className="flex-1" /> : null}
      {themeToggle ? (
        <ThemeToggleButton
          theme={theme}
          collapsed={collapsed}
          toDark={labels.useDarkTheme}
          toLight={labels.useLightTheme}
        />
      ) : null}
      {account != null ? (
        <IconButton
          size="sm"
          variant="ghost"
          icon={<LogOut />}
          label={labels.signOut}
          loading={signingOut}
          tooltipSide={collapsed ? "right" : "top"}
          onClick={handleSignOut}
        />
      ) : null}
    </div>
  )
}

function AppShell({
  items,
  isActive,
  brand,
  brandText,
  onBrandClick,
  navbar,
  footer,
  account,
  accountLoading = false,
  theme: themeProp,
  themeToggle: themeToggleProp,
  height = "viewport",
  contentPadding = true,
  collapsed: collapsedProp,
  onCollapsedChange,
  railGroups = "flyout",
  openGroups: openGroupsProp,
  onOpenGroupsChange,
  defaultCollapsed = true,
  storageKey = STORAGE_KEY,
  loading = false,
  labels,
  mainRef,
  children,
}: AppShellProps) {
  const renderLink = useRenderLink()
  const providedTheme = useProvidedTheme()
  const themeOwnedElsewhere = useThemeOwnedElsewhere()
  const theme = themeProp ?? providedTheme
  const themeToggle = themeToggleProp ?? (themeProp != null || !themeOwnedElsewhere)
  const l: AppShellLabels = mergeLabels(defaultAppShellLabels, useLibraryLabels("appShell"), labels)
  const isMobile = useIsMobile()
  // The saved choice comes through an external store: the server and the
  // hydrating render both see "nothing saved", so they agree; the saved value
  // is applied right after hydration.
  const controlled = collapsedProp !== undefined
  const persistKey = storageKey === false || controlled ? null : storageKey
  const stored = useStoredBoolean(persistKey)
  // Without storage the choice lives here, for the page's lifetime.
  const [unsaved, setUnsaved] = React.useState<boolean | null>(null)
  const collapsed = collapsedProp ?? (persistKey ? stored : unsaved) ?? defaultCollapsed
  const [menuOpen, setMenuOpen] = React.useState(false)
  const [collapseTipOpen, setCollapseTipOpen] = React.useState(false)
  // Groups the user opened or closed, shared by the desktop menu and the
  // mobile one (which remounts every time it opens).
  const [openGroups, setOpenGroups] = useControllableState<Readonly<Record<string, boolean>>>(
    openGroupsProp,
    NO_GROUPS,
    onOpenGroupsChange,
  )
  // Two changes in one event build on each other, not on the last render.
  const latestOpenGroups = React.useRef(openGroups)
  latestOpenGroups.current = openGroups
  const changeOpenGroups = React.useCallback(
    (change: Readonly<Record<string, boolean>>) => {
      const next = { ...latestOpenGroups.current, ...change }
      latestOpenGroups.current = next
      setOpenGroups(next)
    },
    [setOpenGroups],
  )
  const onOpenGroupChange = React.useCallback(
    (id: string, open: boolean) => changeOpenGroups({ [id]: open }),
    [changeOpenGroups],
  )
  const sidebarId = React.useId()

  const setCollapsed = React.useCallback(
    (next: boolean) => {
      if (!controlled) {
        if (persistKey) writeStoredBoolean(persistKey, next)
        else setUnsaved(next)
      }
      onCollapsedChange?.(next)
    },
    [controlled, persistKey, onCollapsedChange],
  )
  const toggleCollapsed = React.useCallback(
    () => setCollapsed(!collapsed),
    [collapsed, setCollapsed],
  )

  // `railGroups="expand"`: the rail button the person clicked is gone once
  // the menu expands, so focus goes to the same group in the expanded menu.
  const [focusGroup, setFocusGroup] = React.useState<string | null>(null)
  const onGroupFocused = React.useCallback(() => setFocusGroup(null), [])
  React.useEffect(() => {
    // A controlled parent that kept the rail: nothing to focus later.
    if (collapsed && focusGroup !== null) setFocusGroup(null)
  }, [collapsed, focusGroup])
  const latestItems = React.useRef(items)
  latestItems.current = items
  const expandToGroup = React.useCallback(
    (id: string) => {
      // Expanded first, then the groups: a parent that resets `openGroups`
      // whenever the menu expands still ends with only this group open.
      setCollapsed(false)
      changeOpenGroups(
        Object.fromEntries(groupIds(latestItems.current).map((group) => [group, group === id])),
      )
      setFocusGroup(id)
    },
    [changeOpenGroups, setCollapsed],
  )

  const closeMenu = React.useCallback(() => setMenuOpen(false), [])
  // An AppShell inside a dark part of the page opens a dark mobile menu.
  const menuTheme = useLayerTheme()

  // The menu dialog only exists below the breakpoint. Growing the window past
  // it must not leave an open modal (and its scroll lock) behind.
  React.useEffect(() => {
    if (!isMobile) setMenuOpen(false)
  }, [isMobile])

  const shell = React.useMemo<AppShellState>(
    () => ({ collapsed, isMobile, closeMenu, toggle: toggleCollapsed }),
    [collapsed, isMobile, closeMenu, toggleCollapsed],
  )
  // The mobile menu is always the expanded layout.
  const menuShell = React.useMemo<AppShellState>(() => ({ ...shell, collapsed: false }), [shell])

  const hasBrand = Boolean(brand) || Boolean(brandText)
  // While loading, a name given as text is a bar the width of the name.
  const shownBrandText =
    loading && typeof brandText === "string" ? <SkeletonText>{brandText}</SkeletonText> : brandText
  const brandInMenuClick = onBrandClick
    ? () => {
        onBrandClick()
        closeMenu()
      }
    : undefined

  const collapseButton = loading ? (
    // Not a button yet: a picture of it, out of the tab order.
    <LoadingRow
      aria-hidden="true"
      data-slot="app-shell-collapse"
      label={l.collapse}
      collapsed={collapsed}
      labelClassName="flex-1 truncate"
    />
  ) : (
    <button
      type="button"
      data-slot="app-shell-collapse"
      aria-controls={sidebarId}
      aria-label={collapsed ? l.expand : undefined}
      onClick={toggleCollapsed}
      className={cn(
        "flex w-full cursor-pointer items-center gap-3 rounded-element px-3 py-2 text-left text-sm font-medium text-muted-foreground transition-colors",
        "state-layer",
        "focus-visible:focus-outline",
        collapsed && "justify-center",
      )}
    >
      {collapsed ? (
        <PanelLeftOpen className="h-4 w-4 shrink-0" aria-hidden />
      ) : (
        <PanelLeftClose className="h-4 w-4 shrink-0" aria-hidden />
      )}
      {!collapsed ? <span className="flex-1 truncate">{l.collapse}</span> : null}
    </button>
  )

  return (
    <AppShellContext.Provider value={shell}>
      <div
        data-slot="app-shell"
        data-state={collapsed ? "collapsed" : "expanded"}
        data-height={height}
        className={cn(
          "flex w-full overflow-hidden bg-background text-foreground",
          height === "container" ? "h-full" : "h-dvh",
          // On paper the page must flow: no viewport-tall box, no inner scroll.
          "print:block print:h-auto print:overflow-visible",
        )}
      >
        <a
          href={`#${MAIN_ID}`}
          data-slot="app-shell-skip-link"
          // Moves the focus without touching the URL. With a hash router
          // (HashRouter, createHashHistory, common in Electron) `#conteudo` is
          // a route: the link opened a "not found" page. Elsewhere it left
          // `#conteudo` in the address and one more step in Back. The href
          // stays for a page without JavaScript.
          onClick={(event) => {
            const main = document.getElementById(MAIN_ID)
            if (!main) return
            event.preventDefault()
            main.focus()
          }}
          className={cn(
            "sr-only",
            "focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-(--z-toast) focus:rounded-element",
            "focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground",
            "focus:focus-outline",
          )}
        >
          {l.skipToContent}
        </a>

        <aside
          id={sidebarId}
          data-slot="app-shell-sidebar"
          data-state={collapsed ? "collapsed" : "expanded"}
          className={cn(
            // `overflow-hidden` keeps labels growing from 0 → full width from
            // exposing a horizontal scrollbar while the width animates.
            "hidden shrink-0 flex-col overflow-hidden border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width] duration-(--duration-medium) ease-(--ease-standard) md:flex print:hidden",
            collapsed ? "w-16" : "w-64",
          )}
        >
          {hasBrand ? (
            // `px-4` puts the 32px mark on the same 32px axis as the item
            // icons in both states, so it never shifts while the rail animates.
            <div
              data-slot="app-shell-brand"
              className="flex h-16 shrink-0 items-center gap-2 border-b px-4"
            >
              {brand ? (
                <BrandMark
                  brand={brand}
                  onClick={onBrandClick}
                  label={l.brandAction}
                  className="size-8"
                  withTooltip
                />
              ) : null}
              {!collapsed && brandText ? (
                <Typography variant="title" as="span" truncate>
                  {shownBrandText}
                </Typography>
              ) : null}
            </div>
          ) : null}

          {/* Below 768px the menu dialog holds the navigation and the footer:
              the hidden aside does not mount them too. A footer that fetches
              the account or registers shortcuts ran twice with the menu open,
              and the app's links (`renderLink`) mounted twice. Until the page
              is hydrated `isMobile` is false, so the server HTML keeps them. */}
          {isMobile ? (
            <div className="flex-1" />
          ) : (
            <nav
              aria-label={l.navigation}
              className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-4"
            >
              {loading ? (
                <LoadingItems items={items} collapsed={collapsed} />
              ) : (
                <ul className="space-y-1">
                  {items.map((item) => (
                    <AppShellNavItem
                      key={item.id}
                      item={item}
                      collapsed={collapsed}
                      isActive={isActive}
                      renderLink={renderLink}
                      openGroups={openGroups}
                      onOpenGroupChange={onOpenGroupChange}
                      onRailGroupExpand={railGroups === "expand" ? expandToGroup : undefined}
                      focusGroupId={focusGroup}
                      onGroupFocused={onGroupFocused}
                    />
                  ))}
                </ul>
              )}
            </nav>
          )}

          <div className="border-t px-3 py-2">
            {/* The same wrapper in both states: swapping it would remount the
                button and throw keyboard focus to the page body. The tooltip
                only opens on the rail, where the label is hidden. */}
            {loading ? (
              collapseButton
            ) : (
              <Tooltip
                content={l.expand}
                side="right"
                open={collapsed && collapseTipOpen}
                onOpenChange={setCollapseTipOpen}
              >
                {collapseButton}
              </Tooltip>
            )}
          </div>

          {footer && !isMobile ? (
            <div data-slot="app-shell-footer" className="border-t p-3">
              {footer}
            </div>
          ) : null}
          {/* On a phone the band lives in the menu sheet, not in this hidden aside. */}
          {isMobile ? null : (
            <AppShellAccountBand
              account={account}
              accountLoading={accountLoading}
              theme={theme}
              themeToggle={themeToggle}
              collapsed={collapsed}
              loading={loading}
              labels={l}
            />
          )}
        </aside>

        <div className="flex min-w-0 flex-1 flex-col print:block">
          {/* One bar for both layouts: on desktop it is the navbar (hidden
              when there is none); below 768px it also carries the menu
              button and the brand. Rendering `navbar` once avoids mounting
              the app's navbar twice. */}
          <header
            data-slot="app-shell-navbar"
            className={cn(
              "flex h-16 shrink-0 items-center gap-2 border-b border-sidebar-border bg-sidebar px-2 text-sidebar-foreground md:gap-3 md:px-6",
              !navbar && "md:hidden",
            )}
          >
            <DialogPrimitive.Root open={menuOpen} onOpenChange={setMenuOpen}>
              <div
                data-slot="app-shell-mobile-bar"
                className="flex min-w-0 items-center gap-2 md:hidden"
              >
                {loading ? (
                  <span
                    aria-hidden="true"
                    data-slot="app-shell-menu-button"
                    className="inline-flex size-11 shrink-0 items-center justify-center"
                  >
                    <Skeleton width="5" height="5" />
                  </span>
                ) : (
                  <DialogPrimitive.Trigger
                    ref={menuTheme.anchorRef}
                    aria-label={l.openMenu}
                    className={iconButtonClass}
                  >
                    <Menu className="size-5" aria-hidden />
                  </DialogPrimitive.Trigger>
                )}
                {brand ? (
                  <BrandMark
                    brand={brand}
                    onClick={onBrandClick}
                    label={l.brandAction}
                    className="size-7"
                  />
                ) : null}
                {brandText ? (
                  <Typography variant="subtitle" weight="semibold" as="span" truncate>
                    {shownBrandText}
                  </Typography>
                ) : null}
              </div>

              <DialogPrimitive.Portal>
                <DialogPrimitive.Overlay
                  data-slot="app-shell-menu-overlay"
                  className={cn(overlayBase, menuTheme.className)}
                />
                <DialogPrimitive.Content
                  ref={menuTheme.contentRef}
                  data-slot="app-shell-menu"
                  aria-describedby={undefined}
                  className={cn(
                    "fixed inset-y-0 left-0 z-(--z-modal) flex w-72 max-w-[85vw] flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground",
                    motionSheet,
                    "data-[state=open]:animate-in data-[state=closed]:animate-out",
                    "data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left",
                    menuTheme.className,
                  )}
                >
                  <DialogPrimitive.Title className="sr-only">{l.menu}</DialogPrimitive.Title>
                  <div className="flex h-16 shrink-0 items-center gap-2 border-b pl-4 pr-2">
                    {brand ? (
                      <BrandMark
                        brand={brand}
                        onClick={brandInMenuClick}
                        label={l.brandAction}
                        className="size-8"
                      />
                    ) : null}
                    {brandText ? (
                      <Typography variant="title" as="span" truncate>
                        {shownBrandText}
                      </Typography>
                    ) : null}
                    <DialogPrimitive.Close
                      aria-label={l.closeMenu}
                      className={cn(iconButtonClass, "ml-auto")}
                    >
                      <XIcon className="size-5" aria-hidden />
                    </DialogPrimitive.Close>
                  </div>
                  <AppShellContext.Provider value={menuShell}>
                    <nav
                      aria-label={l.navigation}
                      className="min-h-0 flex-1 overflow-y-auto px-3 py-4"
                    >
                      {loading ? (
                        <LoadingItems items={items} collapsed={false} />
                      ) : (
                        <ul className="space-y-1">
                          {items.map((item) => (
                            <AppShellNavItem
                              key={item.id}
                              item={item}
                              collapsed={false}
                              isActive={isActive}
                              touch
                              onNavigate={closeMenu}
                              renderLink={renderLink}
                              openGroups={openGroups}
                              onOpenGroupChange={onOpenGroupChange}
                            />
                          ))}
                        </ul>
                      )}
                    </nav>
                    {footer ? (
                      <div data-slot="app-shell-footer" className="border-t p-3">
                        {footer}
                      </div>
                    ) : null}
                    <AppShellAccountBand
                      account={account}
                      accountLoading={accountLoading}
                      theme={theme}
                      themeToggle={themeToggle}
                      collapsed={false}
                      loading={loading}
                      labels={l}
                    />
                  </AppShellContext.Provider>
                </DialogPrimitive.Content>
              </DialogPrimitive.Portal>
            </DialogPrimitive.Root>

            {navbar ? (
              <div
                data-slot="app-shell-navbar-content"
                // A field right in the bar (the search) stops at 320px.
                className="flex min-w-0 flex-1 items-center justify-end gap-3 md:justify-start [&>[data-slot=field-shell]]:max-w-80"
              >
                {navbar}
              </div>
            ) : null}
          </header>

          <main
            id={MAIN_ID}
            tabIndex={-1}
            data-slot="app-shell-main"
            ref={mainRef}
            className={cn(
              "min-h-0 flex-1 overflow-y-auto focus:outline-none print:overflow-visible",
              // A sticky bar of actions (`ButtonGroup sticky`, `FormLayout
              // stickyActions`) covers the bottom of the area: the field that
              // gets the focus scrolls to above it, not under it.
              "sm:has-[[data-sticky]]:scroll-pb-24",
              contentPadding && "p-4 md:p-6",
            )}
          >
            {children}
          </main>
        </div>
      </div>
    </AppShellContext.Provider>
  )
}

AppShell.displayName = "AppShell"

export { AppShell }
