---
"@amfernandesinc/ui": patch
---

**`form.requestSubmit()` chamado pelo app não deixa mais o foco num ponto invisível.** Num envio que o app começa sozinho (um item de menu, um atalho, código depois de um `await`), o navegador barrava o `Combobox`, o `TimePicker`, o `DateRangePicker` e o `FileUpload` no campo escondido que eles usam, punha o foco ali e apontava o balão para um ponto de 1px. Agora o campo assume: a mensagem aparece embaixo dele e o foco vai para o controle, como num envio pelo botão. `submitForm` continua sendo o caminho recomendado.
