---
"@amfernandesinc/ui": minor
---

**`UIProvider` com os textos do app inteiro e a chave do tema.**

- `labels` ganha uma chave por componente (`dataTable`, `pagination`, `select`, `appShell`, `chart`…, 30 ao todo, além de `validation`). Um app em outro idioma, ou com palavras da casa, troca os textos uma vez, na raiz, em vez de repetir `labels` em cada uso. Cada componente junta o padrão pt-BR, depois o do `UIProvider`, e por último a própria prop `labels`, que continua vencendo. A `Timeline`, que renderiza no servidor, recebe os textos só pela prop. Um contrato confere que todo componente com `labels` lê os do provider.
- `themeStorageKey="chave-antiga"`: a forma simples de manter a escolha de tema que o app já guardava com outra chave. A lib cria e guarda o store (um por chave), sem `createTheme` no módulo. `theme` continua para quem precisa do store em outro lugar.
