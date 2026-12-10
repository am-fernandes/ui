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
- Se o app tem o seu próprio `@theme`, use-o só para tokens **novos** do app (uma cor de marca de um produto específico, por exemplo), nunca para `--color-primary`, `--radius-*`, `--font-*`, `--z-*`, `--duration-*`.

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

Os componentes da lib já trazem `"use client"`, então dá para importá-los de Server Components. Eventos e estado ficam num componente seu marcado com `"use client"`.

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

- Ligue com a classe `dark` no `<html>` (ou num ancestral da parte que deve ficar escura). Os tokens trocam sozinhos e `color-scheme` acompanha, então barras de rolagem e campos nativos também escurecem.
- O que o navegador desenha sozinho também segue o sistema, sem nada no app: `checkbox`, `radio`, `range` e `progress` nativos na cor primária (`accent-color`, também numa parte escura); campo preenchido pelo autofill com a superfície e o texto do campo, sem o azul do Chrome; e nenhum realce cinza ao tocar no celular.
- Prefira `<UIProvider>` na raiz: ele chama `installTheme()`, monta toaster e title-tooltips, e compartilha o store com o `AppShell`. O shell desenha o seletor (sol no escuro, lua no claro) na linha do pé do menu, entre o nome e o sair — não monte outro na navbar nem no footer. A escolha fica em `defaultTheme` (`amf-ui:theme`); um app que já usa outra chave passa `themeStorageKey="chave-antiga"` no provider (a lib cria e guarda o store). Só quem precisa do store em outro lugar cria o tema, uma vez, no módulo (`export const tema = createTheme({ storageKey: "chave-antiga" })`, fora de qualquer componente: dentro do JSX, cada render cria outro store), e passa `theme={tema}`. `next-themes` (`attribute="class"`): `theme={false}` no provider; o shell então esconde o próprio seletor sozinho (`themeToggle` traz de volta, se o app quiser).
- Ajustes só do escuro: variante `dark:` do Tailwind (já configurada para a classe `dark`).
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

## Tokens de cor (classes)

Use sempre os pares superfície + texto. Todas existem como `bg-*`, `text-*`, `border-*`, `ring-*`, `fill-*`, `stroke-*`.

| Papel | Tokens |
|---|---|
| Página | `bg-background`, `text-foreground` |
| Superfície sobre a página (painel, barra de filtros, card) | `bg-card`, `text-card-foreground`, borda `border-border-strong` |
| Overlays | `bg-popover`, `text-popover-foreground` |
| Ação principal | `bg-primary`, `text-primary-foreground` (+ `primary-hover`, `primary-pressed`) |
| Ação secundária | `bg-secondary`, `text-secondary-foreground` |
| Fundo discreto | `bg-muted`; texto de apoio `text-muted-foreground`; mais leve `text-subtle-foreground` |
| Destaque leve | `bg-accent`, `text-accent-foreground` |
| Erro / perigo | `bg-destructive`, `text-destructive-foreground`; texto de erro sobre superfície: `text-destructive-text` |
| Status | `success`, `warning`, `info` (cada um com `-foreground`) |
| Linhas e campos | `border-border` (divisória), `border-border-strong` (contorno, campo e controle), `border-input` (botão outline, marcação do combobox múltiplo, ano atual do calendário), `text-placeholder`, `ring` (foco), `text-link` |
| Categorias (tags, agenda) | `category-{gray,red,orange,yellow,green,teal,blue,purple,pink}-{bg,text,solid}` |
| Menu lateral | `sidebar`, `sidebar-foreground`, `sidebar-primary`, `sidebar-accent`, `sidebar-border`, `sidebar-ring` |
| Gráficos | `chart-1`…`chart-6` (séries), `chart-seq-1`…`5` (sequencial), `chart-div-1`…`7` (divergente) |
| Fundo de modal | `bg-scrim`, `bg-scrim-light` |

Regras:

- Texto de apoio é `text-muted-foreground`, não `text-gray-500`.
- Uma área que fica sobre a página é `bg-card` com `border border-border-strong rounded-container`, sem sombra.
- Status sempre com texto ou ícone, nunca só a cor.

## Raio

| Nível | Classe | Onde |
|---|---|---|
| `inner` 4px | `rounded-inner` (= `rounded-xs`, `rounded-sm`) | peças dentro de um controle: caixa do checkbox, chip dentro de campo, aba |
| `element` 6px | `rounded-element` (= `rounded-md`, `rounded`) | o controle: botão, campo, item de menu, linha clicável |
| `container` 10px | `rounded-container` (= `rounded-lg` e acima) | card, dialog, sheet, popover, painel, imagem em destaque |

O raio de dentro sai do de fora: um bloco a 4px da borda de um `rounded-container` usa `rounded-element` (`p-0.75` mais a borda de 1px, ou `p-1` sem borda). `rounded-full` só para avatar, ponto de status, pílula.

## Altura de controle e densidade

| `size` | Altura | Classe para o que é seu |
|---|---|---|
| `sm` | 32px | `h-control-sm` / `min-h-control-sm` / `size-control-sm` |
| `md` (padrão) | 40px | `h-control-md` |
| `lg` | 44px | `h-control-lg` |

