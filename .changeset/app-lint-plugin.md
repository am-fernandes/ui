---
"@amfernandesinc/ui": minor
---

**Plugin de lint para os apps (Biome 2).** O pacote traz `lint/amf-ui.grit`; ligue com `{ "plugins": ["./node_modules/@amfernandesinc/ui/lint/amf-ui.grit"] }` no `biome.json` do app. Ele pega o que os tipos não veem. São erros reestilizar a lib por seletor no wrapper (`[&_button]:…`, `*:…`, `[data-slot=…]`), importar de `dist/`, `src/` ou `_internal`, usar o escopo antigo e importar `sonner` direto. São avisos importar Radix, `react-day-picker`, `cmdk` ou `input-otp` direto, e usar `<button>`, `<input>`, `<select>` ou `<textarea>` nativos.
