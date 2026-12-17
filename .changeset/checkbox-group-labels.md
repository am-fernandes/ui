---
"@amfernandesinc/ui": minor
---

**`CheckboxGroup` com `labels`.** O "obrigatório" que o leitor de tela ouve no nome de um grupo `required` era fixo; agora vem de `labels.required` (padrão em `defaultCheckboxGroupLabels`) ou de `<UIProvider labels={{ checkboxGroup: { required: "…" } }}>`. Um grupo nomeado só por `aria-label` também passa a anunciar que é obrigatório.
