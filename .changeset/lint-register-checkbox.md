---
"@amfernandesinc/ui": major
---

**Lint do app: `register` em `Checkbox` ou `Switch` vira erro.** **Quebra:** `<Checkbox {...register("aceito")} />` compilava, mas não ligava o campo: `Checkbox` e `Switch` são botões e não disparam o `onChange` de um input, então o react-hook-form enviava o valor inicial (`false`) mesmo com a caixa marcada. O plugin `lint/amf-ui.grit` agora acusa esse uso, também como `{...form.register("aceito")}`, e os tipos de `Checkbox` e `Switch` deixam de aceitar `onChange` e `onInput`. **Como migrar:** troque por `Controller`, com `checked={field.value}` e `onCheckedChange={field.onChange}`. A skill e a página Form Integration ensinavam o `register` nesses dois campos e foram corrigidas.
