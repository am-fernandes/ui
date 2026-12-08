---
"@amfernandesinc/ui": patch
---

`form.checkValidity()` chamado pelo app não pinta mais os campos numéricos (`NumberInput`, `CurrencyInput`, `PercentageInput`), o `DateInput` nem o `FileUpload`, e não move o foco. A mensagem só aparece em um envio de verdade (ou via `submitForm` / `reportFormValidity`).
