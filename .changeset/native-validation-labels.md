---
"@amfernandesinc/ui": minor
---

**A mensagem da validação nativa no campo é da lib, em pt-BR, e dá para trocar.** Antes o campo mostrava a frase do navegador, no idioma e no jeito dele ("Please fill out this field.", "Preencha este campo.", "Inclua um "@" no endereço de e-mail…"). Agora cada falha tem um texto da lib, igual em todo navegador e pensado para o que a pessoa faz. Campo vazio: "Preencha este campo.". Escolha (`Select`, `Combobox`, `RadioGroup`, `SegmentedControl`): "Escolha uma opção.". `Checkbox`/`Switch`: "Marque esta opção para continuar.". Há texto também para e-mail, endereço, formato (`pattern`, com o `title` do campo como dica), tamanho mínimo e máximo, faixa e passo.

Os textos ficam em `defaultValidationLabels` e se trocam uma vez na raiz: `<UIProvider labels={{ validation: { valueMissing: "Campo obrigatório." } }}>`. Uma mensagem posta pelo app com `setCustomValidity` continua aparecendo como está. Novos exports: `ValidationLabels`, `defaultValidationLabels` e `UIProviderLabels`.
