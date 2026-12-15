---
"@amfernandesinc/ui": patch
---

**`Skeleton` de texto com várias linhas respeita `height` e `shape`.** Com `variant="text"` e `lines` maior que 1, cada linha saía com 16px e canto `rounded-inner`, mesmo com `height` ou `shape` na prop, ao contrário do que a documentação diz. Agora `height` e `shape` valem para cada linha (`shape="circle"` vira uma pílula), e `width` continua valendo para o parágrafo. Sem essas props, nada muda.
