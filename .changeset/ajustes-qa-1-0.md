---
"@amfernandesinc/ui": patch
---

**Ajustes da rodada de QA da 1.0.** O que muda para quem já usa a lib:

- **`Dialog` e `Sheet`:** um `ButtonGroup` sem `align` no `footer` vai para a direita, como as ações do modal. Um `align` escolhido (`"between"`, `"start"`) continua valendo.
- **`DataTable`:** com `showRowCount`, o rodapé mostra a contagem uma vez só ("15 registros"), sem repetir "1–5 de 15" na paginação. Sem esse resumo, a paginação fica à direita.
- **`Combobox` múltiplo:** as etiquetas escolhidas ficam abaixo do campo. O campo não sobe e desce ao limpar ou escolher.
- **`DateInput`:** "1/1/26", digitado ou colado, vira 01/01/2026. Um ano de dois dígitos é completado ao sair do campo, com Enter ou com Tab para o botão do calendário: até 20 anos à frente do ano atual fica neste século; acima disso, no anterior. Se esse ano fica fora de `min`, `max`, `"past"` ou `"future"` e o do outro século não, vale o outro: numa data de nascimento (`disabledDays="future"`), "15/03/40" é 1940.
- **`DateRangePicker`:** com mouse, numa tela de até 900px de altura, os dias passam de 40px para 28px e os dois meses cabem no popover sem esconder semanas. No toque, os dias mantêm 40px e o calendário rola.
- **`NumberInput` inteiro:** aceita a vírgula enquanto se digita ("2,7") e arredonda o valor (3), em vez de juntar os dígitos ("27").
- **`MultiInput` numérico:** um texto que não é número fica no campo com uma mensagem de erro, em vez de sumir. No modo somente leitura, as etiquetas ganham contorno; numa etiqueta longa, o botão de remover não encolhe.
- **`TimePicker`:** uma hora inválida ("25") mostra "Horário inválido. Use o formato HH:MM." em vez de ser apagada sem aviso. Clicar na caixa, fora dos dígitos, foca a parte mais próxima.
- **`InputOTP`:** um código colado com espaço, hífen ou texto junto ("123 456") preenche as casas.
- **`Popover`:** fechar com Esc devolve o foco a quem o abriu, também com `anchor`.
- **`FileUpload`:** a dica do `accept` usa nomes ("Imagens, PDF, XLSX") em vez de MIME ("image/*"), e cada tipo aparece uma vez. Uma imagem que o navegador não abre mostra o ícone de imagem, não a miniatura quebrada. O lightbox não corta mais os cantos da imagem.
- **`Video`:** com `src` vazio, o vídeo anterior sai da tela.
- **Links com `href=""`** em `DropdownMenu`, `Token`, `Breadcrumb`, `PageLayout` (`back`), `Pagination` (`getPageHref`) e `AppShell` não viram mais um link para a própria página: o item sai na versão sem link. Um `href` vazio não gera aviso no console, nem nesses nem no `TextLink`.
- **Visual:** o botão `outline` de um `Alert` com ação volta a ter texto visível; o título do `Alert` em duas linhas respira; rótulos longos no `AlertDialog` não vazam mais dos botões nem do card; os toasts usam a fonte da lib; `Collapsible` com `triggerSide="left"` mantém o título ao lado do ícone; o trilho do `SegmentedControl` não estica além das opções; "+N mais" da semana e do dia no `Schedule` não termina em reticências: numa coluna estreita, quebra em duas linhas ou, sem altura para isso, mostra só "+N"; o anel de foco do `Accordion` não encosta no conteúdo; o hover das linhas da `DataTable` fica só no corpo da tabela; `Skeleton` de texto respeita `width`; um `Separator` vertical tem altura mínima.
