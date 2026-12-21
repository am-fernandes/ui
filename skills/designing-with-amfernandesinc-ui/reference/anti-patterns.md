# Erros comuns e migração

## O jeito certo, de cada reflexo shadcn

Cada linha da tabela "Reflexo shadcn → jeito AMF" do `SKILL.md`, escrita por inteiro. Este bloco compila contra a lib.

```tsx
import { Copy, Trash2 } from "lucide-react"
import * as React from "react"
import {
  Accordion,
  Alert,
  AlertDialog,
  AppShell,
  Avatar,
  Breadcrumb,
  Button,
  Card,
  CommandPalette,
  Dialog,
  DropdownMenu,
  IconButton,
  Input,
  Popover,
  RadioGroup,
  SegmentedControl,
  Select,
  Sheet,
  Tabs,
  Token,
  Tooltip,
  Grid,
  formatBRL,
  toast,
} from "@amfernandesinc/ui"

export function JeitoCerto({ excluir }: { excluir: () => Promise<void> }) {
  const [paletaAberta, setPaletaAberta] = React.useState(false)
  return (
    <AppShell items={[{ id: "leads", label: "Leads", href: "/leads" }]}>
      <Grid columns={2}>
        <Card title="Proposta 123" description="Enviada ontem" headerAction={<Button size="sm">Abrir</Button>} footer={<span>{formatBRL(250000)}</span>}>
          Corpo do card
        </Card>
        <Dialog trigger={<Button>Abrir</Button>} title="Excluir proposta" primaryAction={{ label: "Excluir", tone: "destructive", onClick: excluir }} secondaryAction={{ label: "Cancelar" }}>
          Corpo do dialog
        </Dialog>
        <Sheet side="right" trigger={<Button variant="outline">Detalhes</Button>} title="Detalhes do lead">
          Corpo do sheet
        </Sheet>
        <AlertDialog
          trigger={<Button variant="destructive">Excluir</Button>}
          title="Excluir proposta?"
          confirmLabel="Excluir"
          tone="destructive"
          onConfirm={excluir}
        />
        <Select label="Etapa" options={[{ value: "visita", label: "Visita agendada" }]} />
        <DropdownMenu
          trigger={<Button variant="outline">Ações</Button>}
          items={[{ label: "Duplicar", icon: Copy, onSelect: () => toast("Duplicado.") }, { type: "separator" }, { label: "Excluir", variant: "destructive" }]}
        />
        <Tabs aria-label="Seções" items={[{ value: "dados", label: "Dados", content: "…" }]} />
        <Accordion type="single" collapsible items={[{ value: "a", title: "Pergunta", content: "Resposta" }]} />
        <RadioGroup label="Tipo de unidade" options={[{ value: "apto", label: "Apartamento" }, { value: "casa", label: "Casa" }]} />
        <SegmentedControl label="Visão" options={[{ value: "lista", label: "Lista" }, { value: "quadro", label: "Quadro" }]} />
        <Tooltip content="Copia o link da proposta">
          <Button variant="ghost">Copiar link</Button>
        </Tooltip>
        <Popover trigger={<Button variant="outline">Filtros</Button>} aria-label="Filtros">
          <Input label="Cidade" />
        </Popover>
        <Avatar src="/ana.jpg" alt="Ana Souza" fallback="AS" />
        <Alert variant="warning" title="Documentos pendentes" description="Envie o comprovante de renda." />
        <Breadcrumb items={[{ label: "Leads", href: "/leads" }, { label: "Ana Souza" }]} />
        <IconButton icon={<Trash2 />} label="Excluir proposta" />
        <Token label="Urgente" color="red" onRemove={() => {}} />
        <Button onClick={() => setPaletaAberta(true)}>Comandos</Button>
        <CommandPalette
          open={paletaAberta}
          onOpenChange={setPaletaAberta}
          title="Comandos"
          groups={[{ heading: "Páginas", items: [{ label: "Leads", onSelect: () => {} }] }]}
        />
      </Grid>
    </AppShell>
  )
}
```

## Catálogo

