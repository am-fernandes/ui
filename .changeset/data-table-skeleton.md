---
"@amfernandesinc/ui": patch
---

**A `DataTable` carregando usa o `Skeleton` da lib.** As células, o botão de exportar e a contagem de linhas eram blocos desenhados à mão, sem o tratamento de cores forçadas do `Skeleton`. No alto contraste do Windows, o fundo sumia e a tabela carregando ficava em branco. Agora os blocos mantêm a forma em cinza, como os outros skeletons.
