---
"@amfernandesinc/ui": patch
---

**`Combobox` somente leitura não barra mais o envio.** Um `Combobox` com `required` e `readOnly`, vazio, mantinha o input obrigatório escondido: num formulário sem `noValidate`, o navegador barrava todo envio e mostrava "obrigatório" num campo que não abre. Agora, como um `<input readonly>` nativo, o campo somente leitura fica fora da validação (o `TimePicker` já fazia assim).
