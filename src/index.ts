/**
 * `@amfernandesinc/ui` public API.
 */

// Data
export { Card, type CardProps } from "./data/card"
export {
  DescriptionList,
  type DescriptionListColumns,
  type DescriptionListItem,
  type DescriptionListProps,
} from "./data/description-list"
export { KpiCard, type KpiCardProps, type KpiCardTrend } from "./data/kpi-card"
export { List, type ListItemData, type ListProps } from "./data/list"
export { Table, type TableColumn, type TableProps } from "./data/table"
export {
  BarChart,
  type BarChartProps,
  type ChartHeight,
  type ChartLabels,
  type ChartSeries,
  defaultChartLabels,
} from "./data/bar-chart"
export { LineChart, type LineChartProps } from "./data/line-chart"
export { Sparkline, type SparklineProps, type SparklineSize } from "./data/sparkline"
export {
  DataTable,
  defaultDataTableLabels,
  type ColumnDef,
  type DataTableColumnKey,
  type DataTableColumnMeta,
  type DataTableDownloadable,
  type DataTableLabels,
  type DataTableProps,
  type DataTableRowTone,
  type ExportScope,
  type PaginationState,
  type SortingState,
} from "./data/data-table"
export {
  actionsColumn,
  dateColumn,
  formattedColumn,
  type ActionsColumnOptions,
  type ColumnTone,
  type DateColumnOptions,
  type DateColumnShowTime,
  type FormattedColumnOptions,
  type TruncateOption,
} from "./data/columns"
export { EmptyState, type EmptyStateProps } from "./data/empty-state"
export { defaultImageLabels, Image, type ImageLabels, type ImageProps } from "./data/image"
export {
  Timeline,
  defaultTimelineLabels,
  type TimelineItemData,
  type TimelineLabels,
  type TimelineProps,
} from "./data/timeline"
export {
  ScrollArea,
  ScrollBar,
  type ScrollAreaOrientation,
  type ScrollAreaProps,
  type ScrollBarProps,
} from "./data/scroll-area"
export {
  Schedule,
  defaultScheduleLabels,
  getScheduleRange,
  type ScheduleColor,
  type ScheduleEvent,
  type ScheduleLabels,
  type ScheduleProps,
  type ScheduleView,
} from "./data/schedule"
export {
  Tree,
  defaultTreeLabels,
  type TreeLabels,
  type TreeNodeData,
  type TreeProps,
} from "./data/tree"
export {
  defaultVideoLabels,
  Video,
  type VideoCaptionTrack,
  type VideoLabels,
  type VideoProps,
} from "./data/video"

// Hooks
export {
  type UseCopyToClipboardOptions,
  useCopyToClipboard,
} from "./hooks/use-copy-to-clipboard"
export { useDebounce } from "./hooks/use-debounce"
export { useIsMobile } from "./hooks/use-is-mobile"
export {
  createTheme,
  defaultTheme,
  type Theme,
  type ThemeOptions,
  type ThemePreference,
} from "./hooks/use-theme"
export { useTablePagination } from "./hooks/use-table-pagination"

// Lib
export { isValidCEP, isValidCNPJ, isValidCPF, isValidPhone } from "./lib/brazil"
export {
  centsToDisplay,
  formatBRL,
  fromCents,
  parseBRNumber,
  parseMaskedValue,
  percentFromValue,
  percentOfTotal,
  toCents,
  toBRLMoney,
} from "./lib/currency"
export {
  DEFAULT_TIME_ZONE,
  addDays,
  addMonths,
  compareDates,
  diffInDays,
  endOfDay,
  endOfMonth,
  formatDate,
  isFuture,
  isPast,
  isSameDay,
  isValidDate,
  parseDate,
  startOfDay,
  startOfMonth,
  subDays,
  type DateFormat,
} from "./lib/date"
export { reportFormValidity, submitForm } from "./lib/form"
export { formatCount } from "./lib/format-count"
export { formatCEP, formatCNPJ, formatCPF, formatPhone } from "./lib/format"
export {
  LinkProvider,
  type LinkProviderProps,
  type RenderLink,
  type RenderLinkProps,
} from "./lib/render-link"
export { bytes, gb, kb, mb } from "./lib/size"
export { compareText, matchesSearch, normalizeText } from "./lib/text"
export { DEFAULT_THEME_STORAGE_KEY, themeInitScript } from "./lib/theme-init-script"
export {
  DEFAULT_ALLOWED_LINK_PROTOCOLS,
  DEFAULT_ALLOWED_RESOURCE_PROTOCOLS,
  isAllowedUrl,
} from "./lib/url"

