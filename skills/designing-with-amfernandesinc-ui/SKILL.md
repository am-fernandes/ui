---
name: designing-with-amfernandesinc-ui
description: Use ao construir, modificar, estilizar, testar ou revisar qualquer UI React num projeto que depende de @amfernandesinc/ui (o design system da AM Fernandes, "AMF UI", "nossa lib de UI"). Cobre setup do Tailwind v4 (inclusive o @source que o app precisa, sem o qual os overlays saem sem estilo), o lint do app (Biome 2.3+), tema claro e escuro, telas montadas só com os mais de 80 componentes (layout por Stack/Grid/PageLayout, sem className), formulários com react-hook-form, dinheiro em BRL, percentuais, datas sem bug de fuso, inputs brasileiros (CPF/CNPJ/CEP/telefone), tabelas (DataTable), gráficos (BarChart/LineChart/Sparkline), overlays, navegação (AppShell), textos trocáveis (labels/i18n), acessibilidade e as regras visuais do sistema (flat, raio por papel, densidade). Dispara em qualquer import de @amfernandesinc/ui (ou do legado @am-fernandes/ui).
---

# Construindo interfaces com @amfernandesinc/ui

`@amfernandesinc/ui` é o design system da AM Fernandes: React 19 + Tailwind v4, mais de 80 componentes acessíveis (WCAG 2.1 AA), tema claro e escuro, textos em pt-BR trocáveis, inputs brasileiros e helpers de dinheiro, data e formatação. Os componentes usam Radix por baixo, mas **a API é da lib, não do Radix nem do shadcn/ui**.

> **A regra que evita 80% dos erros:** parece shadcn/ui, mas não é. Não existem `<CardHeader>`, `<DialogContent>`, `<SelectItem>`, `<DropdownMenuItem>`, `<TabsTrigger>`. Cada componente é **um** elemento, dirigido por props e por dados (`items`, `options`, `steps`, `series`). Na dúvida sobre o nome ou o formato de uma prop, abra `reference/api/` (gerada do código, sempre atual) em vez de chutar pela memória do shadcn.

Dois enquadramentos para toda decisão:

- **A tela é feita só de componentes.** O app não escreve classe nem estilo: `className`, `style` e elementos nativos (`<table>`, `<h2>`, `<a>`, `<button>`, `<input>`…) são erro no lint do app. A posição vem de `PageLayout`, `Stack`, `Inline`, `Grid`, `FormLayout`, `FilterBar` e `ButtonGroup`; o texto, de `Typography`; os blocos, de `Card`, `List`, `Table`, `DescriptionList` e `KpiCard`. O que a tela pede e a lib não tem é mudança na lib, não classe no app.
- **A aparência é do sistema.** Cor, raio, altura, sombra, z-index e movimento vivem dentro dos componentes, e cada um acompanha o tema claro e o escuro. O app escolhe pelo significado, com props (`variant`, `tone`, `size`, `width`, `gap`, `columns`), e não redefine token nem cria um no mesmo espaço de nomes.

## Quando usar esta skill

- O `package.json` tem `@amfernandesinc/ui` (ou o escopo legado `@am-fernandes/ui`).
- Há `import … from "@amfernandesinc/ui"` ou de um subpath (`@amfernandesinc/ui/button`).
- Pedem tela, formulário, tabela, gráfico, modal, menu, sidebar ou qualquer UI num repo que já usa o pacote.
- Falam em "AMF UI", "design system da AM Fernandes", "nossa lib de componentes".

Não aplique estas APIs a projetos com shadcn/ui puro, MUI, Chakra etc.: a aparência rima, a API não.

## Antes de escrever código

