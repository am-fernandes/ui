---
"@amfernandesinc/ui": patch
---

**Uma ação de envio aceita `form` sem `onClick` nem `href`.** `ActionSpec` recusa essas combinações: o formulário faz o trabalho em `onSubmit`, e um `href` válido renderiza um link que não envia o formulário. `href` com `onClick` continua válido. Fora de produção, o console avisa se JavaScript ou uma asserção de tipo enviar uma combinação inválida. Também avisa sobre uma ação inerte num `Card` ou `EmptyState`, como um "Cancelar" sem modal para fechar.
