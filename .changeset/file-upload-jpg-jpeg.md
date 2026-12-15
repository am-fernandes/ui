---
"@amfernandesinc/ui": patch
---

**`FileUpload` aceita os dois nomes de uma extensão.** Com `accept=".jpeg,.png"`, a dica dizia "JPG, PNG", mas foto.jpg era recusada ("tipo de arquivo não aceito"). O mesmo com `.tif` e .tiff e com `.htm` e .html. Agora cada uma aceita a outra, na verificação e no seletor do navegador, que recebe as duas no `accept` nativo. A dica continua mostrando o tipo uma vez.