| Erro | Por que está errado | Faça assim |
|---|---|---|
| Na 0.5.x, CSS sem `@source "…/@amfernandesinc/ui/dist"` | O Tailwind v4 não lê `node_modules`: classes da lib não existem e overlays saem sem estilo | Adicione o `@source` com o caminho relativo ao CSS (na 0.6 o `styles` já traz) |
| `@import "tailwindcss"` junto com `@amfernandesinc/ui/styles` | Carrega o Tailwind duas vezes | Só `fonts` + `styles` + `@source` |
| `toast()` sem `<UIProvider>` (nem `<Toaster />`) | Não aparece nada (fora de produção, o console avisa) | Monte `<UIProvider>` uma vez na raiz; ele traz o toaster |
| `title="…"` sem `<UIProvider>` (nem `<TitleTooltips />`) | Abre o tooltip do navegador, fora do visual da lib e só no mouse | `<UIProvider>` uma vez na raiz (traz o `TitleTooltips`), ou `Tooltip` no controle |
| `:root { --primary: … }` / `@theme { --color-primary }` no app | Briga com os tokens, quebra o tema escuro e o contraste validado | Use os tokens como estão |
| Várias `Checkbox` sob um `<p>` ou `Typography` ("Interesses"), ou num `<fieldset>`, com o "selecionar todas" calculado à mão | O grupo fica sem nome para o leitor de tela, sem erro do grupo e sem "pelo menos uma"; o estado misto e o recuo saem diferentes em cada tela | `<CheckboxGroup label="Interesses" options={…} selectAll="Todos os tipos" required>` |
| `<a href className="text-link underline">` numa frase, ou `Button variant="link"` no meio do texto | O `<a>` solto não passa pelo roteador nem avisa a nova aba; o `Button` tem altura de controle e quebra a linha | `<TextLink href="…">` (caminho pelo `renderLink`; `http(s)://` em nova aba, com ↗ e aviso ao leitor de tela) |
| `<div className="space-y-6"><header className="flex justify-between">…<h1>` montando a página | Cada tela sai com um espaçamento e um cabeçalho | `<PageLayout title description actions breadcrumb>` |
| `<form className="grid gap-4 sm:grid-cols-2">` com `<div className="sm:col-span-2">` | As colunas seguem a tela, não o formulário: num `Dialog` ficam espremidas | `<form><FormLayout actions={…}>` (campo largo: `FormRow`; `Textarea`/`FileUpload` já ocupam a linha) |
| `<Card>…</Card>` seguido de `<Separator />` (ou `Separator` entre um `Card`, uma tabela e o formulário) | A borda do bloco já separa: a linha repete o trabalho e fica solta no meio do espaço | Só o `gap` do `Stack`. `Separator` separa o que não tem borda: linhas dentro de um `Card`, ações de uma barra |
| `<Card title padding="none"><DataTable /></Card>` (ou em volta de `Schedule`, `FilterBar`) | O componente já desenha a própria caixa: saem duas molduras coladas | Sem `Card`: `Stack gap="sm"` com o título em `Typography variant="section"` e o componente embaixo. Resumo sem busca nem paginação: `Table` ou `List` num `Card padding="none"` |
| Aba "Aditivos", título "Gestão de Aditivos" e `Card` "Aditivos do contrato" | O nome aparece três vezes e o conteúdo desce | Um título só, com o botão da seção ao lado |
| `space-y-4`, `flex flex-col gap-3`, `flex flex-wrap gap-2` entre blocos | Espaços fora da escala | `Stack` / `Inline` com `gap` (`xs`…`xl`) |
| `footer={<><Button variant="outline">Cancelar</Button><Button>Salvar</Button></>}` no `Dialog`/`Sheet`/`Card`, `actions={<Button>…</Button>}` no `EmptyState` | Cada tela escolhe ordem, variante e tamanho; o spinner e o fechar ficam por conta do app | `primaryAction={{ label, onClick }}` e `secondaryAction={{ label: "Cancelar" }}`: a lib desenha, espera a Promise e fecha o modal |
| `<Skeleton width="32" height="4" />` medido à mão no lugar de um título, avatar ou campo | Cada tela inventa um tamanho, e o esqueleto pula quando o conteúdo chega | `loading` no componente (`Card`, `Typography`, `Avatar`, `Badge`, `DataTable`), ou `<Skeleton variant="title" />` |
| `shadow-md`, `rounded-xl`, `rounded-[10px]` num componente | O sistema é flat e tem três raios por papel | Nenhuma classe: borda, raio e superfície vêm do componente (`Card`, `Button`…) |
| `bg-white`, `text-gray-500`, `border-gray-200` | Não acompanham o tema escuro | `Card` para a superfície, `Typography tone="muted"` para o texto secundário |
| `<CardHeader>`, `<DialogContent>`, `<SelectItem>` | Não existem: os componentes são dirigidos por props | Ver o bloco acima |
| `<Button size="icon"><Trash2 /></Button>` | Botão sem nome acessível | `<IconButton icon={<Trash2 />} label="Excluir" />` |
| `IconButton icon={Trash2}` | `icon` do `IconButton` é o elemento | `icon={<Trash2 />}` (já `Token` e os `items` pedem o componente) |
| `<Button>` de envio sem `type="submit"` | `Button` é `type="button"` por padrão | `type="submit"` no botão que envia |
| `<div onClick>` / `<span onClick>` | Sem teclado, sem papel, sem foco | `Button`, `IconButton`, link, `onRowClick` |
| Rótulo + `<input>` + `<p>` de erro à mão | Perde a ligação de nome, descrição e erro | O campo da lib com `label`, `description`, `error` |
| `{...register("valor")}` num `CurrencyInput` | Ele entrega número por `onValueChange`, não evento | `Controller` |
| `useForm()` sem `defaultValues` | Campo troca de não controlado para controlado | `defaultValues` com o vazio de cada tipo |
| `<form>` sem `noValidate` com react-hook-form | O navegador barra o envio antes das suas regras: as mensagens nos campos são as dele | `noValidate` |
| `Skeleton` dentro de `<p>`, título ou botão, ou com largura à mão para um texto fixo | `Skeleton` é `<div>` (HTML inválido, a hidratação reclama) e a largura não bate com a do texto | `SkeletonText` com o próprio texto |
| `<CurrencyInput value={centavos} />` | O valor é em reais | `value={reais}`; centavos só para contas |
| `<PercentageInput value={0.3} />` | O valor é 0–100 | `value={30}` |
| `valor * 0.07` com o float do `CurrencyInput` | Erro de arredondamento | `percentOfTotal(7, valor)` ou contas em `toCents` |
| `toLocaleString("pt-BR", { style: "currency", currency: "BRL" })` | Formatação divergente da lib | `formatBRL(v)` |
| `new Date("2026-03-10")` para data pura | Vira meia-noite UTC: no Brasil, mostra dia 9 | Guarde `"2026-03-10"`; `formatDate`, `parseDate` |
| Máscara de CPF/CNPJ/telefone caseira | Duplica a lib e erra colagem e CNPJ alfanumérico | Os inputs de domínio + `isValid*` + `format*` |
| Guardar o CPF com máscara | O valor da lib é só dígitos | Guarde dígitos; exiba com `formatCPF` |
| `maxSize={2097152}` | Número mágico | `maxSize={mb(2)}` |
| `DataTable` esperando busca/ordenação sozinha | São opt-in | `searchableColumns` (ou `searchable`), `sortableColumns` |
| `DataTable` sem `getRowId` com dados que mudam | Estado de linha pula para outra linha | `getRowId={(r) => r.id}` |
| Paginação no servidor sem `rowCount`/`manualPagination` | Total e páginas errados | `manualPagination`, `pageIndex`, `onPaginationChange`, `rowCount` |
| Export no servidor sem `fetchAll` | Exporta só a página atual | `downloadable={{ fetchAll }}` |
| Menu "…" de linha com `modal` padrão | Trocar de linha leva dois cliques | `DropdownMenu modal={false}` |
| `Select` com 200 opções | Sem busca, lista enorme | `Combobox` |
| `Tooltip` com informação essencial | Não existe no toque | Texto visível; tooltip só complementa |
| `recharts`/Chart.js num app AMF | Cores e acessibilidade fora do sistema | `BarChart`, `LineChart`, `Sparkline` |
| Gráfico com dois eixos Y | Leitura enganosa | Dois gráficos |
| Sete séries num gráfico | Acima de 6 não há cor distinguível | Agrupe em "Outros" ou divida |
| `Image` sem `alt` / `Video` sem `aria-label` | Sem nome acessível | `alt` (ou `decorative`), `aria-label` |
| `Card headingLevel={1}` dentro de um `PageLayout` | Dois `h1` na página | O `h1` é o `title` do `PageLayout`; um card abaixo dele usa 2 (`headingLevel` vai de 1 a 6) |
| `z-[9999]`, `duration-300` em overlay seu | Fura as camadas e o movimento do sistema | O overlay da lib (`Popover`, `Dialog`, `Sheet`, `Tooltip`), que já sobe de camada no tempo do sistema |
| `cn`, `clsx`, `tailwind-merge` no app | Monta visual fora do sistema; a lib não exporta utilitário de classe | O componente que faz aquilo (`Stack`, `Grid`, `Typography tone`…); o que faltar é pedido na lib |
| `forwardRef` | React 19 passa `ref` como prop | `ref` comum |
| Texto pt-BR fixo num componente compartilhado | Não dá para traduzir | `labels` ou props de texto |

