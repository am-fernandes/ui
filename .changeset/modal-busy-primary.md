---
"@amfernandesinc/ui": minor
---

**`Dialog` e `Sheet` não fecham enquanto a `primaryAction` trabalha**, como o `AlertDialog`. Com a Promise do `onClick` correndo, ou `loading: true`, o X, o Esc, o clique fora e a `secondaryAction` esperam; antes, fechar no meio deixava o resultado sem lugar para aparecer. Os tipos `ModalFooter`, `ModalFooterHelpers` e `OverlayContentProps` agora são exportados, para um componente do app que repassa `footer` ou `contentProps`.
