---
"@amfernandesinc/ui": major
---

**A 1.0 sai sem as APIs que a 0.9 marcava como obsoletas.** **Quebra:** saem `values` do `RadioGroup` (e o tipo `RadioGroupItemData`, que vira `RadioGroupOption`), `onChange` do `DateInput` e do `TimePicker`, `ariaLabel` do `Breadcrumb`, o tipo `SidebarItem`, `size="default"` do `Toggle`, `pageIndicator` dos textos da `DataTable`, `dropzoneAriaLabel` dos textos do `FileUpload`, e a leitura em runtime de `confirmVariant` no `AlertDialog` e de `compact` no `EmptyState`. **Como migrar:** `values` → `options`; `RadioGroupItemData` → `RadioGroupOption`; `onChange` → `onValueChange` (com react-hook-form, `onValueChange={field.onChange}`); `ariaLabel` → `labels={{ navigation }}`; `SidebarItem` → `AppShellItem`; `<Toggle size="default">` → `size="md"` (ou sem `size`); `pageIndicator` → `labels={{ pagination: { pageOf } }}`; apague `dropzoneAriaLabel` (a área de soltar já é nomeada pelo `label`); `confirmVariant` → `tone`; `compact` → `density="compact"`.
