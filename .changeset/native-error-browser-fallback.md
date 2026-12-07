---
"@amfernandesinc/ui": patch
---

**A validação nativa no campo não tem mais texto fixo em pt-BR.** Quando o navegador não dava mensagem a um campo inválido, o erro mostrado era "Confira este campo.", o único texto da lib sem como trocar. Agora entra a frase do próprio navegador para um campo obrigatório vazio, no idioma dele, como todas as outras mensagens da validação. Se nem essa existir, o campo deixa o evento com o navegador em vez de ficar vermelho sem mensagem.
