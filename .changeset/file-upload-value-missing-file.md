---
"@amfernandesinc/ui": patch
---

**`validation.valueMissingFile` aparece no `FileUpload` obrigatório.** A chave estava documentada como a mensagem do campo de arquivo vazio, mas nenhum campo a mostrava: `<UIProvider labels={{ validation: { valueMissingFile } }}>` não mudava nada na tela. Agora ela é o padrão de `labels.requiredError`. A ordem fica: o `labels` do próprio campo, `fileUpload.requiredError` do `UIProvider`, `validation.valueMissingFile` do `UIProvider` e, por fim, "Selecione um arquivo.", o mesmo texto de antes.
