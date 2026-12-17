---
"@amfernandesinc/ui": patch
---

**`InputOTP` cola o código certo de um texto com outros números.** Com o texto da mensagem junto, cada dígito entrava e o campo cortava no tamanho: "2FA: 482913" virava 248291, "Em 15/12, use 482913" virava 151248, e `onComplete` disparava com o código errado. Agora, quando o texto tem um único bloco do tamanho do campo, só ele entra; "123 456" e "123-456" continuam valendo. Colar um código inteiro num campo já preenchido substitui o campo, em vez de trocar só a última casa ("123456" com "987654" colado virava "123459").
