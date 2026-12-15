---
"@amfernandesinc/ui": patch
---

**`MultiInput` numérico: um número inválido que ficou no campo barra o envio nativo.** Antes, com "10 20 3,5" digitado, o formulário saía com "10,20" e o "3,5" ficava para trás, com o aviso na tela. Um campo `required` só com "abc" passava com a lista vazia. Agora o envio para no campo, com "Número inválido" e o foco nele, como o `DateInput` faz com uma data inválida. A lista de texto não muda: qualquer texto vira item.
