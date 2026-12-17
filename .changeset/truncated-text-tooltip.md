---
"@amfernandesinc/ui": patch
---

**`Typography truncate` e o nome da conta no `AppShell` mostram o texto inteiro quando cortam.** `Button truncate`, `Token`, `Stepper` e `FileUpload` já abriam o tooltip da lib com o texto inteiro quando as reticências cortavam. A `Typography` com `truncate` e o nome da pessoa no pé do menu só cortavam, e quem usa mouse não tinha como ler o resto. Agora os dois abrem o mesmo tooltip no hover, só quando o texto não cabe. O leitor de tela já lia o texto inteiro e continua lendo.
