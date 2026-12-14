"use client"

import * as React from "react"
import type { Labels as CalendarDayPickerLabels } from "react-day-picker"

import { ThemeStoreProvider } from "@/hooks/_internal/theme-context"
import { themeForKey } from "@/hooks/_internal/theme-for-key"
import { type Theme, defaultTheme } from "@/hooks/use-theme"
import { LinkProvider, type RenderLink } from "@/lib/render-link"
import type { ChartLabels } from "../data/bar-chart"
import type { DataTableLabels } from "../data/data-table"
import type { ImageLabels } from "../data/image"
import type { ScheduleLabels } from "../data/schedule"
import type { TreeLabels } from "../data/tree"
import type { VideoLabels } from "../data/video"
import type { CEPInputLabels } from "../domain/cep-input"
import type { CurrencyInputLabels } from "../domain/currency-input"
import type { FileUploadLabels } from "../domain/file-upload"
import type { MultiInputLabels } from "../domain/multi-input"
import type { PercentageInputLabels } from "../domain/percentage-input"
import type { CalendarLabels } from "../forms/calendar"
import type { ComboboxLabels } from "../forms/combobox"
import type { DateInputLabels } from "../forms/date-input"
import type { DateRangePickerLabels } from "../forms/date-range-picker"
import type { SelectLabels } from "../forms/select"
import type { TimePickerLabels } from "../forms/time-picker"
import type { AppShellLabels } from "../navigation/app-shell"
import type { BreadcrumbLabels } from "../navigation/breadcrumb"
import type { CommandPaletteLabels } from "../navigation/command-palette"
import type { PaginationLabels } from "../navigation/pagination"
import type { StepperLabels } from "../navigation/stepper"
import { LibraryLabelsContext } from "../primitives/_internal/library-labels"
import {
  type ValidationLabels,
  defaultValidationLabels,
} from "../primitives/_internal/validation-labels"
import { ValidationLabelsContext } from "../primitives/_internal/validation-labels-context"
import type { ButtonLabels } from "../primitives/button"
import type { CheckboxGroupLabels } from "../primitives/checkbox-group"
import type { NumberInputLabels } from "../primitives/number-input"
import type { SkeletonLabels } from "../primitives/skeleton"
import type { SliderLabels } from "../primitives/slider"
import type { TextLinkLabels } from "../primitives/text-link"
import type { TextareaLabels } from "../primitives/textarea"
import type { TokenLabels } from "../primitives/token"
import type { DialogLabels } from "./_internal/modal-close"
import type { AlertDialogLabels } from "./alert-dialog"
import type { CollapsibleLabels } from "./collapsible"
import type { ToasterLabels } from "./sonner"
import type { TourLabels } from "./tour"

import { warnOverriddenTokens } from "./_internal/token-guard"
import { Toaster, type ToasterProps } from "./sonner"
import { TitleTooltips } from "./title-tooltips"

/**
 * Texts the whole app shares, swapped once at the root, one key per
 * component (`dataTable`, `pagination`…). Each component merges its pt-BR
 * defaults, then these, then its own `labels` prop. `Timeline` is left out:
 * it renders on the server, where there is no context; give it `labels`.
 */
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

/** Set inside a `UIProvider`: a nested one only adds texts and links. */
const InsideUIProvider = React.createContext(false)

/**
 * Single root setup for `@amfernandesinc/ui`. Mount once at the root of the
 * app to install the theme store, mount `<Toaster />` and `<TitleTooltips />`,
 * and provide the theme store to `<AppShell>` automatically.
 *
 * A `UIProvider` inside another (a section in another language, an embedded
 * app with its own router) applies its `labels` (each component's over the
 * outer one's) and its `renderLink` to what it wraps. The theme, the toaster
 * and the title tooltips stay the outermost one's.
 */
function UIProvider(props: UIProviderProps) {
  const nested = React.useContext(InsideUIProvider)
  if (nested) return <NestedUIProvider {...props} />
  return <RootUIProvider {...props} />
}

/** What only the outermost provider sets up. */
const ROOT_ONLY = ["theme", "themeStorageKey", "toaster", "titleTooltips"] as const