## Versões: 0.5.x e 0.6

Esta skill descreve a **1.0** (a 0.9 está na seção de migração abaixo). Confira a versão instalada em `node_modules/@amfernandesinc/ui/package.json`. A 0.5.x não tem:

- tema escuro (era só claro) e os três raios (era 4px em tudo);
- `Select`, `NumberInput`, `Slider`, `IconButton`, `SegmentedControl`, `Token`, `DropdownMenu`, `EmptyState`, `Pagination`, `Stepper`, `Schedule`, `Tour`, `BarChart`, `LineChart`, `Sparkline`;
- `AppShell` (era `Sidebar`), `size` em botões e campos, `readOnly` em todos os campos, `labels` em todos os componentes.

Num app em 0.5.x, use só o que o `dist/index.d.ts` instalado exporta; não importe um componente que não está lá.

### Migrar de 0.5.x para 0.6

Mudanças que quebram:

| Mudança | O que fazer |
|---|---|
| Tokens de status claros saem (`--status-*-bg`/`-text`/`-border`, classes `bg-status-*`, `text-status-*`, `border-status-*`) | Procure `status-` no app: a classe some sem erro de compilação. Troque por `bg-success text-success-foreground` (e `warning`, `info`, `destructive`) ou `<Badge variant="success" dot>`. |
| `Sidebar` sai, entra `AppShell` (subpath `/app-shell`) | `items` iguais (`SidebarItem` virou `AppShellItem`, com alias). Usuário, perfil e sair vão no `footer`. O `<main>` com rolagem sai do app: o conteúdo vai como `children`. O shell ocupa a altura da tela. |
| `Button` nasce `type="button"` | Ponha `type="submit"` nos botões que enviam formulário. |
| `Badge` é `<span>` | Só muda se você estilizava `div` dentro dele. |
| Raio em três níveis | `rounded-md` passa de 4px a 6px e `rounded-lg`+ a 10px nas suas telas: revise cantos. |
| Borda translúcida em dois níveis | Molduras entre camadas: `border-border-strong`; divisórias internas: `border-border`. |
| `Video` mostra o quadro inteiro (`objectFit="contain"`) | Para o corte antigo: `objectFit="cover"`. |
| `Image` com `src` vazio mostra "Sem imagem" | Não é mais erro; use `fallback` para personalizar. |
| `addMonths` para no fim do mês | `addMonths("2024-01-31", 1)` dá 29/02/2024 (antes 02/03). Revise cálculos de vencimento que dependiam do estouro. |
| Export da `DataTable` sem `xlsx` | Nada a fazer; se o app dependia do `xlsx` transitivo, declare-o. |
| `lib/date` em `America/Sao_Paulo` | `formatDate("2024-01-15T14:30:00Z", "brl-full")` passa de 14:30 a 11:30. Data pura em instante UTC (`"…T00:00:00.000Z"`): passe `"UTC"` como fuso ou corte para `YYYY-MM-DD`. |
| `DateInput` é um campo de texto | `ref` de `HTMLInputElement` (era `HTMLButtonElement`); nos testes, `getByRole("textbox")`. Texto incompleto ou inválido reporta `""`. |
| `--accent` é o azul de seleção | Onde `bg-accent` era fundo neutro, use `bg-muted`. Todas as cores mudam de valor; `--chart-2` a `--chart-5` mudam de matiz. |
| `--background` é só a página | Painel ou barra do app com `bg-background` passa a `bg-card border-border-strong`. |
| Tailwind 4.1 ou mais novo (peer `tailwindcss@^4.1`) | Atualize o `tailwindcss` e o plugin dele (`@tailwindcss/vite` ou `@tailwindcss/postcss`) do app. |

