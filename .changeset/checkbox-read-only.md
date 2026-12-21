---
"@amfernandesinc/ui": minor
---

**`Checkbox` e `CheckboxGroup` ganham `readOnly`.** Numa tela de consulta, a caixa mostra o estado, recebe foco pelo Tab, é anunciada como só leitura (`aria-readonly`) e vai no formulário, mas o clique, o Espaço e o clique no rótulo não mudam o valor, nem no "selecionar todos". O visual segue o dos campos de caixa só leitura: a caixa perde o preenchimento da cor primária e fica no fundo esmaecido, com a marca na cor do texto, e o rótulo deixa de convidar ao clique. Com `required`, o asterisco e o anúncio ficam e o formulário não exige a marcação, como num campo de texto só leitura. Antes, a única saída era `disabled`, que tira a caixa do Tab e do envio e apaga o rótulo.
