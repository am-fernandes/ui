---
"@amfernandesinc/ui": patch
---

`Switch`, `RadioGroup`, `SegmentedControl` e `CheckboxGroup` controlados: quando o app recusa uma mudança (não atualiza o `value`/`checked`), o clique seguinte parte do valor que o app manteve. Antes, um `Switch` controlado parava de responder depois de uma recusa, e o `CheckboxGroup` mandava de volta a opção recusada no próximo clique.
