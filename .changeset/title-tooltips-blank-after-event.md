---
"@amfernandesinc/ui": patch
---

**O `title` continua legível durante o `pointerover`.** O `TitleTooltips` esvaziava o `title` na captura do evento, antes dos handlers do app: um `onPointerOver` que lia o `title`, outra lib que o lia no hover e um `queryByTitle` num teste depois de um hover recebiam `""`. Agora ele esvazia logo depois do evento. O navegador espera cerca de meio segundo para mostrar o tooltip dele, então continua sem chance de aparecer.