Campos, `Button`, `IconButton`, `Toggle`, `Select`, `SegmentedControl` do mesmo `size` têm a mesma altura e se alinham numa linha de filtros. Em toque, `lg` dá a área mínima confortável. A `DataTable` tem `density="default" | "compact"`.

## Utilitários da lib

| Utilitário | Para |
|---|---|
| `focus-visible:focus-outline` | o anel de foco do sistema em algo clicável seu |
| `focus-visible:focus-outline-inset` | o mesmo, para dentro (célula, linha, item de lista que cortaria o anel) |
| `state-layer` | hover e pressed de uma superfície clicável sua (camada da cor do texto, não aparece desabilitado) |
| `state-hover`, `state-pressed` | as mesmas camadas para estados que não são de ponteiro (`data-[highlighted]:state-hover`) |
| `field-states` (+ `field-error`) | aparência de campo num controle seu (borda, hover, foco) |

```tsx
import { ChevronRight } from "lucide-react"
import { cn } from "@amfernandesinc/ui"

export function LinhaClicavel({ titulo, onOpen }: { titulo: string; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className={cn(
        "flex w-full cursor-pointer items-center justify-between rounded-element px-3 py-2 text-left text-sm",
        "state-layer focus-visible:focus-outline",
      )}
    >
      {titulo}
      <ChevronRight aria-hidden="true" className="size-4 text-muted-foreground" />
    </button>
  )
}
```

## z-index e movimento

- Camadas: `z-(--z-overlay)` 40, `z-(--z-modal)` 50, `z-(--z-popover)` 60, `z-(--z-tooltip)` 70, `z-(--z-toast)` 80. Um cabeçalho fixo seu fica abaixo de 40.
- Durações: `--duration-fast` (175ms, menus e tooltips), `--duration-medium` (410ms, painéis), saída sempre `--duration-exit`; curva `--ease-standard`. Em CSS: `duration-(--duration-fast) ease-(--ease-standard)`.
- `prefers-reduced-motion` desliga as animações da lib; nas suas, use `motion-safe:` ou `motion-reduce:`.

## Tipografia

Fonte `font-sans` (Geist) e `font-mono` (Geist Mono, para códigos, IDs, valores alinhados). Corpo `text-sm`. Números em coluna: `tabular-nums`. Títulos e textos de página: `Typography` (`variant` `heading`, `title`, `subtitle`, `section`, `lead`, `body`, `caption`; `as` para a tag certa). `section` (18px, semibold) é o mesmo título do `Card`, do `Dialog` e do `Sheet`: use-o num painel do app para ele bater com os da lib.

```tsx
import { Typography } from "@amfernandesinc/ui"

export function Cabecalho() {
  return (
    <header className="space-y-1">
      <Typography variant="heading" as="h1">
        Propostas
      </Typography>
      <Typography variant="body" tone="muted">
        Acompanhe as propostas enviadas neste mês.
      </Typography>
    </header>
  )
}
```

## Ícones

`lucide-react`, tamanho padrão `size-4` (16px), `aria-hidden="true"` quando decorativos. Ícone nunca vai nos `children` de um `Button` (que é só texto): vai em `icon`, com `iconPosition="end"` para "Continuar →" e menus. Duas formas, conforme a prop:

| Pede o **elemento** (`<Trash2 />`) | Pede o **componente** (`Trash2`) |
|---|---|
| `Button icon`, `IconButton icon`, `Input leadingIcon`/`trailingIcon`, `Alert icon`, `EmptyState icon` | `Token icon`, `icon` dos itens de `AppShell`, `DropdownMenu`, `CommandPalette`, dos nós da `Tree` e das opções de `RadioGroup` e `SegmentedControl` |

Os de componente recebem `className` da lib (tamanho e cor certos para o lugar). Na dúvida, o tipo está em `reference/api/`.

## Personalizar sem quebrar

- Os componentes da lib **não** aceitam `className`, `style` nem `asChild`. Layout (largura, margem, posição no grid) fica no wrapper do app; aparência do controle fica nas props semânticas (`tone`, `width`, `size`, `truncate`, `padding`, `fill`, `height`…).
- Precisa de variação visual nova (uma cor de marca, outro tamanho)? É mudança na lib, não no app.
- Para um componente seu com a cara do sistema, use os tokens e utilitários (`cn`, `bg-card`, `rounded-element`, `h-control-md`). Factories CVA e `tableStyles` saíram da API pública.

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

### Lint do app (Biome 2)

Os tipos já recusam `className`, `style` e `asChild` nos componentes. O que eles não veem, o plugin `lint/amf-ui.grit` pega:

```json
{ "plugins": ["./node_modules/@amfernandesinc/ui/lint/amf-ui.grit"] }
```

- **Erro:** reestilizar a lib por seletor no wrapper (`[&_button]:…`, `*:…`, `[data-slot=…]`); importar de `@amfernandesinc/ui/dist`, `/src` ou `_internal`; o escopo antigo `@am-fernandes/ui`; `sonner` direto (use `toast` da lib).
- **Aviso:** `@radix-ui/react-*`, `react-day-picker`, `cmdk` e `input-otp` direto; `<button>`, `<input>` (fora `type="hidden"`), `<select>` e `<textarea>` nativos.

Precisa do Biome 2 (plugins GritQL). Com ESLint, as mesmas regras viram revisão: procure essas strings no app.