1. **Veja a versão instalada:** `node_modules/@amfernandesinc/ui/package.json`. Esta skill descreve a **1.0**. Num app ainda em 0.9, o que mudou (e como migrar) está em [`reference/anti-patterns.md`](reference/anti-patterns.md#migrar-de-09x-para-10); na dúvida, vale o `dist/index.d.ts` instalado. A 0.5.x não tem tema escuro, os três raios, `Select`, `NumberInput`, `Slider`, `IconButton`, `DropdownMenu`, gráficos, `AppShell` (era `Sidebar`) e outros: num app em 0.5.x, use só o que o `dist/index.d.ts` instalado exporta, e veja a migração em [`reference/anti-patterns.md`](reference/anti-patterns.md#versões-05x-e-06).
2. **Confira o setup** (próxima seção): os dois imports de CSS (mais a linha `@source` na 0.5.x), um `<UIProvider>` (ou `<Toaster />` + `<TitleTooltips />`) e os dois plugins de lint no `biome.json`. Se faltar algo, conserte primeiro: sem isso, componentes aparecem sem estilo, toasts somem em silêncio e nada avisa quando a tela foge do sistema.
3. **Escolha os componentes** pelo mapa abaixo e **leia as props exatas** em `reference/api/` antes de usar cada um.

## Setup (a parte que quebra em silêncio)

No CSS de entrada do app (`src/index.css`, `app/globals.css`):

```css
@import "@amfernandesinc/ui/fonts";   /* Geist e Geist Mono, self-hosted */
@import "@amfernandesinc/ui/styles";  /* tokens + Tailwind v4 + o @source da própria lib */
```

- **Não** escreva `@import "tailwindcss"` de novo: `./styles` já faz isso.
- **Na 0.5.x, acrescente** `@source "../node_modules/@amfernandesinc/ui/dist";` (caminho relativo a esse CSS). O Tailwind v4 não lê `node_modules`; sem a linha, as classes usadas só dentro da lib não existem e Dialog, Popover, Select e DataTable aparecem sem estilo. Na 0.6 o `styles` já declara isso (a linha a mais não atrapalha).
- **Monte `<UIProvider>` uma vez**, na raiz: instala o tema, monta `<Toaster />` e `<TitleTooltips />`, e compartilha o store de tema com o `AppShell`. Sem o toaster, `toast(...)` não mostra nada; sem `TitleTooltips`, o `title` nativo volta. Dá para desligar cada peça (`theme={false}`, `toaster={false}`, `titleTooltips={false}`) ou montá-las à mão.
- **Tema escuro:** vale para a página inteira (classe `dark` no `<html>`, que o `UIProvider` põe e tira); não há seção escura numa página clara. O `AppShell` desenha o seletor no pé do menu; não coloque outro na navbar nem no footer. O `UIProvider` usa `defaultTheme` (chave `amf-ui:theme`); para outra chave, `themeStorageKey="…"` no provider. Outro gerenciador (`next-themes` com `attribute="class"`): `theme={false}` no provider, e o shell esconde o seletor sozinho.
- **Sem escape hatch:** os componentes não aceitam `className`, `style` nem `asChild` (os tipos recusam), e o app também não escreve classe nos próprios elementos (o lint recusa). Posição e espaço vêm dos componentes de layout (`Stack`, `Inline`, `Grid`, `PageLayout`, `FormLayout`, `FilterBar`, `ButtonGroup`); a aparência de cada controle, das props semânticas (`tone`, `width`, `size`, `truncate`, `padding`, `fill`, `height`…).
- **Peer deps:** `react@^19`, `react-dom@^19`, `tailwindcss@^4.1`. React 18 não funciona (`ref` como prop). `react-hook-form` e `@tanstack/react-table` (tipos de coluna) são do app.

Detalhes, Next.js, Vite e verificação em [`reference/setup-and-theming.md`](reference/setup-and-theming.md).

```tsx
import { UIProvider } from "@amfernandesinc/ui"

export function Providers({ children }: { children: React.ReactNode }) {
  return <UIProvider>{children}</UIProvider>
}
```

## Lint do app (Biome 2.3+)

A lib publica dois plugins GritQL. No `biome.json` do app:

```json
{
  "plugins": [
    "./node_modules/@amfernandesinc/ui/lint/amf-ui.grit",
    "./node_modules/@amfernandesinc/ui/lint/amf-ui-css.grit"
  ],
  "css": { "parser": { "tailwindDirectives": true } }
}
```

- **Erro no código:** `className` e `style` em qualquer elemento; `<table>`, `<dl>`, `<h1>`–`<h6>`, `<a>`, `<button>`, `<input>` (fora `type="hidden"`), `<select>` e `<textarea>` escritos à mão; `clsx`, `tailwind-merge` e `class-variance-authority`; `sonner` direto; importar de `@amfernandesinc/ui/dist`, `/src` ou `_internal`; `{...register()}` em `Checkbox` ou `Switch`. Cada mensagem diz qual componente usar.
- **Erro no CSS:** redefinir um token da lib ou criar um no mesmo espaço de nomes (`:root { --primary }`, `@theme { --color-marca }`), e reestilizar a lib por seletor (`[data-slot]`, as classes e utilitários da lib).
- **Aviso:** importar direto o que a lib embrulha (`@radix-ui/react-*`, `react-day-picker`, `cmdk`, `input-otp`).
- **Fora da regra, com motivo:** uma área que a lib não cobre leva `// biome-ignore lint/plugin: <motivo>` na linha do atributo ou do elemento recusado (dentro da tag, logo antes do atributo, quando o elemento ocupa várias linhas); uma tela que ainda não migrou leva `// biome-ignore-all lint/plugin: <motivo>` na primeira linha do arquivo, antes do `"use client"` (abaixo dele, o Biome recusa a supressão). Nunca para "ficar mais bonito".

Código que você escreve tem de passar no `biome lint` sem nenhum diagnóstico do plugin. Detalhes em [`reference/setup-and-theming.md`](reference/setup-and-theming.md#lint-do-app-biome-23).

## Regras visuais do sistema

São decisões de produto, garantidas pelos componentes e pelo CI da lib. O app não as reescreve: escolhe o componente e a prop certa.

| Regra | Na prática |
|---|---|
| **Flat, sem sombra** | A hierarquia vem de borda, superfície (`Card`), espaço (`gap`) e tipografia (`Typography variant`). Nenhum componente tem sombra, e o app não acrescenta. |
| **Raio por papel, 3 níveis** | 4px nas peças dentro de controles, 6px no controle (botão, campo, item de menu), 10px no contêiner (card, dialog, painel). Já está em cada componente. |
| **Claro e escuro** | Os componentes acompanham o tema sozinhos. Confira a tela nos dois. |
| **Densidade enterprise** | Corpo em 14px. Controles com `size` `sm` 32px, `md` 40px (padrão), `lg` 44px; campos e botões do mesmo `size` alinham numa linha (`FilterBar` usa `sm`). |
| **Foco único** | Um anel de foco para tudo, desenhado pelos componentes. Algo clicável é sempre um componente (`Button`, `IconButton`, `TextLink`, `List` com `onSelect`/`href`, `onRowClick` da `DataTable`), nunca um `div onClick`. |
| **Estados por camada** | Hover e pressed já vêm nos componentes clicáveis. |
| **Cursor** | Tudo que é clicável tem `cursor-pointer`; os componentes já têm. |
| **z-index e movimento** | Só os overlays da lib sobem de camada, com as durações do sistema; movimento reduzido é respeitado. |
| **Texto em pt-BR** | Todo texto da UI em português ("Salvar", "Cancelar"). Os componentes já trazem pt-BR e aceitam `labels` para trocar. |
| **Cor com significado** | `primary` é a ação principal; `destructive` (erro, excluir), `success`, `warning`, `info` só pelo significado (`variant`/`tone`) e sempre com texto ou ícone, nunca cor sozinha. Categorias (tags, agenda) usam `Token color`. |

## Reflexo shadcn → jeito AMF

| Você escreveria (errado aqui) | Jeito AMF |
|---|---|
| `<Card><CardHeader><CardTitle>` | `<Card title="…" description="…" headerAction={…} primaryAction={{ label, onClick }}>corpo</Card>` |
| `<Dialog><DialogTrigger/><DialogContent>…` | `<Dialog trigger={<Button>Abrir</Button>} title="…" primaryAction={{ label: "Salvar", onClick }} secondaryAction={{ label: "Cancelar" }}>corpo</Dialog>` |
| `<Sheet><SheetContent side="right">` | `<Sheet side="right" trigger={…} title="…">corpo</Sheet>` |
| `<AlertDialog>` com `AlertDialogAction` | `<AlertDialog title="…" tone="destructive" onConfirm={excluir} trigger={…} />` |
| `<Select><SelectTrigger/><SelectContent><SelectItem/>` | `<Select label="…" options={[{ value, label }]} />` (até ~15 opções) ou `<Combobox>` (busca, muitas, múltipla) |
| `<DropdownMenu><DropdownMenuTrigger/><DropdownMenuItem/>` | `<DropdownMenu trigger={…} items={[{ label, onSelect }, { type: "separator" }]} />` |
| `<Tabs><TabsList><TabsTrigger/>…<TabsContent/>` | `<Tabs aria-label="…" items={[{ value, label, content }]} />` |
| `<Accordion><AccordionItem><AccordionTrigger/>` | `<Accordion type="single" items={[{ value, title, content }]} />` |
| `<RadioGroup><RadioGroupItem/>` | `<RadioGroup label="…" options={[{ value, label }]} />` |
| `<ToggleGroup>` | `<SegmentedControl label="…" options={[…]} />` |
| `<Tooltip><TooltipTrigger/><TooltipContent/>` + provider | `<Tooltip content="…"><Button>…</Button></Tooltip>` |
| `<Popover><PopoverTrigger/><PopoverContent/>` | `<Popover trigger={…} aria-label="…">conteúdo</Popover>` |
| `<Avatar><AvatarImage/><AvatarFallback/>` | `<Avatar src="…" alt="Ana Souza" fallback="AS" />` |
| `<Alert><AlertTitle/><AlertDescription/>` | `<Alert variant="warning" title="…" description="…" />` |
| `<Breadcrumb><BreadcrumbList><BreadcrumbItem/>` | `<Breadcrumb items={[{ label, href }]} />` (roteador: `renderLink` no `UIProvider`) |
| `<Command><CommandInput/><CommandItem/>` | `<CommandPalette open onOpenChange title="…" groups={[…]} />` |
| `<Button size="icon"><Trash/></Button>` | `<IconButton icon={<Trash2 />} label="Excluir" />` (nome acessível e tooltip inclusos) |
| `<Button><Plus /> Novo</Button>` | `<Button icon={<Plus />}>Novo</Button>` (`children` do `Button` é só texto) |
| `Button size="sm"` | Existe: `size="sm" \| "md" \| "lg"`. `variant`: `default`, `destructive`, `secondary`, `outline`, `ghost`, `link`. |
| Badge com X para remover | `<Token label="…" onRemove={…} />` |
| `const { toast } = useToast()` | `import { toast } from "@amfernandesinc/ui"` + `<UIProvider>` (ou `<Toaster />`) |
| `<ChartContainer>` / recharts | `<BarChart>`, `<LineChart>`, `<Sparkline>` da lib |
| `<Form><FormField><FormItem>` | react-hook-form direto; o campo da lib tem `label`/`description`/`error` |
| `<Sidebar><SidebarMenu>` | `<AppShell items={[…]} account={{ name, onSignOut }}>página</AppShell>`. O tema e a conta ficam no pé do menu; não os posicione na navbar nem no `footer`. |
| `<table>` montado à mão | `<Table columns={…} rows={…} getRowId={…} />` (só leitura, poucas linhas) ou `<DataTable columns={…} data={…} />` (busca, ordenação, paginação) |
| `<div className="flex flex-col gap-4">`, `space-y-*` | `<Stack gap="md">` (e `Inline` lado a lado, `Grid columns={3}` em colunas) |
| `<h1>`, `<h2 className="text-lg font-semibold">` | `PageLayout title` (o `h1` da página), `Card title`, `Typography variant="section" as="h2"` |
| `<a href className="underline">` | `<TextLink href="…">` (ou `Button href`, `List` com `href`) |
| `<label>` + `<input>` + `<p>` de erro | `<Input label="…" description="…" error={msg} required />` |
| `forwardRef` | `ref` como prop comum (React 19) |
| `clsx` / `twMerge` / `cn` | O componente que faz aquilo; a lib não exporta utilitário de classe |
| `toLocaleString("pt-BR", { style: "currency" })` | `formatBRL(valor)` |

## Mapa de componentes ("preciso de…")

| Preciso de | Use |
|---|---|
| Texto, e-mail, senha, busca | `Input` (`leadingIcon`/`trailingIcon`, `size`) |
| Texto longo | `Textarea` (`maxLength` mostra contador; `autoResize`) |
| Número inteiro ou decimal, quantidade, área | `NumberInput` (`value: number \| null`, `decimals`, `min`/`max`, `steppers`, `suffix`) |
| Dinheiro (BRL) | `CurrencyInput` (`value` em **reais**, float) |
| Percentual | `PercentageInput` (`value` 0–`max`, ex.: `12.5` = 12,5 %) |
| CPF, CNPJ, CEP, telefone | `CPFInput`, `CNPJInput`, `CEPInput` (`onComplete` para buscar endereço), `PhoneInput`: `value` só dígitos + `isValid*` |
| Escolher 1 de poucas (≤ ~15) | `Select` |
| Escolher com busca, muitas, várias ou criar nova | `Combobox` (`multiple`, `creatable`, `onSearchChange` para busca no servidor) |
| 2 a 5 opções sempre visíveis | `RadioGroup` (campo) ou `SegmentedControl` (alternância compacta, filtros, modo de visão) |
| Várias de poucas (até ~6) sempre visíveis | `CheckboxGroup` (`value: string[]`, `selectAll`, `required` = pelo menos uma) |
| Liga/desliga de formulário | `Switch` (campo com `label`) |
| Botão de alternância (toolbar) | `Toggle` (`pressed`) |
| Um sim ou não / aceite | `Checkbox` |
| Faixa ou valor num intervalo | `Slider` (`range` para mínimo/máximo, `marks`) |
| Lista de valores digitados (tags, números) | `MultiInput` (`type="number"` para inteiros) |
| Data | `DateInput` (digitável, `"yyyy-MM-dd"`) |
| Período | `DateRangePicker` (`{ from, to }` ISO) |
| Hora | `TimePicker` (`"HH:mm"`) |
| Calendário inline | `Calendar` (`mode`, `selected`, `onSelect`, `disabledDays`, `captionLayout`; lista fechada) |
| Código de verificação | `InputOTP` (`length`) |
| Arquivos (com câmera, preview, anexos do servidor) | `FileUpload` (`File[]`; `maxSize={mb(10)}`) |
| Ação | `Button` (texto nos `children`; `icon`/`iconPosition`, `variant`, `size`, `loading`, `width`, `truncate`, `href`) |
| Página dentro do `AppShell` | `PageLayout` (`title` vira o `h1`; `description`, `actions`, `breadcrumb` ou `back`, `avatar` do registro, `width="narrow"` para formulário) — no lugar de `header` com `flex justify-between` e `space-y-6` |
| Grade de formulário | `FormLayout` dentro do `<form>` (`columns` 1/2/3 pela largura do formulário; `actions`, e `stickyActions` num formulário longo; `Textarea`/`FileUpload` ocupam a linha; `FormRow` para outro campo largo) — no lugar de `grid sm:grid-cols-2` e `sm:col-span-2` |
| Blocos empilhados / lado a lado | `Stack` / `Inline` (`gap`: `xs` 4 · `sm` 8 · `md` 16 · `lg` 24 · `xl` 32px) — no lugar de `space-y-*`, `flex flex-col gap-*`, `flex flex-wrap gap-*` |
| Blocos em colunas (KPIs, cards, gráficos) | `Grid` (`columns` 4/3/2, pela largura da própria grade) — no lugar de `grid sm:grid-cols-2 xl:grid-cols-4` |
| Linha de filtros acima de uma lista | `FilterBar` (campos `size="sm"` lado a lado, 224px cada; no celular, um por linha) — no lugar de `flex flex-wrap items-end gap-3` e `w-56` |
| Grupo de ações | `ButtonGroup` (`align`: `start`/`center`/`end`/`between`; `orientation`; `width`: `full`/`fit`) — no lugar de `ml-auto` / `justify-self-start` / `flex gap-2`. No celular, duas ou mais ações de texto viram coluna sozinhas (`orientation="auto"`, o padrão), e um `IconButton` no meio delas (o "⋯" de um menu) fica quadrado; não escreva `flex-col sm:flex-row` nem `orientation="horizontal"` para salvar o ícone. As ações da página no fim de um formulário longo: `sticky` (ficam no rodapé da tela enquanto o conteúdo rola, a partir de 640px; o grupo é o último filho do conteúdo que fecha), no lugar de `sticky bottom-0` ou `fixed` |
| Ação só com ícone | `IconButton` (`icon`, `label` obrigatórios) |
| Link dentro de texto | `TextLink` (`href`; caminho passa pelo roteador, `http(s)://` abre em nova aba com ↗; `external`) — não `<a className="text-link underline">` |
| Status curto | `Badge` (`variant`, `dot`, `shape`) |
| Etiqueta/categoria, removível ou link | `Token` (`color`, `onRemove`, `href`) |
| Pessoa | `Avatar` (`size`) |
| Títulos e texto | `Typography` (`variant`: `heading`, `title`, `subtitle`, `section` (o título de `Card`/`Dialog`), `lead`, `body`, `caption`; `tone`, `align`, `truncate`; `as`) |
| Mensagem fixa na página | `Alert` |
| Aviso passageiro | `toast.success/error/info/warning/promise` |
| Confirmar algo destrutivo | `AlertDialog` |
| Formulário ou detalhe em modal | `Dialog` (`size` `sm`→`xl`; `primaryAction`/`secondaryAction`, com `form="id"` para enviar o formulário do corpo) |
| Painel lateral (filtros, detalhe) | `Sheet` (`side`, `size`) |
| Conteúdo interativo ancorado | `Popover` |
| Menu de ações | `DropdownMenu` (itens, checkbox, radio, submenu, links) |
| Dica curta ao passar o mouse | `Tooltip` (nunca informação essencial); `title` nativo vira tooltip da lib via `UIProvider`/`TitleTooltips` |
| Tour guiado | `Tour` (`steps` com `target`) |
| Seção que abre/fecha | `Collapsible` (uma) / `Accordion` (lista) |
| Progresso | `Progress` (`value` 0–100; `null` = indeterminado; `label`; `size`) |
| Carregando | `loading` no próprio componente: `DataTable`, `Card`, `Typography`, `Avatar`, `Badge`, gráficos, `Schedule`, `AppShell` (conta: `accountLoading`). Fora deles, `Skeleton variant` (`title`, `text` + `lines`, `avatar`, `control`, `button`, `block`) dentro de um `SkeletonGroup`; `SkeletonText` para texto fixo |
| Bloco com título e ações | `Card` (`padding`, `headingLevel`, `primaryAction`) |
| Indicador de painel | `KpiCard` (`label`, `value` formatado, `trend`, `description`, `loading`) numa `Grid columns={4}` |
| Os dados de um registro (rótulo e valor) | `DescriptionList` (`items` com `label`, `value`, `wide`; vazio vira "—") — no lugar de `<dl>` com classes |
| Registros um sob o outro, linha clicável | `List` (`title`, `description`, `meta`; `href` ou `onSelect`) — no lugar de `<ul className="divide-y">` e de um `<button>` seu |
| Tabela pequena, só para ler | `Table` (`columns` com `header`, `cell`, `numeric`) — no lugar de `<table>` com classes |
| Nada para mostrar | `EmptyState` (`title`, `description`, `actions`) |
| Tabela com busca, ordenação, paginação, seleção, export | `DataTable` (+ `dateColumn`, `formattedColumn`, `actionsColumn`; `maxHeight` `xs`/`sm`/`md`/`lg`) |
| Árvore (pastas, estrutura) | `Tree` (`onLoadChildren` para carregar sob demanda) |
| Agenda/calendário de eventos | `Schedule` (mês, semana, dia, lista) |
| Gráfico de barras / linhas / tendência | `BarChart` / `LineChart` / `Sparkline` |
| Imagem, vídeo | `Image` (`alt` obrigatório, `fallback`), `Video` |
| Área com rolagem | `ScrollArea` (`maxHeight` `xs`/`sm`/`md`/`lg` ou `fill`; dê `aria-label` se o conteúdo for importante) |
| Separador | `Separator`, só entre coisas sem borda própria: linhas dentro de um `Card`, ou vertical entre itens de um `Inline` (estica na linha). Nunca colado num `Card` ou numa tabela |
| Layout do app (menu lateral, topo) | `AppShell` (`height`, `account`, `accountLoading`; + `useAppShell`) |
| Setup raiz | `UIProvider` (tema + Toaster + TitleTooltips) |
| Trilha | `Breadcrumb` |
| Abas | `Tabs` |
| Paginação fora da DataTable | `Pagination` |
| Assistente em etapas | `Stepper` |
| Histórico de eventos (atividades, trocas de responsável) | `Timeline` (`items` com `content`, `actorName`/`avatarUrl` ou `icon`) |
| Busca de comandos ⌘K | `CommandPalette` (você registra o atalho) |

**Select × Combobox:** `Select` é a lista simples, sem busca (como um `<select>`). Passou de ~15 opções, precisa buscar, escolher várias ou criar valor: `Combobox`.
**Switch × Toggle × Checkbox:** `Switch` é um campo de formulário com efeito imediato ("Notificar por e-mail"); `Checkbox` marca itens ou aceite e combina com "Salvar"; `Toggle` é botão de toolbar (negrito, filtro ligado), não campo.

## O contrato de campo

Todo campo (`Input`, `Textarea`, `Select`, `Combobox`, `NumberInput`, `CurrencyInput`, `PercentageInput`, `CPFInput`, `CNPJInput`, `CEPInput`, `PhoneInput`, `DateInput`, `DateRangePicker`, `TimePicker`, `MultiInput`, `InputOTP`, `FileUpload`, `Slider`, `Checkbox`, `CheckboxGroup`, `Switch`, `RadioGroup`, `SegmentedControl`) traz o próprio rótulo, ajuda e erro:

- Todos: `label` (o nome acessível), `description` (ajuda, ligada por `aria-describedby`), `error` (borda vermelha, `aria-invalid`, mensagem com `role="alert"`), `disabled` (sai do formulário), `name` e `form` (o valor vai no `FormData`, sem máscara) e `required` (asterisco + obrigatório para o navegador e o leitor de tela; o `Slider` sempre tem valor e não tem `required`).
- Os campos de caixa (do `Input` ao `TimePicker`, mais `MultiInput`, `InputOTP` e `SegmentedControl`): `labelPosition` (`"up"`, o padrão, acima; `"left"`; `"hidden"`, fora da tela e lido pelo leitor de tela) e `size` (`"sm" | "md" | "lg"`; o `InputOTP` não tem `size`).
- `readOnly` (mostra, recebe foco, vai no formulário): os campos de caixa, o `FileUpload`, o `Checkbox` e o `CheckboxGroup` (clique e Espaço não mudam o valor). `Switch`, `RadioGroup`, `SegmentedControl` e `Slider` não têm: para travar, `disabled`, ou mostre o valor como texto num `DescriptionList`.
- `Checkbox`, `CheckboxGroup`, `Switch`, `RadioGroup`, `Slider` e `FileUpload` têm altura própria e o rótulo num lugar fixo: sem `labelPosition` nem `size`.

A lib **não valida**: quem decide o erro é o app. Com react-hook-form, `Input` e `Textarea`, que entregam um evento de input, usam `register`; todos os outros entregam o valor e usam `Controller`, inclusive `Checkbox` e `Switch`: são botões, e com `register` o formulário enviaria o valor inicial. Com react-hook-form, use `noValidate` no `<form>`, para valerem as suas regras e mensagens. Num formulário nativo sem `noValidate`, um envio barrado pelo navegador mostra a mensagem dele no erro do campo, sem o balão, e leva o foco ao primeiro campo. Veja [`reference/forms.md`](reference/forms.md).

```tsx
import { Controller, useForm } from "react-hook-form"
import { Button, CurrencyInput, FormLayout, Input, Select } from "@amfernandesinc/ui"

type Proposta = { cliente: string; valor: number; etapa: string }

export function PropostaForm({ onSave }: { onSave: (p: Proposta) => void }) {
  const { register, control, handleSubmit, formState } = useForm<Proposta>({
    defaultValues: { cliente: "", valor: 0, etapa: "" },
  })
  return (
    <form noValidate onSubmit={handleSubmit(onSave)}>
      <FormLayout
        columns={1}
        actions={
          <Button type="submit" loading={formState.isSubmitting}>
            Salvar proposta
          </Button>
        }
      >
      <Input
        label="Cliente"
        required
        {...register("cliente", { required: "Informe o cliente." })}
        error={formState.errors.cliente?.message}
      />
      <Controller
        control={control}
        name="valor"
        rules={{ min: { value: 0.01, message: "O valor precisa ser maior que zero." } }}
        render={({ field, fieldState }) => (
          <CurrencyInput
            label="Valor da proposta"
            value={field.value}
            onValueChange={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="etapa"
        rules={{ required: "Escolha a etapa." }}
        render={({ field, fieldState }) => (
          <Select
            label="Etapa"
            required
            options={[
              { value: "visita", label: "Visita agendada" },
              { value: "proposta", label: "Proposta enviada" },
              { value: "fechado", label: "Fechado" },
            ]}
            value={field.value}
            onValueChange={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
          />
        )}
      />
      </FormLayout>
    </form>
  )
}
```

`Button` é `type="button"` por padrão: o de envio precisa de `type="submit"`. O `FormLayout` dá a grade, o espaço e o lugar dos botões; numa página, ele vai num `PageLayout width="narrow"`.

## Dinheiro, números e datas

- **Faça contas em centavos** (`toCents`, `fromCents`, `percentOfTotal`), exiba com `formatBRL` ("R$ 1.234,56") ou `toBRLMoney` ("1.234,56"). Nunca `valor * 0.07` no float.
- `CurrencyInput.value` é **reais** (float), não centavos. `PercentageInput.value` é `12.5` para 12,5 %, não `0.125`. Para campos que podem ficar vazios, `emptyValue="null"`.
- Texto digitado por humanos ("1.234,5", "R$ 1.500"): `parseBRNumber`.
- **Datas:** use `lib/date` (`formatDate`, `parseDate`, `addDays`, `diffInDays`, `isSameDay`…), que trata data pura (`"2024-01-15"`, nunca muda de dia) e instante (fuso `America/Sao_Paulo` por padrão). `DateInput` e `DateRangePicker` trabalham com `"yyyy-MM-dd"`; `Calendar` e `Schedule` com `Date`.
- **Dados brasileiros:** os inputs guardam só dígitos e formatam a exibição; valide com `isValidCPF`, `isValidCNPJ`, `isValidCEP`, `isValidPhone`; formate texto com `formatCPF`, `formatCNPJ`, `formatCEP`, `formatPhone`.

Tudo em [`reference/helpers.md`](reference/helpers.md).

```ts
import { formatBRL, formatDate, fromCents, isValidCPF, percentOfTotal, toCents } from "@amfernandesinc/ui"

const parcela = fromCents(Math.round(toCents(250_000) / 120)) // 2083.33
const entrada = percentOfTotal(20, 250_000) // 50000
export const resumo = `${formatBRL(entrada)} de entrada e 120 parcelas de ${formatBRL(parcela)}`
export const vencimento = formatDate("2026-03-10") // "10/03/2026"
export const cpfOk = isValidCPF("529.982.247-25") // true
```

## Textos e idioma

Todo texto embutido vem de um objeto `labels` com padrão pt-BR (`defaultDataTableLabels`, `defaultSelectLabels`…, 37 ao todo). Troque só o que precisa, num componente (`labels={{ placeholder: "Choose…" }}`) ou no app todo, uma vez, em `<UIProvider labels={{ select: { placeholder: "Choose…" } }}>`. Textos que dependem de quantidade são funções. `Dialog`/`Sheet`, `AlertDialog` e `Collapsible` não têm `labels`: no app todo, as chaves `dialog`, `alertDialog` e `collapsible`; numa instância, `closeLabel`, `confirmLabel`/`cancelLabel` e `triggerLabel`. Não escreva texto pt-BR fixo dentro de componentes seus que devam ser traduzíveis. Veja [`reference/i18n.md`](reference/i18n.md).

## Imports, SSR e ícones

- Barrel (`import { Button } from "@amfernandesinc/ui"`) ou subpath (`"@amfernandesinc/ui/button"`, `"@amfernandesinc/ui/lib/date"`): mesmo código, os dois são tree-shakeable.
- Os componentes que precisam já têm `"use client"`: em Next.js App Router podem ser renderizados de um Server Component, só com props que o servidor serializa (texto, números, objetos simples e elementos, como `icon={<Plus />}`). Função e componente não atravessam: eventos, `columns` da `DataTable`, `formatValue` e o ícone passado como componente (`icon: Plus`) em `AppShell` (`items`), `CommandPalette`, `DropdownMenu`, `RadioGroup`, `SegmentedControl`, `Token` e `Tree`. Monte essa parte num componente seu com `"use client"` (o shell em `app/shell.tsx`, por exemplo) e use-o no layout. `Badge` e `Timeline` são de servidor: recebem `icon` direto de um Server Component. Os helpers de `lib/*` funcionam no servidor.
- Ícones: `lucide-react`, sem classe nem tamanho: o componente dimensiona. Props de componente pedem o **elemento** (`<Button icon={<Plus />}>Novo</Button>`, `<IconButton icon={<Trash2 />} />`, `leadingIcon={<Search />}`, `Alert`/`EmptyState` `icon`); `Badge`, `Token` e os dados (`items` do `AppShell`, `DropdownMenu`, `CommandPalette`, nós da `Tree`, eventos da `Timeline`, opções de `RadioGroup`/`SegmentedControl`) pedem o **componente** (`icon: Trash2`).
- Links da lib (`TextLink`, `Button`/`Badge`/`Token` com `href`, `AppShell`, `Breadcrumb`, `Pagination`, `PageLayout` `back`, `DropdownMenu` com `href`): o `<Link>` do seu roteador entra uma vez, em `<UIProvider renderLink={…}>`. Nenhum componente aceita `renderLink`.

## Acessibilidade que é sua

A lib cuida de foco, teclado, ARIA e contraste dos componentes. Você ainda precisa:

- Dar nome a tudo: `label` nos campos; `aria-label` quando não há rótulo visível (`Tabs`, `Popover`, `ScrollArea`, `DataTable`, `Video`); `alt` em `Image` (ou `decorative`).
- Manter a hierarquia de títulos (`headingLevel` em `Card`, `EmptyState`, `Accordion`, `Schedule`).
- Não pôr informação essencial só em `Tooltip`, só em cor ou só em ícone.
- Respeitar o teclado: nada de `div onClick`; use `Button`, `IconButton`, `onRowClick` da `DataTable`.

Checklist completo em [`reference/accessibility.md`](reference/accessibility.md).

## Sinais de alerta (pare e reconsidere)

O lint do app já recusa classe, estilo, elemento nativo, `clsx` e token redefinido. Estes passam pelo lint e ainda estão errados:

- `<CardHeader>`, `<DialogContent>`, `<SelectItem>`, `<DropdownMenuItem>`, `size="icon"`, `useToast()`
- `biome-ignore` para "ficar mais bonito", ou um `biome-ignore-all` numa tela nova
- `div` ou `span` com `onClick`
- `value * 0.07` no float do `CurrencyInput`; `new Date("2024-01-15")` para data pura
- `toLocaleString` para BRL; máscara de CPF caseira
- texto pt-BR fixo num componente seu que deveria aceitar `labels`
- `recharts` ou outra lib de gráfico quando `BarChart`/`LineChart` resolvem
- informação só em cor, só em ícone ou só num `Tooltip`
- `Separator` antes ou depois de um `Card` (ou de `Table`, `DataTable`, `Alert`… qualquer bloco com borda própria): a borda já separa, e a linha fica um traço solto no meio do espaço. Entre blocos, só o `gap` do `Stack`
- `Card` em volta de `DataTable`, `Schedule` ou `FilterBar`, mesmo com `padding="none"`: cada um desenha a própria caixa, e saem duas molduras coladas. Eles vão direto na pilha, com o título em `Typography variant="section"`. Num `Card padding="none"` cabem `Table` (só linhas) e `List` (perde a caixa lá dentro)
- o mesmo nome repetido em sequência: a aba "Aditivos", um título "Gestão de Aditivos" e um `Card` "Aditivos do contrato". Fica um título só, e o botão da seção ao lado dele

Catálogo com correções em [`reference/anti-patterns.md`](reference/anti-patterns.md).

## Fluxo para construir uma tela

1. Setup conferido (CSS, `@source` na 0.5.x, `<UIProvider>`, plugins de lint no `biome.json`).
2. Escolha os componentes pelo mapa; leia as props em `reference/api/`.
3. Monte a tela com `PageLayout` e os componentes de layout (`Stack`, `Inline`, `Grid`, `FormLayout`, `FilterBar`, `ButtonGroup`), sem classe.
4. Campos pelo contrato de campo; dinheiro e datas pelos helpers.
5. Estados da tela: carregando (`loading`/`Skeleton`), vazio (`EmptyState`), erro (`Alert` ou `error` + `onRetry` na `DataTable`).
6. Rode o `biome lint` do app: nenhum diagnóstico do plugin.
7. Confira claro e escuro, 360px de largura, teclado (Tab, Enter, Esc) e nomes acessíveis.

Receitas completas (cadastro, listagem com filtros, detalhe em Sheet, dashboard, assistente, upload) em [`reference/recipes.md`](reference/recipes.md).

## Arquivos de referência

| Arquivo | Quando abrir |
|---|---|
| [`reference/api/README.md`](reference/api/README.md) | Índice de **todo** export → arquivo. A pasta `api/` é gerada do código: props, tipos, padrões, `labels` padrão. Fonte da verdade para nomes e formatos. |
| [`reference/setup-and-theming.md`](reference/setup-and-theming.md) | Instalação, CSS, `@source`, fontes, tema escuro, o que os tokens garantem, lint do app (Biome 2.3+), Next.js e Vite |
| [`reference/forms.md`](reference/forms.md) | Cada campo, valores, react-hook-form, `FormData`, reset, validação, `readOnly`, layouts de formulário |
| [`reference/data-display.md`](reference/data-display.md) | `DataTable` a fundo (servidor, seleção, export), colunas, `Card`, `EmptyState`, `Tree`, `Timeline`, `Schedule`, `Image`, `Video` |
| [`reference/charts.md`](reference/charts.md) | `BarChart`, `LineChart`, `Sparkline` e as regras de visualização |
| [`reference/overlays.md`](reference/overlays.md) | `Dialog`, `Sheet`, `AlertDialog`, `Popover`, `DropdownMenu`, `Tooltip`, `TitleTooltips`, toasts, `Tour` |
| [`reference/navigation.md`](reference/navigation.md) | `AppShell`, roteadores (`renderLink` no `UIProvider`), `Breadcrumb`, `Tabs`, `Accordion`, `Pagination`, `Stepper`, `CommandPalette` |
| [`reference/helpers.md`](reference/helpers.md) | Dinheiro, números, datas e fusos, validadores e máscaras, bytes, busca sem acento, URLs seguras, hooks |
| [`reference/i18n.md`](reference/i18n.md) | `labels`, plural, inglês, locale da agenda |
| [`reference/accessibility.md`](reference/accessibility.md) | O que é seu na acessibilidade e como testar |
| [`reference/recipes.md`](reference/recipes.md) | Telas completas para copiar |
| [`reference/anti-patterns.md`](reference/anti-patterns.md) | Erros comuns, com o porquê e a correção; migração de versões antigas |
