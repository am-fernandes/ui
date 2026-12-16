---
"@amfernandesinc/ui": patch
---

**Um `Button` que abre `Dialog`, `Popover` ou `DropdownMenu` conta como ação de texto.** No `ButtonGroup`, ele empilha no celular junto com as outras ações. Na `FilterBar`, fica com a sua própria largura e na altura das caixas, como "Limpar". Antes, o gatilho do overlay trocava a marca do botão e a lib deixava de reconhecê-lo: "Exportar" e "Mais ações" ficavam lado a lado no celular, e o "Mais filtros" da `FilterBar` ganhava a largura de um campo. A marca nova, `data-text-action`, é interna como o `data-slot`: o `amf-ui-css.grit` dá erro num seletor `[data-text-action]` no CSS do app.
