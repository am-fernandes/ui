---
"@amfernandesinc/ui": minor
---

**Layout sem Tailwind no app: `PageLayout`, `FormLayout`, `Stack` e `Inline`.** Até aqui, cada tela montava o próprio cabeçalho, a grade do formulário e os espaços com classes, e cada uma saía de um jeito.

- **`PageLayout`**: a moldura de uma página dentro do `AppShell`. `title` vira o único `h1`, com `description` e `actions` à direita (embaixo dele no celular). Aceita `breadcrumb` **ou** `back` (link de volta, pelo `renderLink`), e o conteúdo vem embaixo, bloco a bloco, a 24px. `width="narrow"` (até 768px) para formulário e configurações. Não se chama `Page` porque toda rota do Next.js já exporta uma função `Page`.
- **`FormLayout`** e **`FormRow`**: a grade do formulário, dentro do seu `<form>`. `columns` (1, 2 ou 3; padrão 2) segue a largura do **próprio formulário**, não da tela: num `Dialog`, fica em uma coluna mesmo num monitor largo. `Textarea` e `FileUpload` ocupam a linha inteira sozinhos; `FormRow` faz o mesmo com qualquer outro campo. `actions` vão na última linha, à direita.
- **`Stack`** (blocos empilhados) e **`Inline`** (lado a lado, quebrando de linha): `gap` numa escala fechada, o novo tipo `Space` (`xs` 4 · `sm` 8 · `md` 16 · `lg` 24 · `xl` 32px). `Inline` tem `alignY="end"` para alinhar as caixas numa linha de filtros com rótulo. Os dois renderizam no servidor.

As receitas e o guia de formulários do skill já usam os quatro.
