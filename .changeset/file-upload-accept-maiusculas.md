---
"@amfernandesinc/ui": patch
---

**`FileUpload` compara o `accept` sem diferenciar maiúsculas.** O seletor do navegador já aceitava, mas o campo recusava depois o arquivo escolhido ("tipo de arquivo não aceito") quando o `accept` e o tipo informado pelo navegador vinham com grafias diferentes. O tipo vem da tabela do sistema, que pode escrever `application/vnd.ms-excel.sheet.macroEnabled.12` ou `…macroenabled.12`, e o app podia ter escrito do outro jeito. O mesmo valia para `"Image/*"`. Agora a comparação é a do `accept` nativo. Também: um `accept=""` aceita qualquer arquivo, como `accept={[]}` (antes recusava todos), e um item da lista com espaço (`[" image/png"]`) vale como o sem espaço.
