# Setup, tema e tokens

## Instalação

O pacote é publicado no npm público: não há registro nem token para configurar. Se o `.npmrc` do projeto (ou do CI) aponta o escopo `@amfernandesinc` para outro registro, apague essas linhas.

```bash
bun add @amfernandesinc/ui      # ou npm install / pnpm add
bun add lucide-react            # ícones nas suas telas
bun add react-hook-form         # se tiver formulários
bun add @tanstack/react-table   # se tipar colunas da DataTable (ColumnDef também sai da lib)
```

Peer deps: `react@^19`, `react-dom@^19`, `tailwindcss@^4.1`. A lib é ESM, com um subpath por componente.

## CSS de entrada

```css
/* src/index.css (Vite) ou app/globals.css (Next.js) */
@import "@amfernandesinc/ui/fonts";
@import "@amfernandesinc/ui/styles";

/* Só na 0.5.x (a 0.6 já traz isto dentro do styles): */
@source "../node_modules/@amfernandesinc/ui/dist";

/* Daqui para baixo, só o que é do app (sem redefinir tokens). */
```

### Por que o `@source`

O Tailwind v4 gera só as classes que encontra nos arquivos que ele lê, e por padrão **não lê `node_modules`**. As classes que existem só dentro da lib compilada (posição do Dialog, `rounded-container`, animações de entrada, cores de status, larguras de menus) não são geradas sem um `@source` que aponte para a `dist/` da lib. Medido num app novo: sem ele, o CSS sai com 30 KB e nenhuma classe da lib; com ele, 128 KB.

Na **0.6**, o próprio `tokens.css` publicado declara `@source "./"` (relativo a ele, dentro da `dist/`), e o app não precisa de nada. Na **0.5.x**, a linha é do app, e o resto desta seção vale para ela.

Sintomas de `@source` faltando ou com caminho errado:

- `Dialog`, `Sheet`, `Popover`, `Select` abrem sem fundo, sem borda, presos no fim da página.
- Botões sem altura certa, cantos retos, foco sem anel.
- `Badge`/`Alert` de status sem cor.

O caminho é **relativo ao arquivo CSS**. Exemplos:

| CSS de entrada | `@source` |
|---|---|
| `src/index.css` | `"../node_modules/@amfernandesinc/ui/dist"` |
| `app/globals.css` (Next.js) | `"../node_modules/@amfernandesinc/ui/dist"` |
| `src/app/globals.css` | `"../../node_modules/@amfernandesinc/ui/dist"` |
| `apps/web/src/index.css` em monorepo com hoisting | `"../../../node_modules/@amfernandesinc/ui/dist"` |

Para conferir: abra um `Dialog` no app. Se ele aparece centralizado, com fundo `bg-popover`, borda e cantos de 10px, o setup está certo.

### Ordem e duplicação

- `@amfernandesinc/ui/styles` já faz `@import "tailwindcss"` e `@import "tw-animate-css"`. Não importe de novo.
- O app não declara tokens: nem redefine os da lib nem cria um no mesmo espaço de nomes (`@theme { --color-marca }`, `:root { --primary }`). O plugin de CSS recusa. Uma cor ou medida que falta é mudança na lib.

## Vite

```tsx
// fora da verificação: arquivo de entrada do Vite (depende do index.html do app)
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { UIProvider } from "@amfernandesinc/ui"
import "./index.css"
import { App } from "./App"

createRoot(document.getElementById("root") as HTMLElement).render(
  <StrictMode>
    <UIProvider>
      <App />
    </UIProvider>
  </StrictMode>,
)
```

