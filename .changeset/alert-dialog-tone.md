---
"@amfernandesinc/ui": minor
---

**Quebra:** o `AlertDialog` troca `confirmVariant` por `tone: "default" | "destructive"`. Antes, a confirmação aceitava qualquer variante do `Button`, inclusive `ghost` e `link`, e o botão principal de um diálogo podia sair igual a um link. Agora a escolha é só o que a ação faz: `tone="destructive"` (excluir, cancelar um contrato) deixa o botão vermelho, e o padrão é o botão primário. Em runtime, um `confirmVariant` antigo ainda vale (`"destructive"` vira `tone="destructive"`, o resto vira o padrão), com aviso no console fora de produção. Novo tipo exportado: `AlertDialogTone`.
