---
"@amfernandesinc/ui": patch
---

**`TimePicker`: um horário fora do intervalo barra o envio nativo, com o aviso do campo.** Antes, com "25:30" na tela, Enter enviava `""` sem mensagem; clicar em Salvar apagava a hora, mostrava "Horário inválido" e enviava `""` do mesmo jeito. Com `required`, o envio parava, mas com "Preencha este campo.". Agora o envio para no campo com "Horário inválido. Use o formato HH:MM." e o foco na hora, como o `DateInput` faz com uma data inválida. Vale também fora do `<form>`, com `form="id"`: a hora e os minutos passam a ir com o formulário, e Enter neles envia, como nos outros campos. Um horário incompleto (só os minutos) continua saindo como `""`; esvaziar as duas partes tira o aviso.