Mudanças de comportamento: o `TimePicker` reporta `""` a cada edição que deixa a hora inválida; o `Calendar` marca o hoje de São Paulo (passe `today` para outro fuso); campo somente leitura vazio não mostra placeholder; o `Schedule` mostra os eventos em `timeZone` (São Paulo) e, com SSR, precisa de `defaultDate` e `today` para o servidor mandar a agenda pronta. O passo a passo completo fica na página "Migração 0.6" do Storybook.

Tema escuro: opcional; ligue a classe `dark` no `<html>` (ou numa seção) quando quiser e troque cores fixas das suas telas por tokens. Numa seção, os menus e dialogs abertos dali também saem escuros.

O `@source "…/@amfernandesinc/ui/dist"` do CSS do app pode sair: na 0.6 o `styles` já o declara (deixá-lo não atrapalha).

### Migrar de 0.9.x para 1.0

Mudanças que quebram:

| Mudança | O que fazer |
|---|---|
| Sem `className`/`style`/`asChild`/`toastOptions` e sem as factories CVA/`tableStyles` públicas | Tire os escape hatches do app. Layout com `PageLayout`, `Stack`, `Inline`, `Grid`, `FormLayout`; aparência nas props semânticas. `dateColumn`/`formattedColumn`: `className` → `tone` (`"muted"`, `"destructive"`) e `mono`. O runtime também descarta `internalClassName` e os `*ClassName` antigos. |
| `UIProvider` na raiz | Monte um `UIProvider` (tema + toaster + title tooltips) ou as peças soltas. Tire o `<Toaster />` antigo (um segundo não desenha nada). Tema com outra chave: `<UIProvider themeStorageKey="chave-antiga">`, senão a escolha salva se perde (padrão `amf-ui:theme`). |
| Conta e tema no `AppShell` | Mova usuário/perfil/sair do `footer` para `account`. O sol/lua aparece por padrão: tire o seletor de tema da navbar; `themeToggle={false}` esconde só o da lib. `next-themes`: `theme={false}` no provider (o shell esconde o sol/lua sozinho). |
| `ButtonGroup` | Use `align` e `width="fit"` no lugar de wrappers `ml-auto`/`justify-self-*`; grupo interno de `between` usa `width="fit"`. O empilhamento no celular já vem no padrão (`orientation="auto"`), com o `IconButton` (inclusive o gatilho de um `DropdownMenu`) mantendo o quadrado; `orientation="horizontal"` só para uma toolbar que fica em linha em qualquer tela, não para evitar que o "⋯" estique. |
| `Calendar` com props fechadas | Setas fixas; sem `components`, `classNames`, `locale`, `weekStartsOn`, `formatters`, `footer`. Fica seleção, meses, `disabledDays`, `modifiers` (só para `labels.labelDayButton`/`onSelect`), `today`, `labels`. Legenda e detalhe do dia vão fora do calendário. |
| `toast`/`toast.promise` sem estilo | `className`/`style`/`classNames`/`unstyled` são descartados também nos resultados da Promise. |
| `toast` só com texto e opções fechadas (`ToastAction`) | Mensagem, `description` e `label` da ação são texto. Sem `position`, `icon`, `richColors`, `invert`, `*ButtonStyle`, `toasterId` nem JSX. |
| `Input` só tipos de texto (`InputType`) | `type="date"` → `DateInput`; `"number"` → `NumberInput`; `"file"` → `FileUpload`; `"range"` → `Slider`; `list` → `Combobox`. |
| `Button` só com texto (`ButtonText`) | Ícone sai dos `children` e vai em `icon` (`iconPosition="end"` para "Continuar →" e menus). Só ícone: `IconButton` com `label`. |
| `tone` no `AlertDialog` | Troque `confirmVariant="destructive"` por `tone="destructive"`; as outras variantes viram o padrão. |
| `density="compact"` no `EmptyState` | Troque `compact` por `density="compact"`, a mesma palavra da `DataTable`. |
| `renderLink` só no `UIProvider` (`LinkProvider` com as peças soltas) | Tire `renderLink` de `Button`/`Badge`/`Token`/`Breadcrumb`/`Pagination`/`AppShell` e passe uma vez em `<UIProvider renderLink={…}>`, dentro do roteador. |
| Tamanhos em escalas fechadas (`ScrollHeight`, `ChartHeight`) | `DataTable maxHeight` e `Schedule timeGridMaxHeight`: `"sm"` 320 · `"md"` 576 · `"lg"` 768px (a agenda aceita `"none"`). `hourHeight` → `Schedule density="compact"`. `LineChart`/`BarChart` `height`: `"sm"` 200 · `"md"` 280 · `"lg"` 360px. `Sparkline` `width`/`height` → `size="sm" \| "md"`. `Tree indentSize` sai. `--field-label-width` sai do app (o `FormLayout` alinha os rótulos à esquerda). |
| Escalas sem `null` | `variant` (`Button`, `Badge`, `Alert`, `Toggle`, `Typography`) e `side` (`Sheet`) não aceitam `null`: tire-o (sem a prop, vale o padrão) ou passe `?? undefined`. Os tipos têm nome: `ButtonVariant`, `SheetSide`… |
| Sem `cn` na lib | Troque `cn(...)` pelo componente que faz aquilo (`Stack`, `Inline`, `Grid`, `FormLayout`, `FilterBar`, `List`, `Table`, `DescriptionList`, `KpiCard`). Área sem componente na lib: `biome-ignore lint/plugin: <motivo>` na linha, e peça o componente na lib. |
| Lint do app sem classe | Ligue `amf-ui.grit` e `amf-ui-css.grit` no `biome.json`. `className`, `style` em linha, `clsx`, `<table>`, `<dl>`, `<h1>`–`<h6>`, `<a>`, controles nativos, `register` em `Checkbox`/`Switch` e token redefinido no CSS são erro; cada um vira o componente que a mensagem cita. Exceção: `biome-ignore lint/plugin: <motivo>` na linha; tela antiga ainda por migrar: `// biome-ignore-all lint/plugin: <motivo>` na primeira linha do arquivo, antes do `"use client"`. O `biome-ignore-all` só cala o lint: o `tsc` continua recusando `className`, `style` e `asChild`. Precisa do Biome 2.3 ou mais novo. |
| Proporção, distância e espera fechadas | `Image`/`Video` `aspectRatio`: `"1:1"`, `"4:3"`, `"3:2"`, `"16:9"`, `"3:4"`, `"9:16"` no lugar do número. Sem `sideOffset`, `collisionPadding` nem `delayDuration`: o painel fica a 4px do gatilho e 8px das bordas, e o tooltip espera 200ms. |
| Atributos HTML numa lista fechada | Sobram `id`, `title`, `lang`, `dir`, `role`, `tabIndex`, `aria-*`, `data-*`, eventos e os de formulário. Saem `hidden` (não renderize), `contentEditable`, `dangerouslySetInnerHTML`, `rows` fora do `Textarea`, `width`/`height` fora da `Image`. O `contentProps` dos overlays (`Dialog`, `AlertDialog`, `Sheet`, `Popover`, `Tooltip`, `DropdownMenu`, `Tour`) segue a mesma lista. |
| Subpaths só com o que a raiz exporta | `MOBILE_QUERY` → `useIsMobile()`; `ThemeStoreProvider`/`useProvidedTheme` → `UIProvider` e `defaultTheme` (`usePreference`, `useIsDark`); `useRenderLink`/`renderLinkElement` → `<UIProvider renderLink>`; `skeletonSizes` → `width`/`height` do `Skeleton`. |
| Sem APIs obsoletas | `RadioGroup values` → `options` (tipo `RadioGroupOption`); `onChange` do `DateInput`/`TimePicker` → `onValueChange` (RHF: `onValueChange={field.onChange}`); `Breadcrumb ariaLabel` → `labels.navigation`; `SidebarItem` → `AppShellItem`; `Toggle size="default"` → `"md"`; `pageIndicator` → `labels.pagination.pageOf`, com a página a partir de 1 (o `pageIndicator` recebia o índice a partir de 0, e os tipos não acusam: tire o `+ 1`); `confirmVariant` → `tone`; `compact` → `density="compact"`. |
| `register` em `Checkbox`/`Switch` | Erro no lint do app: eles são botões e não disparam o `onChange` de um input, e o formulário recebia o valor inicial. Troque por `Controller` com `checked={field.value}` e `onCheckedChange={field.onChange}`. |

O passo a passo completo fica na página **Migração 1.0** do Storybook.

### Escopo antigo e cópias do shadcn

- `@am-fernandes/ui` → `@amfernandesinc/ui` (mesma API da versão correspondente).
- App com cópias locais do shadcn (`src/components/ui/*`): troque um import por vez (`from "@/components/ui/button"` → `from "@amfernandesinc/ui"`), reescreva os compostos (`<Card><CardHeader>` etc.) com as props da lib, teste a tela, e só então apague a cópia local.
