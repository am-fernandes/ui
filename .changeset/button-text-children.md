---
"@amfernandesinc/ui": minor
---

**`Button` recebe só texto nos `children` e o ícone em `icon`.** `children` passa a ser `ButtonText` (texto, número, ou uma lista deles, como em `Cliques: {n}`). O ícone vai em `icon` (um elemento, como `<Plus />`), com tamanho, espaço e `aria-hidden` da lib. `iconPosition="end"` o põe depois do rótulo, para "Continuar →" e gatilhos de menu.

**Quebra:** `<Button><Plus /> Novo</Button>` não compila mais: escreva `<Button icon={<Plus />}>Novo</Button>`. Em runtime, um elemento nos `children` é descartado com aviso no console fora de produção. Um botão só com ícone é um `IconButton`, que exige o `label`.
