---
"@amfernandesinc/ui": patch
---

**`DateRangePicker` com `required` barra o envio nativo.** O campo só tinha inputs `type="hidden"`, que o navegador deixa fora da validação: um período vazio saía no formulário como `""`, sem mensagem, embora a validação nativa no erro do campo o listasse. Agora, sem data de início, o envio para, o campo mostra a mensagem de validação da lib ("Preencha este campo.") e o gatilho recebe o foco. Um período sem data de fim (fim aberto) conta como preenchido; somente leitura e desabilitado ficam fora da validação.