// Navigation
export { Accordion, type AccordionItemData, type AccordionProps } from "./navigation/accordion"
export {
  AppShell,
  defaultAppShellLabels,
  useAppShell,
  type AppShellAccount,
  type AppShellHeight,
  type AppShellItem,
  type AppShellLabels,
  type AppShellProps,
  type AppShellRailGroups,
  type AppShellState,
} from "./navigation/app-shell"
export {
  Breadcrumb,
  defaultBreadcrumbLabels,
  type BreadcrumbItemData,
  type BreadcrumbLabels,
  type BreadcrumbProps,
} from "./navigation/breadcrumb"
export {
  CommandPalette,
  defaultCommandPaletteLabels,
  type CommandPaletteGroup,
  type CommandPaletteItem,
  type CommandPaletteLabels,
  type CommandPaletteProps,
} from "./navigation/command-palette"
export {
  Pagination,
  defaultPaginationLabels,
  getPaginationItems,
  type PaginationLabels,
  type PaginationProps,
} from "./navigation/pagination"
export {
  PageLayout,
  type PageLayoutAvatar,
  type PageLayoutBack,
  type PageLayoutProps,
  type PageLayoutWidth,
} from "./navigation/page-layout"
export {
  Stepper,
  defaultStepperLabels,
  type StepperLabels,
  type StepperProps,
  type StepperStep,
} from "./navigation/stepper"
export { Tabs, type TabsItemData, type TabsProps } from "./navigation/tabs"

// Domain
export {
  CEPInput,
  defaultCEPInputLabels,
  type CEPInputLabels,
  type CEPInputProps,
} from "./domain/cep-input"
export { CNPJInput, type CNPJInputProps } from "./domain/cnpj-input"
export { CPFInput, type CPFInputProps } from "./domain/cpf-input"
export {
  CurrencyInput,
  type CurrencyInputLabels,
  type CurrencyInputProps,
  defaultCurrencyInputLabels,
} from "./domain/currency-input"
export {
  FileUpload,
  defaultFileUploadLabels,
  type FileSizeUnits,
  type FileUploadItem,
  type FileUploadLabels,
  type FileUploadLightboxImage,
  type FileUploadProps,
  type FileUploadRejection,
  type FileUploadRejectionReason,
} from "./domain/file-upload"
export { InputOTP, REGEXP_ONLY_DIGITS, type InputOTPProps } from "./domain/input-otp"
export {
  MultiInput,
  defaultMultiInputLabels,
  type MultiInputLabels,
  type MultiInputProps,
} from "./domain/multi-input"
export {
  PercentageInput,
  type PercentageInputLabels,
  type PercentageInputProps,
  defaultPercentageInputLabels,
} from "./domain/percentage-input"
export { PhoneInput, type PhoneInputProps } from "./domain/phone-input"

// Forms
export {
  Calendar,
  defaultCalendarLabels,
  type CalendarLabels,
  type CalendarProps,
  type DisabledDayPreset,
  type DisabledDays,
} from "./forms/calendar"
export {
  Combobox,
  defaultComboboxLabels,
  useComboboxOptions,
  type ComboboxLabels,
  type ComboboxOption,
  type ComboboxProps,
} from "./forms/combobox"
export {
  defaultSelectLabels,
  Select,
  type SelectGroup,
  type SelectLabels,
  type SelectOption,
  type SelectProps,
} from "./forms/select"
export {
  DateInput,
  defaultDateInputLabels,
  type DateInputLabels,
  type DateInputProps,
} from "./forms/date-input"
export {
  DateRangePicker,
  defaultDateRangePickerLabels,
  type DateRangePickerLabels,
  type DateRangePickerProps,
  type DateRangeValue,
} from "./forms/date-range-picker"
export {
  FormLayout,
  type FormLayoutColumns,
  type FormLayoutProps,
  FormRow,
  type FormRowProps,
} from "./forms/form-layout"
export { FilterBar, type FilterBarProps } from "./forms/filter-bar"
export {
  TimePicker,
  defaultTimePickerLabels,
  type TimePickerLabels,
  type TimePickerProps,
} from "./forms/time-picker"

