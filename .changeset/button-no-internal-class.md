---
"@amfernandesinc/ui": patch
---

`Button` público descarta `internalClassName` em runtime, como já descartava `className`/`style`. Era possível injetar classes pela composição interna mesmo sem a prop existir no tipo.
