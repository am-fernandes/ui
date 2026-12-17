---
"@amfernandesinc/ui": minor
---

**`PercentageInput` digita direto.** Antes o campo trabalhava em centésimos: apagar um dígito de "12,50" dava "1,25". Agora o que se digita é o que fica: apagar o último dígito de "12,50" dá "12". Quem lia `value` continua recebendo o número percentual; só muda a edição no campo.
