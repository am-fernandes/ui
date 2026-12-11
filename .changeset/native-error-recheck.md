---
"@amfernandesinc/ui": patch
---

**O erro da validação nativa sai quando o código preenche o campo.** Um `setValue` do react-hook-form ou uma busca de CEP que preenche a rua não dispara evento nem renderiza o campo, então o erro ficava vermelho até a pessoa entrar e sair dele, e seguia lá mesmo depois de um envio que passava. Agora todo campo com erro do navegador é conferido de novo a cada envio e a cada troca de foco na página.
