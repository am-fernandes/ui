---
"@amfernandesinc/ui": minor
---

**Plugin de lint para os apps (Biome 2.3 ou mais novo).** O pacote traz `lint/amf-ui.grit`; ligue com `{ "plugins": ["./node_modules/@amfernandesinc/ui/lint/amf-ui.grit"] }` no `biome.json` do app. Ele pega o que os tipos não veem. São erros reestilizar a lib por seletor no wrapper (`[&_button]:…`, `*:…`, `[data-slot=…]`), importar de `dist/`, `src/` ou `_internal`, usar o escopo antigo, importar `sonner` direto e usar `<button>`, `<input>`, `<select>` ou `<textarea>` nativos. É aviso importar direto o que a lib embrulha (os pacotes do Radix que ela usa, `react-day-picker`, `cmdk`, `input-otp`). O que mais o lint recusa (classes, elementos nativos, CSS) está na entrada "Lint do app: o layout e o visual vêm da lib".
