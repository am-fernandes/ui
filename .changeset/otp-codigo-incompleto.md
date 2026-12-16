---
"@amfernandesinc/ui": patch
---

**`InputOTP` com um código incompleto barra o envio nativo.** O campo só tinha `maxLength`, e o `pattern` aceita "123": um formulário sem `noValidate` enviava três dígitos num campo de seis, mesmo com `required`. Agora um código pela metade deixa o campo inválido para o navegador, como um `minLength`: o envio para e a mensagem aparece embaixo do campo ("Use pelo menos 6 caracteres (agora são 3)."), que se troca em `<UIProvider labels={{ validation: { tooShort } }}>`. Um campo vazio continua a cargo de `required`, e um campo somente leitura ou desabilitado não é validado. Um app que envia o formulário quando chega o último dígito, em `onValueChange` ou em `onComplete`, não é barrado. Uma mensagem que o app põe no campo com `setCustomValidity` ("Código expirado") continua valendo: a lib só mexe nela quando o próprio aviso de tamanho muda.