Com roteador, o `<Link>` dele entra aqui, uma vez, para todos os links da lib: `<UIProvider renderLink={({ href, ...props }) => <Link to={href} {...props} />}>` (React Router; com Next, `renderLink={(props) => <Link {...props} />}`, num componente seu com `"use client"`, porque função não passa de Server Component para cliente; ver [`navigation.md`](navigation.md#roteadores-renderlink-no-uiprovider)). O provider precisa estar dentro do roteador.

## Next.js (App Router)

Os componentes da lib já trazem `"use client"`, então dá para renderizá-los de um Server Component, desde que as props sejam o que o servidor serializa: texto, números, objetos simples e elementos (`icon={<Plus />}`). Função e componente não atravessam a fronteira ("Functions cannot be passed directly to Client Components"): eventos, o `renderLink`, as `columns` da `DataTable`, `formatValue` e o ícone passado como componente (`icon: Plus`) em `AppShell` (`items`), `CommandPalette`, `DropdownMenu`, `RadioGroup`, `SegmentedControl`, `Token` e `Tree`. Essa parte, e o estado, ficam num componente seu marcado com `"use client"`, usado no layout:

```tsx
// fora da verificação: depende de next
// app/shell.tsx
"use client"

import { LayoutDashboard, Users } from "lucide-react"
import { usePathname } from "next/navigation"
import { AppShell, type AppShellItem } from "@amfernandesinc/ui"

const items: AppShellItem[] = [
  { id: "painel", label: "Painel", icon: LayoutDashboard, href: "/" },
  { id: "leads", label: "Leads", icon: Users, href: "/leads" },
]

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  return (
    <AppShell items={items} isActive={(item) => item.href === pathname}>
      {children}
    </AppShell>
  )
}
```

No `app/layout.tsx` (Server Component), `<Shell>{children}</Shell>` dentro do `UIProvider`.

Prop que é função também fica do lado do cliente: o `renderLink` e o ícone passado como componente (`icon: Tag`). `Token`, `DropdownMenu`, `AppShell`, `Tree`, `CommandPalette`, `RadioGroup` e `SegmentedControl` com ícone vão num componente seu com `"use client"`. `Badge` e `Timeline` são de servidor e recebem `icon` direto de um Server Component.

```tsx
// fora da verificação: depende de next e next-themes
// app/layout.tsx
import { ThemeProvider } from "next-themes"
import { UIProvider } from "@amfernandesinc/ui"
import "./globals.css"

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {/* next-themes owns <html>.dark: theme={false} skips installTheme */}
          <UIProvider theme={false}>{children}</UIProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
```

Os helpers de `@amfernandesinc/ui/lib/*` (datas, dinheiro, validadores) não têm `"use client"` e rodam no servidor.

## Tema escuro

- O tema vale para a página inteira: a classe `dark` no `<html>`, que o `UIProvider` põe e tira (com `theme={false}`, quem põe é o `next-themes`). Não há seção escura numa página clara: o lint recusa `className` no app. Os tokens trocam sozinhos e `color-scheme` acompanha, então barras de rolagem e campos nativos também escurecem.
- O que o navegador desenha sozinho também segue o sistema, sem nada no app: `checkbox`, `radio`, `range` e `progress` nativos na cor primária (`accent-color`); campo preenchido pelo autofill com a superfície e o texto do campo, sem o azul do Chrome; e nenhum realce cinza ao tocar no celular.
- Prefira `<UIProvider>` na raiz: ele chama `installTheme()`, monta toaster e title-tooltips, e compartilha o store com o `AppShell`. O shell desenha o seletor (sol no escuro, lua no claro) na linha do pé do menu, entre o nome e o sair — não monte outro na navbar nem no footer. A escolha fica em `defaultTheme` (`amf-ui:theme`); um app que já usa outra chave passa `themeStorageKey="chave-antiga"` no provider (a lib cria e guarda o store). Só quem precisa do store em outro lugar cria o tema, uma vez, no módulo (`export const tema = createTheme({ storageKey: "chave-antiga" })`, fora de qualquer componente: dentro do JSX, cada render cria outro store), e passa `theme={tema}`. `next-themes` (`attribute="class"`): `theme={false}` no provider; o shell então esconde o próprio seletor sozinho (`themeToggle` traz de volta, se o app quiser).
- Os gráficos têm cores próprias validadas para cada tema; não as troque.

Para o tema não piscar ao carregar, o `<head>` precisa do script devolvido por `themeInitScript(storageKey)`, antes de qualquer conteúdo. Sem argumento, a chave é `amf-ui:theme`, a mesma de `defaultTheme`. Se passar uma chave ao `createTheme`, use essa mesma no script.

- **Next.js (App Router):** no layout raiz (Server Component), renderize `<script dangerouslySetInnerHTML={{ __html: themeInitScript("meu-app-tema") }} />` dentro de `<head>` e marque `<html suppressHydrationWarning>`, porque o script muda a classe antes da hidratação. Importe de `@amfernandesinc/ui/lib/theme-init-script`: é código sem React, então roda no servidor.
- **SPA (Vite e similares):** o bundle carrega depois do HTML. Gere o texto uma vez com `node -e 'import("@amfernandesinc/ui/lib/theme-init-script").then(({ themeInitScript }) => console.log(themeInitScript("meu-app-tema")))'` e cole o resultado num `<script>` no `<head>` do `index.html`. Se a página tem CSP sem `'unsafe-inline'`, sirva esse texto como arquivo em `public/`.

Com o script no lugar, `installTheme()` só precisa rodar no boot.

No boot, chame `defaultTheme.installTheme()` antes de renderizar. O `AppShell` usa essa instância e não chama `installTheme` de novo. Numa chave própria, crie o tema uma vez e passe o mesmo objeto ao shell:

```tsx
import { AppShell, type AppShellItem, defaultTheme } from "@amfernandesinc/ui"
import { createTheme } from "@amfernandesinc/ui/hooks/use-theme"

const items: AppShellItem[] = [{ id: "inicio", label: "Início" }]

defaultTheme.installTheme()

export function Layout({ nome, sair }: { nome: string; sair: () => void }) {
  return (
    <AppShell items={items} account={{ name: nome, onSignOut: sair }}>
      página
    </AppShell>
  )
}

// Chave própria: o script do <head> usa a mesma string.
export const theme = createTheme({ storageKey: "meu-app-tema" })
theme.installTheme()

export function LayoutComChave({ nome, sair }: { nome: string; sair: () => void }) {
  return (
    <AppShell theme={theme} items={items} account={{ name: nome, onSignOut: sair }}>
      página
    </AppShell>
  )
}
```

Numa tela sem `AppShell` (o login), o botão continua sendo seu:

```tsx
import { Moon, Sun } from "lucide-react"
import { IconButton, defaultTheme } from "@amfernandesinc/ui"

export function TemaNoLogin() {
  const isDark = defaultTheme.useIsDark()
  return (
    <IconButton
      icon={isDark ? <Sun /> : <Moon />}
      label={isDark ? "Usar tema claro" : "Usar tema escuro"}
      onClick={() => defaultTheme.toggleTheme()}
    />
  )
}
```

## O visual é da lib

Cor, raio, altura, tipografia, espaço e movimento vêm dos componentes. O app não escreve classe de cor, raio, tamanho de texto, espaço ou largura, e a lib não exporta `cn` nem utilitário de classe. Cada coisa que uma tela pede tem o seu componente:

| Quero | Use |
|---|---|
| Título da página, descrição, ações, trilha ou voltar, avatar | `PageLayout` |
| Título de um painel | `Card title`; fora de um card, `Typography variant="section"` |
| Texto de apoio (cinza), legenda | `Typography tone="muted"`, `variant="caption"` |
| Números que se alinham de linha a linha | `Typography tabular`; `numeric` na coluna da `Table`; `DescriptionList` e `List` já alinham |
| Blocos um sob o outro / lado a lado / em colunas | `Stack` / `Inline` / `Grid` (`gap` de `xs` a `xl`) |
| Campos em colunas, rótulos à esquerda alinhados | `FormLayout` (e `FormRow`) |
| Linha de filtros acima de uma lista | `FilterBar` |
| Painel sobre a página | `Card` (`padding`, `primaryAction`) |
| Registros um sob o outro, linha clicável | `List` (`href` ou `onSelect`) |
| Os dados de um registro (rótulo e valor) | `DescriptionList` |
| Tabela só para ler / com busca, ordenação e export | `Table` / `DataTable` |
| Indicador de painel | `KpiCard` numa `Grid columns={4}` |
| Área que rola | `ScrollArea maxHeight` (`xs`, `sm`, `md`, `lg`) |
| Link no meio de um texto | `TextLink` |
| Status / categoria | `Badge` / `Token` |
| Carregando | `loading` no componente; `Skeleton variant` |

Os tamanhos estão em escalas fechadas, com o mesmo nome em toda a lib: `Space` (`xs` 4 · `sm` 8 · `md` 16 · `lg` 24 · `xl` 32px), `Density` (`default`, `compact`), `HeadingLevel` (1 a 6), `ScrollHeight` (`xs` 192 · `sm` 320 · `md` 576 · `lg` 768px), `ChartHeight` (`sm` 200 · `md` 280 · `lg` 360px).

## Altura de controle

| `size` | Altura |
|---|---|
| `sm` | 32px |
| `md` (padrão) | 40px |
| `lg` | 44px |

Campos, `Button`, `IconButton`, `Toggle`, `Select`, `SegmentedControl` do mesmo `size` têm a mesma altura e se alinham numa `FilterBar`. Em toque, `lg` dá a área mínima confortável. A `DataTable` e a `Table` têm `density="default" | "compact"`.

## Tipografia

Fonte Geist (e Geist Mono para códigos e IDs). Títulos e textos de página: `Typography` (`variant` `heading`, `title`, `subtitle`, `section`, `lead`, `body`, `caption`; `as` para a tag certa; `tone="muted"`; `tabular`; `truncate`). `section` (18px, semibold) é o mesmo título do `Card`, do `Dialog` e do `Sheet`.

```tsx
import { Stack, Typography } from "@amfernandesinc/ui"

export function Cabecalho() {
  return (
    <Stack gap="xs">
      <Typography variant="section" as="h2">
        Propostas do mês
      </Typography>
      <Typography tone="muted">Acompanhe as propostas enviadas neste mês.</Typography>
    </Stack>
  )
}
```

O cabeçalho de uma página inteira é o `PageLayout`, não um `Typography` com `h1`.

## Ícones

`lucide-react`. A lib dá o tamanho e a cor do ícone em cada lugar e o esconde do leitor de tela quando é decorativo. Ícone nunca vai nos `children` de um `Button` (que é só texto): vai em `icon`, com `iconPosition="end"` para "Continuar →" e menus. Duas formas, conforme a prop:

| Pede o **elemento** (`<Trash2 />`) | Pede o **componente** (`Trash2`) |
|---|---|
| `Button icon`, `IconButton icon`, `Input leadingIcon`/`trailingIcon`, `Alert icon`, `EmptyState icon` | `Token icon`, `icon` dos itens de `AppShell`, `DropdownMenu`, `CommandPalette`, dos nós da `Tree` e das opções de `RadioGroup` e `SegmentedControl` |

Na dúvida, o tipo está em `reference/api/`.

## Personalizar sem quebrar

- Os componentes da lib **não** aceitam `className`, `style` nem `asChild`. A aparência fica nas props semânticas (`tone`, `width`, `size`, `truncate`, `padding`, `fill`, `density`), e o layout nos componentes de layout (`PageLayout`, `Stack`, `Inline`, `Grid`, `FormLayout`, `FilterBar`), não num wrapper com classes.
- Precisa de uma variação visual nova (uma cor de marca, outro tamanho, um bloco que não existe)? É mudança na lib, não no app.

```tsx
import { Button, type ButtonText } from "@amfernandesinc/ui"

export function LinkComoBotao({ href, children }: { href: string; children: ButtonText }) {
  return (
    <Button href={href} variant="outline">
      {children}
    </Button>
  )
}
```

(Para o `Link` do roteador: `<UIProvider renderLink={({ href, …props }) => <Link to={href} {…props} />}>` na raiz, uma vez, para todos os links da lib.)

### Fora da lib: a exceção marcada

Uma área que a lib ainda não cobre (um mapa, um editor de texto rico, um tipo de gráfico que não existe) é um pedido para a lib. Enquanto ele não chega, o app desenha só essa área, e o lint aponta cada linha dela. Marque a linha com o motivo, para a exceção ficar visível e ser encontrada depois:

- `{/* biome-ignore lint/plugin: mapa de unidades, sem componente na lib */}` antes do elemento.
- Uma tela inteira que ainda não migrou (da 0.9, na migração): `// biome-ignore-all lint/plugin: tela da 0.9, migra depois` na primeira linha do arquivo, antes do `"use client"` (só comentários vêm antes dele; abaixo, o Biome recusa a supressão e acusa a tela). Ele só cala o lint: o `tsc` continua recusando `className`, `style` e `asChild` nos componentes da lib. Tire quando a tela migrar; nunca numa tela nova.
- Só os tokens da lib, nunca uma cor do Tailwind (`text-gray-500`) ou um valor solto (`#1a73e8`, `13px`). Pares de cor: `bg-background`/`text-foreground` (página), `bg-card`/`text-card-foreground` com `border-border-strong` (painel), `text-muted-foreground` (apoio), `bg-primary`/`text-primary-foreground`, `bg-destructive`/`text-destructive-foreground`, `success`/`warning`/`info` com `-foreground`, `border-border` (divisória). Raio: `rounded-inner` 4px (peça dentro de um controle), `rounded-element` 6px (controle), `rounded-container` 10px (painel). Altura de controle: `h-control-sm`/`md`/`lg`. Clicável: `state-layer` e `focus-visible:focus-outline`. Camadas: abaixo de `z-(--z-overlay)` (40). Movimento: `duration-(--duration-fast) ease-(--ease-standard)`, com `motion-safe:`.
- Nunca redefina um token (`--primary`, `--radius-*`, `@theme { --color-* }`): o plugin de CSS recusa, e, fora de produção, o `UIProvider` avisa no console com o nome de cada token que o app mudou em `:root`, `.dark` ou `body`.

### Lint do app (Biome 2.3+)

Os tipos já recusam `className`, `style` e `asChild` nos componentes. O que eles não veem, dois plugins pegam: `amf-ui.grit` no código e `amf-ui-css.grit` no CSS.

```json
{
  "plugins": [
    "./node_modules/@amfernandesinc/ui/lint/amf-ui.grit",
    "./node_modules/@amfernandesinc/ui/lint/amf-ui-css.grit"
  ],
  "css": { "parser": { "tailwindDirectives": true } }
}
```

- **Erro no código:** `className` em qualquer elemento (a mensagem diz qual componente usar); `style` em linha; reestilizar a lib por seletor no wrapper (`[&_button]:…`, `*:…`, `[data-slot=…]`); importar de `@amfernandesinc/ui/dist`, `/src` ou `_internal`; o escopo antigo `@am-fernandes/ui`; `sonner` direto (use `toast` da lib); `clsx`, `tailwind-merge` e `class-variance-authority`; `<table>` (→ `Table`/`DataTable`), `<dl>` (→ `DescriptionList`), `<h1>`–`<h6>` (→ `PageLayout`/`Card`/`Typography`), `<a>` (→ `TextLink`/`Button href`/`List`); `<button>`, `<input>` (fora `type="hidden"`), `<select>` e `<textarea>` nativos; `{...register()}` em `Checkbox` ou `Switch` (→ `Controller`).
- **Aviso no código:** `@radix-ui/react-*`, `react-day-picker`, `cmdk` e `input-otp` direto (a lib já os embrulha).
- **Erro no CSS:** redefinir um token da lib, ou criar um no mesmo espaço de nomes (`:root { --primary }`, `.dark { --background }`, `@theme { --color-marca, --radius-* }`); reestilizar um componente por `[data-slot]`.

Uma linha marcada com `biome-ignore lint/plugin: <motivo>`, ou um arquivo com `biome-ignore-all`, fica fora, com o motivo à vista (veja "Fora da lib", acima). O comentário vale para a linha seguinte: num elemento em várias linhas (o formatter quebra os longos), ponha-o dentro da tag, logo antes do atributo recusado:

```tsx
// fora da verificação: ilustra o comentário de exceção dentro da tag
<div
  ref={mapa}
  // biome-ignore lint/plugin: o mapa de terceiros pede a altura no próprio elemento
  style={{ height: 480 }}
/>
```

Um app que passa no lint é um app que só monta componentes da lib.

Precisa do Biome 2.3 ou mais novo: antes dele, o Biome não compila estes plugins GritQL nem aceita o `tailwindDirectives` do CSS. Com ESLint, as mesmas regras viram revisão: procure essas strings no app.
