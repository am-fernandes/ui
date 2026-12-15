---
"@amfernandesinc/ui": patch
---

**`FileUpload` compara o `accept` sem diferenciar maiúsculas.** O seletor do navegador já aceitava, mas o campo recusava depois o arquivo escolhido ("tipo de arquivo não aceito") quando o `accept` e o tipo do arquivo vinham escritos de jeitos diferentes: `application/vnd.ms-excel.sheet.macroEnabled.12`, como a Microsoft escreve, contra o `…macroenabled.12` que o navegador informa, ou `"Image/*"`. Agora a comparação é a do `accept` nativo. Também: um `accept=""` aceita qualquer arquivo, como `accept={[]}` (antes recusava todos), e um item da lista com espaço (`[" image/png"]`) vale como o sem espaço.