// Overlays
export { Alert, type AlertProps, type AlertVariant } from "./overlays/alert"
export {
  AlertDialog,
  defaultAlertDialogLabels,
  type AlertDialogLabels,
  type AlertDialogProps,
  type AlertDialogTone,
} from "./overlays/alert-dialog"
export {
  Collapsible,
  defaultCollapsibleLabels,
  type CollapsibleLabels,
  type CollapsibleProps,
} from "./overlays/collapsible"
export {
  Dialog,
  defaultDialogLabels,
  type DialogLabels,
  type DialogProps,
} from "./overlays/dialog"
export {
  DropdownMenu,
  type DropdownMenuActionItem,
  type DropdownMenuCheckboxItem,
  type DropdownMenuEntry,
  type DropdownMenuGroup,
  type DropdownMenuProps,
  type DropdownMenuRadioGroup,
  type DropdownMenuRadioOption,
  type DropdownMenuSeparator,
  type DropdownMenuSubmenu,
} from "./overlays/dropdown-menu"
export {
  Popover,
  type PopoverPadding,
  type PopoverProps,
  type PopoverWidth,
} from "./overlays/popover"
export { Progress, type ProgressProps, type ProgressSize } from "./overlays/progress"
export { Sheet, type SheetProps, type SheetSide } from "./overlays/sheet"
export {
  Toaster,
  defaultToasterLabels,
  toast,
  type ToastAction,
  type ToastFn,
  type ToastOptions,
  type ToastPromiseOptions,
  type ToastPromiseResult,
  type ToasterLabels,
  type ToasterProps,
} from "./overlays/sonner"
export { TitleTooltips } from "./overlays/title-tooltips"
export { Tooltip, type TooltipProps } from "./overlays/tooltip"
export {
  Tour,
  defaultTourLabels,
  type TourCloseReason,
  type TourLabels,
  type TourProps,
  type TourStep,
  type TourTarget,
} from "./overlays/tour"
export { UIProvider, type UIProviderLabels, type UIProviderProps } from "./overlays/ui-provider"
export {
  defaultValidationLabels,
  type ValidationLabels,
} from "./primitives/_internal/validation-labels"
export type { ActionSpec, PrimaryActionSpec } from "./primitives/_internal/actions"
export type { OverlayContentProps } from "./overlays/_internal/content-props"
export type { ModalFooter, ModalFooterHelpers } from "./overlays/_internal/modal-state"
export type { ControlSize } from "./primitives/_internal/control-size"
export type { LabelPosition } from "./primitives/_internal/field-shell"
export type {
  AspectRatio,
  Density,
  HeadingLevel,
  ScrollHeight,
  Space,
} from "./primitives/_internal/scale"

// Primitives
export { Avatar, type AvatarProps, type AvatarSize } from "./primitives/avatar"
export { Badge, type BadgeProps, type BadgeShape, type BadgeVariant } from "./primitives/badge"
export {
  Button,
  defaultButtonLabels,
  type ButtonLabels,
  type ButtonProps,
  type ButtonText,
  type ButtonVariant,
  type ButtonWidth,
} from "./primitives/button"
export {
  ButtonGroup,
  type ButtonGroupAlign,
  type ButtonGroupOrientation,
  type ButtonGroupProps,
  type ButtonGroupWidth,
} from "./primitives/button-group"
export { Checkbox, type CheckboxProps } from "./primitives/checkbox"
export {
  CheckboxGroup,
  defaultCheckboxGroupLabels,
  type CheckboxGroupLabels,
  type CheckboxGroupOption,
  type CheckboxGroupProps,
} from "./primitives/checkbox-group"
export {
  IconButton,
  type IconButtonProps,
  type IconButtonSize,
  type IconButtonVariant,
} from "./primitives/icon-button"
export { Input, type InputProps, type InputType } from "./primitives/input"
export {
  Inline,
  type InlineAlign,
  type InlineAlignY,
  type InlineProps,
} from "./primitives/inline"
export {
  defaultNumberInputLabels,
  NumberInput,
  type NumberInputLabels,
  type NumberInputProps,
} from "./primitives/number-input"
export {
  defaultSliderLabels,
  Slider,
  type SliderLabels,
  type SliderMark,
  type SliderProps,
  type SliderRangeProps,
  type SliderSingleProps,
} from "./primitives/slider"
export { Stack, type StackAlign, type StackProps } from "./primitives/stack"
export { Grid, type GridColumns, type GridProps } from "./primitives/grid"
export {
  RadioGroup,
  type RadioGroupOption,
  type RadioGroupProps,
} from "./primitives/radio-group"
export {
  SegmentedControl,
  type SegmentedControlOption,
  type SegmentedControlProps,
} from "./primitives/segmented-control"
export { Separator, type SeparatorProps } from "./primitives/separator"
export {
  Skeleton,
  SkeletonGroup,
  SkeletonText,
  defaultSkeletonLabels,
  type SkeletonGroupProps,
  type SkeletonLabels,
  type SkeletonProps,
  type SkeletonShape,
  type SkeletonSize,
  type SkeletonTextProps,
  type SkeletonVariant,
} from "./primitives/skeleton"
export { Switch, type SwitchProps } from "./primitives/switch"
export {
  Textarea,
  defaultTextareaLabels,
  type TextareaLabels,
  type TextareaProps,
} from "./primitives/textarea"
export {
  defaultTextLinkLabels,
  TextLink,
  type TextLinkLabels,
  type TextLinkProps,
} from "./primitives/text-link"
export { Toggle, type ToggleProps, type ToggleVariant } from "./primitives/toggle"
export {
  Token,
  defaultTokenLabels,
  type TokenColor,
  type TokenLabels,
  type TokenProps,
} from "./primitives/token"
export {
  Typography,
  type TypographyAlign,
  type TypographyAs,
  type TypographyProps,
  type TypographyTone,
  type TypographyVariant,
  type TypographyWeight,
} from "./primitives/typography"
