---
"@amfernandesinc/ui": patch
---

**`RadioGroup` e `SegmentedControl` com `required` e sem `name` voltam a liberar o envio depois de uma escolha.** Sem `name`, cada rádio escondido do Radix era um grupo sozinho, e os não escolhidos continuavam "faltando": o formulário parava de novo e o erro não saía. O grupo agora usa um único campo obrigatório escondido enquanto nada está escolhido, com ou sem `name`.
