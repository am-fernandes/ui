---
"@amfernandesinc/ui": patch
---

**Todo campo aceita `form="id"`, e ele vale para o envio, o obrigatório e o reset.** Um campo fora do `<form>` (num rodapé de `Dialog`, numa barra de filtros) diz a que formulário pertence com `form`. `SegmentedControl`, `DateInput`, `InputOTP`, `MultiInput` e `FileUpload` passam a aceitar a prop. No `RadioGroup` e no `SegmentedControl`, `required` com `form` deixava o formulário ser enviado vazio, e o reset não voltava a escolha; no `Checkbox`, o reset deixava a caixa marcada. Um contrato confere que todo componente com `name` aceita `form`, e que cada campo fora do `<form>` é enviado e volta no reset.
