---
"@amfernandesinc/ui": minor
---

**Os últimos textos fixos da lib entram nos `labels` do `UIProvider`.** Chaves novas: `dialog` (`close`, o X do `Dialog` e do `Sheet`), `alertDialog` (`confirm`, `cancel`) e `collapsible` (`toggle`), com `DialogLabels`, `AlertDialogLabels`, `CollapsibleLabels` e os `default*Labels` exportados. `ComboboxLabels` ganha `selectedCount` ("N selecionados" no gatilho da escolha múltipla) e `DateRangePickerLabels` ganha `placeholder`. As props de cada instância (`closeLabel`, `confirmLabel`, `cancelLabel`, `triggerLabel`, `selectedCountLabel`, `placeholder`) continuam valendo sobre o `UIProvider`.
