---
"@amfernandesinc/ui": patch
---

**Um `Button` desabilitado dentro de um `Tooltip` também empilha no `ButtonGroup` do celular.** É o jeito de explicar por que uma ação não está disponível ("Só o gestor aprova"). Antes, o `Tooltip` punha o botão num `<span>` que o grupo não contava: "Devolver" e "Aprovar" ficavam lado a lado no celular, desalinhados. Agora o botão desce para a linha de baixo e ocupa a largura toda, como os outros. Na `FilterBar`, ele fica com a sua própria largura e na altura das caixas. Um `IconButton` desabilitado com `Tooltip` continua em linha.
