---
"@amfernandesinc/ui": patch
---

**Lint do app pega mais casos.** As regras de pacote (`clsx`, `tailwind-merge`, `class-variance-authority`, `sonner`, `dist/`, `src/`, `_internal`, o escopo antigo e as dependências que a lib embrulha) valem também com aspas simples, em `export … from`, em `require()` e em `import()`. `className = "…"` com espaços é pego; `<input type='hidden'>` e `type={"hidden"}` ficam livres, e `data-type="hidden"` não isenta mais um controle nativo. O aviso de dependência embrulhada só sai para os pacotes do Radix que a lib usa (não para `@radix-ui/react-icons`, por exemplo) e passa a valer para o pacote único `radix-ui`. No CSS, reescrever uma classe da lib (`.rounded-element`, `.bg-primary`, `.focus-outline`), um utilitário dela (`@utility focus-outline`) ou um seletor `[data-variant]`/`[data-tone]`/`[data-size]` também é erro. O comentário de exceção num elemento em várias linhas vai dentro da tag, logo antes do atributo recusado.
