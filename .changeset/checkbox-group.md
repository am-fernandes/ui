---
"@amfernandesinc/ui": minor
---

**`CheckboxGroup`: várias escolhas de uma lista curta.** O par do `RadioGroup` para marcar mais de uma ("Interesses: Apartamento, Casa, Terreno"), com o mesmo `label`, `description`, `error` e `orientation`. O app montava à mão várias `Checkbox` sob um texto ou num `<fieldset>`: o grupo ficava sem nome para o leitor de tela, sem erro do grupo e sem "pelo menos uma". Agora:

- `options` (`value`, `label`, opcionais `description` e `disabled`) e `value`/`defaultValue`/`onValueChange` com `string[]`, na ordem das opções.
- `required` pede pelo menos uma: o grupo é anunciado como obrigatório, e o formulário nativo para com "Marque pelo menos uma opção." embaixo dele (nova chave `valueMissingCheckGroup` em `labels.validation`).
- `name` envia cada opção marcada (`tipo=casa&tipo=terreno`); um reset do formulário volta às opções iniciais.
- `selectAll="Todas as permissões"` põe uma caixa que marca ou limpa todas, com o estado misto enquanto só parte está marcada e as opções recuadas sob ela. Uma opção desabilitada fica como está.

Importe de `@amfernandesinc/ui` ou de `@amfernandesinc/ui/checkbox-group`.
