---
"@amfernandesinc/ui": minor
---

O `AppShell` desenha a conta e o tema no pé do menu, sempre no mesmo lugar: avatar, nome, tema e sair. O app só decide se a conta existe e se o círculo do avatar aparece.

- `account` traz `name`, `onSignOut` e, se houver, `src`. `avatar: false` tira o círculo (sem foto e sem iniciais). Sem `account`, a faixa fica só com o tema.
- O seletor usa `defaultTheme` (chave `amf-ui:theme`). Uma chave própria entra em `theme`, a mesma instância de `createTheme` e de `themeInitScript`. `themeInitScript()` sem argumento usa a chave padrão.
- `themeToggle={false}` esconde só o sol/lua. Não há prop para mover a linha. O `footer` continua livre, acima dela.
