---
"@amfernandesinc/ui": patch
---

**Um `UIProvider` dentro de outro não monta nada.** O de fora já instalou o tema e montou toaster e tooltips; o de dentro (uma página, um decorator de história) só passa os filhos adiante e avisa no console fora de produção. Antes ele instalava um segundo tema e montava outro toaster.
