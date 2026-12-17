---
"@amfernandesinc/ui": minor
---

**Os blocos que faltavam para montar uma tela sem classe: `Grid`, `FilterBar`, `List`, `Table`, `DescriptionList`, `KpiCard` e `avatar` no `PageLayout`.** Até aqui, as próprias receitas do skill montavam esses blocos com Tailwind (`grid sm:grid-cols-2 xl:grid-cols-4`, `<dl>` com `text-muted-foreground`, `<ul>` com `divide-y`, `<table>` com `px-3 py-2.5`, `w-56` em cada filtro).

- **`Grid`**: blocos em colunas com espaço fixo. `columns` (`4` para KPIs, `3` para cards, `2` para gráficos) segue a largura da **própria grade**, como o `FormLayout`: 1 → 2 → o total, e quatro blocos nunca deixam um sozinho na última linha. Renderiza no servidor.
- **`FilterBar`**: a linha de filtros acima de uma lista. Os campos ficam lado a lado com a largura da lib (224px; o período mantém as duas caixas), alinhados embaixo; no celular, cada um ocupa a largura toda.
- **`List`**: registros um sob o outro, com linha entre eles (`title`, `description`, `meta` à direita). `href` faz da linha um link, pelo roteador do `UIProvider`, e `onSelect` faz dela um botão, com a seta, o hover e o foco do sistema. Dentro de um `Card padding="none"`, perde a própria caixa e se alinha com o título.
- **`Table`**: a tabela pequena, só para ler, com o visual da `DataTable`. Cada coluna tem `header`, `cell` e `numeric` (à direita, dígitos alinhados). Renderiza no servidor.
- **`DescriptionList`**: os dados de um registro, rótulo sobre valor, em colunas pela própria largura. `wide` põe um item numa linha só dele, e um valor vazio aparece como "—". Renderiza no servidor.
- **`KpiCard`**: um indicador de painel, com `label`, `value` já formatado, `trend` (a `Sparkline` com a tendência em palavras), `description` e `loading`.
- **`PageLayout avatar`**: o rosto do registro (cliente, corretor) à esquerda do título.
