---
"@amfernandesinc/ui": patch
---

`AppShell`: o nome do produto (`brandText`) segue a tipografia do sistema, no menu, na barra do celular e na gaveta do menu.

- Usa a fonte do texto (Geist) em vez da mono (Geist Mono), que é para códigos, IDs e valores alinhados.
- Sai do tamanho fixo de 32px, maior que o título da página (`heading`, 30px), para o `text-2xl` da variante `title` (24px, `tracking-tight`). Na barra do celular continua em 20px.
- Deixa de cortar as letras que descem da linha (g, j, p, q, y, ç): com `leading-none` e `truncate`, a linha tinha a altura da fonte e a perna dessas letras ficava 4px para fora da caixa, que corta o que passa.
