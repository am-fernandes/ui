---
"@amfernandesinc/ui": minor
---

**Token redefinido não passa calado.** Fora de produção, o `UIProvider` confere, ao montar e a cada troca de tema, se o app redefiniu um token da lib em `:root`, `.dark` ou `body` (`--primary`, `--background`, `--duration-fast`…), e avisa no console uma vez, com o nome de cada um. O `tokens.css` declara os tokens também em `[data-amf-token-probe]`, um elemento que nenhuma regra do app alcança, e a conferência compara os dois. Em produção, nada roda.