function mergeLabels<T extends object>(outer: T, inner: object): T {
  const merged = { ...outer } as Record<string, unknown>
  for (const [key, value] of Object.entries(inner)) {
    if (value === undefined) continue
    const base = merged[key]
    merged[key] =
      base && value && typeof base === "object" && typeof value === "object"
        ? mergeLabels(base, value)
        : value
  }
  return merged as T
}

function NestedUIProvider({ children, renderLink, labels, ...props }: UIProviderProps) {
  const ignored = ROOT_ONLY.filter((key) => props[key] !== undefined)
  const ignoredKey = ignored.join(",")
  React.useEffect(() => {
    if (ignoredKey === "" || process.env.NODE_ENV === "production") return
    console.warn(
      `[UIProvider] is nested inside another one: ${ignoredKey
        .split(",")
        .map((key) => `\`${key}\``)
        .join(
          ", ",
        )} only apply in the outermost one. A nested provider passes on \`labels\` and \`renderLink\`.`,
    )
  }, [ignoredKey])

  const outerLabels = React.useContext(LibraryLabelsContext)
  const outerValidation = React.useContext(ValidationLabelsContext)
  const libraryLabels = React.useMemo(
    () => (labels ? mergeLabels(outerLabels, labels) : outerLabels),
    [outerLabels, labels],
  )
  const validation = labels?.validation
  const validationLabels = React.useMemo(
    () => (validation ? mergeLabels(outerValidation, validation) : outerValidation),
    [outerValidation, validation],
  )

  const content = (
    <ValidationLabelsContext.Provider value={validationLabels}>
      <LibraryLabelsContext.Provider value={libraryLabels}>
        {children}
      </LibraryLabelsContext.Provider>
    </ValidationLabelsContext.Provider>
  )
  return renderLink ? <LinkProvider renderLink={renderLink}>{content}</LinkProvider> : content
}

function RootUIProvider({
  children,
  theme: themeProp,
  themeStorageKey,
  toaster = true,
  titleTooltips = true,
  renderLink,
  labels,
}: UIProviderProps) {
  const theme =
    themeProp ?? (themeStorageKey === undefined ? defaultTheme : themeForKey(themeStorageKey))
  React.useEffect(() => {
    if (theme === false) return
    theme.installTheme()
    return () => theme.uninstallTheme()
  }, [theme])

  // Fora de produção: um token da lib redefinido pelo app (`:root { --primary }`)
  // vira aviso, ao montar e a cada troca de tema, em vez de passar calado.
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    let timer = setTimeout(() => warnOverriddenTokens(), 0)
    const observer = new MutationObserver(() => {
      clearTimeout(timer)
      timer = setTimeout(() => warnOverriddenTokens(), 0)
    })
    for (const element of [document.documentElement, document.body]) {
      observer.observe(element, { attributes: true, attributeFilter: ["class", "style"] })
    }
    return () => {
      clearTimeout(timer)
      observer.disconnect()
    }
  }, [])

  const validation = labels?.validation
  const validationLabels = React.useMemo(
    () => (validation ? { ...defaultValidationLabels, ...validation } : defaultValidationLabels),
    [validation],
  )
  const libraryLabels = React.useMemo(() => labels ?? {}, [labels])
  const toasterProps = typeof toaster === "object" ? toaster : undefined

  return (
    <InsideUIProvider.Provider value={true}>
      <ThemeStoreProvider theme={theme === false ? null : theme}>
        <LinkProvider renderLink={renderLink}>
          <ValidationLabelsContext.Provider value={validationLabels}>
            <LibraryLabelsContext.Provider value={libraryLabels}>
              {children}
              {toaster !== false ? <Toaster {...toasterProps} /> : null}
              {titleTooltips ? <TitleTooltips /> : null}
            </LibraryLabelsContext.Provider>
          </ValidationLabelsContext.Provider>
        </LinkProvider>
      </ThemeStoreProvider>
    </InsideUIProvider.Provider>
  )
}

UIProvider.displayName = "UIProvider"

export { UIProvider }
