---
"@amfernandesinc/ui": minor
---

**`TextLink`: o link dentro de texto.** Faltava um link para frases, células e descrições ("veja o contrato"). O app escrevia `<a className="text-link underline">`, que não passa pelo roteador nem avisa a nova aba, ou usava `Button variant="link"`, que tem altura de controle e quebra a linha.

- Herda o tamanho do texto em volta e é sempre sublinhado: a cor sozinha não basta (WCAG 1.4.1).
- Um caminho (`/propostas/12`) passa pelo `renderLink` do `UIProvider`.
- Um endereço `http(s)://` abre em nova aba, com o ícone ↗ e "(abre em nova aba)" para leitor de tela. Use `external={false}` para um endereço absoluto do próprio app.
- `mailto:` e `tel:` são links simples. Protocolos inseguros caem para texto sem link.
- O texto da nova aba vem de `labels` (`TextLinkLabels`), ou de `UIProvider labels.textLink` para o app inteiro.
