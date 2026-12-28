# Receitas

Telas completas, para copiar e adaptar. Cada uma compila contra a lib (o teste da skill garante). Trocam-se os dados e as funções de API; a estrutura e os componentes ficam.

## 1. Listagem com filtros, detalhe e exclusão

Cabeçalho da página (`PageLayout`), barra de filtros (`FilterBar`), `DataTable` com ações por linha (`actionsColumn`), detalhe num `Sheet` (`DescriptionList`), exclusão confirmada num `AlertDialog`, avisos por toast.

```tsx
import { MoreHorizontal, Plus } from "lucide-react"
import * as React from "react"
import {
  AlertDialog,
  Badge,
  Button,
  type ColumnDef,
  Combobox,
  DataTable,
  DateRangePicker,
  type DateRangeValue,
  DescriptionList,
  DropdownMenu,
  EmptyState,
  FilterBar,
  IconButton,
  Input,
  PageLayout,
  Select,
  Sheet,
  actionsColumn,
  dateColumn,
  formatBRL,
  formattedColumn,
  toast,
} from "@amfernandesinc/ui"

type Status = "novo" | "em_atendimento" | "proposta" | "perdido"
type Lead = {
  id: string
  nome: string
  telefone: string
  empreendimento: string
  rendaFamiliar: number
  criadoEm: string
  status: Status
}

const STATUS: Record<Status, { label: string; variant: "info" | "warning" | "success" | "secondary" }> = {
  novo: { label: "Novo", variant: "info" },
  em_atendimento: { label: "Em atendimento", variant: "warning" },
  proposta: { label: "Proposta", variant: "success" },
  perdido: { label: "Perdido", variant: "secondary" },
}

const empreendimentos = [
  { value: "Residencial Bosque", label: "Residencial Bosque" },
  { value: "Torre Norte", label: "Torre Norte" },
  { value: "Vila Jardim", label: "Vila Jardim" },
]

export function LeadsPage({
  leads,
  carregando,
  excluir,
  novo,
}: {
  leads: Lead[]
  carregando: boolean
  excluir: (id: string) => Promise<void>
  novo: () => void
}) {
  const [busca, setBusca] = React.useState("")
  const [status, setStatus] = React.useState("")
  const [filtroEmpreendimentos, setFiltroEmpreendimentos] = React.useState<string[]>([])
  const [periodo, setPeriodo] = React.useState<DateRangeValue>({ from: "", to: "" })
  const [aberto, setAberto] = React.useState<Lead | null>(null)
  const [paraExcluir, setParaExcluir] = React.useState<Lead | null>(null)

  const filtrados = leads.filter(
    (l) =>
      (!status || l.status === status) &&
      (filtroEmpreendimentos.length === 0 || filtroEmpreendimentos.includes(l.empreendimento)) &&
      (!periodo.from || l.criadoEm >= periodo.from) &&
      (!periodo.to || l.criadoEm <= periodo.to),
  )
  const temFiltro = Boolean(busca || status || filtroEmpreendimentos.length || periodo.from || periodo.to)
  const limpar = () => {
    setBusca("")
    setStatus("")
    setFiltroEmpreendimentos([])
    setPeriodo({ from: "", to: "" })
  }

  const columns: ColumnDef<Lead>[] = [
    { accessorKey: "nome", header: "Nome" },
    { accessorKey: "empreendimento", header: "Empreendimento" },
    formattedColumn<Lead, number>({ accessorKey: "rendaFamiliar", header: "Renda familiar", format: (v) => formatBRL(v) }),
    dateColumn<Lead>({ accessorKey: "criadoEm", header: "Criado em" }),
    formattedColumn<Lead, Status>({
      accessorKey: "status",
      header: "Status",
      format: (s) => <Badge variant={STATUS[s].variant}>{STATUS[s].label}</Badge>,
    }),
    actionsColumn<Lead>({
      cell: (lead) => (
        <DropdownMenu
          modal={false}
          align="end"
          trigger={<IconButton icon={<MoreHorizontal />} label={`Ações de ${lead.nome}`} />}
          items={[
            { label: "Ver detalhes", onSelect: () => setAberto(lead) },
            { type: "separator" },
            { label: "Excluir lead", variant: "destructive", onSelect: () => setParaExcluir(lead) },
          ]}
        />
      ),
    }),
  ]

  return (
    <PageLayout
      title="Leads"
      description="Contatos dos portais, do site e do plantão."
      actions={
        <Button onClick={novo} icon={<Plus />}>
          Novo lead
        </Button>
      }
    >
      <FilterBar aria-label="Filtros">
        <Input label="Buscar" size="sm" value={busca} onChange={(e) => setBusca(e.target.value)} />
        <Select
          label="Status"
          size="sm"
          value={status}
          onValueChange={setStatus}
          options={Object.entries(STATUS).map(([value, s]) => ({ value, label: s.label }))}
        />
        <Combobox
          multiple
          label="Empreendimentos"
          size="sm"
          options={empreendimentos}
          value={filtroEmpreendimentos}
          onValueChange={setFiltroEmpreendimentos}
          showBadges={false}
        />
        <DateRangePicker label="Criado entre" size="sm" value={periodo} onValueChange={setPeriodo} />
      </FilterBar>

      <DataTable
        aria-label="Leads"
        columns={columns}
        data={filtrados}
        getRowId={(row) => row.id}
        loading={carregando}
        searchableColumns={["nome", "empreendimento"]}
        globalFilter={busca}
        onGlobalFilterChange={setBusca}
        sortableColumns={["nome", "rendaFamiliar", "criadoEm"]}
        pagination={{ pageSize: 20 }}
        showRowCount
        onRowClick={setAberto}
        onClearFilters={limpar}
        clearFiltersDisabled={!temFiltro}
        downloadable={{ filename: "leads.xlsx" }}
        emptyMessage={
          temFiltro ? (
            <EmptyState
              density="compact"
              announce
              title="Nenhum lead com esses filtros"
              secondaryAction={{ label: "Limpar filtros", onClick: limpar }}
            />
          ) : (
            <EmptyState
              density="compact"
              title="Nenhum lead ainda"
              primaryAction={{ label: "Cadastrar lead", onClick: novo }}
            />
          )
        }
      />

      <Sheet
        open={aberto != null}
        onOpenChange={(open) => !open && setAberto(null)}
        title={aberto?.nome ?? "Lead"}
        description={aberto?.empreendimento}
        size="md"
      >
        {aberto ? (
          <DescriptionList
            items={[
              { label: "Telefone", value: aberto.telefone },
              { label: "Renda familiar", value: formatBRL(aberto.rendaFamiliar) },
              {
                label: "Status",
                value: <Badge variant={STATUS[aberto.status].variant}>{STATUS[aberto.status].label}</Badge>,
              },
            ]}
          />
        ) : null}
      </Sheet>

      <AlertDialog
        open={paraExcluir != null}
        onOpenChange={(open) => !open && setParaExcluir(null)}
        title={`Excluir ${paraExcluir?.nome ?? "lead"}?`}
        description="O histórico de contatos também será apagado. Não dá para desfazer."
        confirmLabel="Excluir lead"
        tone="destructive"
        onConfirm={async () => {
          if (!paraExcluir) return
          await excluir(paraExcluir.id)
          toast.success("Lead excluído.")
        }}
      />
    </PageLayout>
  )
}
```

## 2. Painel (dashboard)

Filtro de período no topo, KPIs (`KpiCard`) e gráficos em `Grid`, a lista com busca e ordenação direto na página, sem `Card` (a `DataTable` já tem borda).

```tsx
import * as React from "react"
import {
  BarChart,
  Card,
  type ColumnDef,
  DataTable,
  Grid,
  KpiCard,
  LineChart,
  PageLayout,
  SegmentedControl,
  Stack,
  Typography,
  formatBRL,
  formattedColumn,
} from "@amfernandesinc/ui"

type Periodo = "mes" | "trimestre" | "ano"
type Kpi = { titulo: string; valor: number; historico: number[]; dinheiro?: boolean }
type Painel = {
  kpis: Kpi[]
  vendasPorEmpreendimento: { empreendimento: string; unidades: number }[]
  leadsPorMes: { mes: string; portais: number; site: number; plantao: number }[]
  melhoresCorretores: { id: string; nome: string; vgv: number }[]
}

const corretoresColumns: ColumnDef<Painel["melhoresCorretores"][number]>[] = [
  { accessorKey: "nome", header: "Corretor" },
  formattedColumn({ accessorKey: "vgv", header: "VGV", format: (v: number) => formatBRL(v) }),
]

function Indicador({ kpi, carregando }: { kpi: Kpi; carregando: boolean }) {
  const formatar = (v: number) => (kpi.dinheiro ? formatBRL(v) : new Intl.NumberFormat("pt-BR").format(v))
  return (
    <KpiCard
      label={kpi.titulo}
      value={formatar(kpi.valor)}
      headingLevel={2}
      loading={carregando}
      trend={{
        data: kpi.historico,
        label: `${kpi.titulo} nos últimos ${kpi.historico.length} meses, de ${formatar(kpi.historico[0] ?? 0)} para ${formatar(kpi.valor)}`,
      }}
    />
  )
}

export function PainelComercial({ dados, carregando, onPeriodo }: {
  dados: Painel
  carregando: boolean
  onPeriodo: (p: Periodo) => void
}) {
  const [periodo, setPeriodo] = React.useState<Periodo>("mes")
  return (
    <PageLayout
      title="Painel comercial"
      actions={
        <SegmentedControl
          label="Período"
          value={periodo}
          onValueChange={(v) => {
            setPeriodo(v as Periodo)
            onPeriodo(v as Periodo)
          }}
          options={[
            { value: "mes", label: "Mês" },
            { value: "trimestre", label: "Trimestre" },
            { value: "ano", label: "Ano" },
          ]}
        />
      }
    >
      <Grid columns={4} as="section" aria-label="Indicadores">
        {dados.kpis.map((kpi) => (
          <Indicador key={kpi.titulo} kpi={kpi} carregando={carregando} />
        ))}
      </Grid>

      <Grid columns={2}>
        <Card title="Vendas por empreendimento" headingLevel={2} padding="compact">
          <BarChart
            title="Unidades vendidas"
            data={dados.vendasPorEmpreendimento}
            category="empreendimento"
            orientation="horizontal"
            series={[{ key: "unidades", label: "Unidades" }]}
            loading={carregando}
          />
        </Card>
        <Card title="Leads por origem" headingLevel={2} padding="compact">
          <LineChart
            title="Leads por mês"
            data={dados.leadsPorMes}
            x="mes"
            series={[
              { key: "portais", label: "Portais", color: 1 },
              { key: "site", label: "Site", color: 2 },
              { key: "plantao", label: "Plantão", color: 3 },
            ]}
            loading={carregando}
          />
        </Card>
      </Grid>

      <Stack gap="sm">
        <Typography as="h2" variant="section">
          Melhores corretores
        </Typography>
        <DataTable
          aria-label="Melhores corretores"
          columns={corretoresColumns}
          data={dados.melhoresCorretores}
          getRowId={(r) => r.id}
          density="compact"
          loading={carregando}
        />
      </Stack>
    </PageLayout>
  )
}
```

## 3. Página de detalhe com abas

```tsx
import { Pencil } from "lucide-react"
import {
  Alert,
  Badge,
  Button,
  Card,
  DescriptionList,
  List,
  PageLayout,
  Tabs,
  formatBRL,
  formatCPF,
  formatCount,
  formatDate,
  formatPhone,
} from "@amfernandesinc/ui"

type Cliente = {
  id: string
  nome: string
  cpf: string
  telefone: string
  email: string
  clienteDesde: string
  documentosPendentes: number
  contratos: { id: string; unidade: string; valor: number }[]
}

export function ClientePage({ cliente, editar }: { cliente: Cliente; editar: () => void }) {
  const iniciais = cliente.nome.split(" ").map((p) => p[0]).slice(0, 2).join("")
  return (
    <PageLayout
      title={cliente.nome}
      description={`Cliente desde ${formatDate(cliente.clienteDesde)}`}
      avatar={{ alt: cliente.nome, fallback: iniciais }}
      breadcrumb={[{ label: "Clientes", href: "/clientes" }, { label: cliente.nome }]}
      actions={
        <Button variant="outline" onClick={editar} icon={<Pencil />}>
          Editar
        </Button>
      }
    >

      {cliente.documentosPendentes > 0 ? (
        <Alert
          variant="warning"
          title={`${cliente.documentosPendentes} documento${cliente.documentosPendentes === 1 ? "" : "s"} pendente${cliente.documentosPendentes === 1 ? "" : "s"}`}
          description="O repasse ao banco só começa com a documentação completa."
        />
      ) : null}

      <Tabs
        aria-label="Seções do cliente"
        defaultValue="dados"
        items={[
          {
            value: "dados",
            label: "Dados",
            content: (
              <Card title="Dados pessoais" headingLevel={2}>
                <DescriptionList
                  items={[
                    { label: "CPF", value: formatCPF(cliente.cpf) },
                    { label: "Telefone", value: formatPhone(cliente.telefone) },
                    { label: "E-mail", value: cliente.email, wide: true },
                  ]}
                />
              </Card>
            ),
          },
          {
            value: "contratos",
            label: "Contratos",
            badge: (
              <Badge variant="secondary" shape="counter">
                {formatCount(cliente.contratos.length)}
              </Badge>
            ),
            content: (
              <List
                aria-label="Contratos"
                items={cliente.contratos.map((c) => ({
                  id: c.id,
                  title: `Unidade ${c.unidade}`,
                  meta: formatBRL(c.valor),
                  href: `/contratos/${c.id}`,
                }))}
              />
            ),
          },
        ]}
      />
    </PageLayout>
  )
}
```

## 4. Assistente em etapas com validação por etapa

```tsx
import * as React from "react"
import { Controller, useForm } from "react-hook-form"
import {
  Button,
  ButtonGroup,
  CPFInput,
  Card,
  CurrencyInput,
  FormLayout,
  Input,
  NumberInput,
  PageLayout,
  Select,
  Stack,
  Stepper,
  Typography,
  formatBRL,
  isValidCPF,
  toast,
} from "@amfernandesinc/ui"

type Venda = { nome: string; cpf: string; unidade: string; valor: number; parcelas: number | null }

const etapas = [
  { id: "comprador", label: "Comprador", campos: ["nome", "cpf"] as const },
  { id: "unidade", label: "Unidade", campos: ["unidade", "valor"] as const },
  { id: "pagamento", label: "Pagamento", campos: ["parcelas"] as const },
  { id: "revisao", label: "Revisão", campos: [] as const },
]

export function NovaVenda({ salvar }: { salvar: (v: Venda) => Promise<void> }) {
  const [ativa, setAtiva] = React.useState(0)
  const { register, control, trigger, handleSubmit, getValues, formState } = useForm<Venda>({
    mode: "onTouched",
    defaultValues: { nome: "", cpf: "", unidade: "", valor: 0, parcelas: null },
  })
  const etapa = etapas[ativa]

  const avancar = async () => {
    if (!etapa) return
    if (await trigger([...etapa.campos])) setAtiva((i) => i + 1)
  }

  const concluir = handleSubmit(async (venda) => {
    await salvar(venda)
    toast.success("Venda registrada.")
  })

  return (
    <PageLayout title="Nova venda" width="narrow">
      <Card title={etapa?.label ?? "Venda"} headingLevel={2}>
      <form noValidate onSubmit={concluir}>
      <Stack gap="lg">
        <Stepper
          steps={etapas.map(({ id, label }) => ({ id, label }))}
          activeStep={ativa}
          onStepClick={setAtiva}
          isStepClickable={(i) => i < ativa}
        />

        {etapa?.id === "comprador" ? (
          <FormLayout>
            <Input
              label="Nome do comprador"
              required
              {...register("nome", { required: "Informe o nome." })}
              error={formState.errors.nome?.message}
            />
            <Controller
              control={control}
              name="cpf"
              rules={{ validate: (v) => isValidCPF(v) || "CPF inválido." }}
              render={({ field, fieldState }) => (
                <CPFInput
                  label="CPF"
                  required
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  error={fieldState.error?.message}
                />
              )}
            />
          </FormLayout>
        ) : null}

        {etapa?.id === "unidade" ? (
          <FormLayout>
            <Controller
              control={control}
              name="unidade"
              rules={{ required: "Escolha a unidade." }}
              render={({ field, fieldState }) => (
                <Select
                  label="Unidade"
                  required
                  options={[
                    { label: "Bloco A", options: [{ value: "A-101", label: "101" }, { value: "A-102", label: "102" }] },
                    { label: "Bloco B", options: [{ value: "B-201", label: "201" }] },
                  ]}
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  error={fieldState.error?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="valor"
              rules={{ min: { value: 1, message: "Informe o valor da unidade." } }}
              render={({ field, fieldState }) => (
                <CurrencyInput
                  label="Valor"
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  error={fieldState.error?.message}
                />
              )}
            />
          </FormLayout>
        ) : null}

        {etapa?.id === "pagamento" ? (
          <FormLayout>
            <Controller
              control={control}
              name="parcelas"
              rules={{ required: "Informe as parcelas." }}
              render={({ field, fieldState }) => (
                <NumberInput
                  label="Parcelas"
                  min={1}
                  max={240}
                  suffix="meses"
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                  error={fieldState.error?.message}
                />
              )}
            />
          </FormLayout>
        ) : null}

        {etapa?.id === "revisao" ? (
          <Typography>
            {getValues("nome")} compra a unidade {getValues("unidade")} por {formatBRL(getValues("valor"))} em{" "}
            {getValues("parcelas")} parcelas.
          </Typography>
        ) : null}

        <ButtonGroup align="between">
          <Button variant="outline" disabled={ativa === 0} onClick={() => setAtiva((i) => i - 1)}>
            Voltar
          </Button>
          {etapa?.id === "revisao" ? (
            <Button type="submit" loading={formState.isSubmitting}>
              Registrar venda
            </Button>
          ) : (
            <Button onClick={avancar}>Continuar</Button>
          )}
        </ButtonGroup>
      </Stack>
      </form>
      </Card>
    </PageLayout>
  )
}
```

`Card` aceita `headingLevel` de 1 a 6 (abaixo do `PageLayout`, 2 ou mais): o `h1` da página vem do `PageLayout`, que também leva o avatar de um registro (`avatar`).

## 5. Configurações

Preferências com efeito imediato: `Switch` e `SegmentedControl`, cada mudança salva e confirmada.

```tsx
import * as React from "react"
import { Card, PageLayout, SegmentedControl, Separator, Stack, Switch, toast } from "@amfernandesinc/ui"

type Preferencias = { emailNovoLead: boolean; resumoDiario: boolean; tema: "claro" | "escuro" | "sistema" }

export function PreferenciasPage({
  inicial,
  salvar,
}: {
  inicial: Preferencias
  salvar: (p: Preferencias) => Promise<void>
}) {
  const [prefs, setPrefs] = React.useState(inicial)
  const mudar = async <K extends keyof Preferencias>(chave: K, valor: Preferencias[K]) => {
    const anterior = prefs
    const proximo = { ...prefs, [chave]: valor }
    setPrefs(proximo)
    try {
      await salvar(proximo)
      toast.success("Preferência salva.")
    } catch {
      setPrefs(anterior)
      toast.error("Não foi possível salvar. Tente de novo.")
    }
  }

  return (
    <PageLayout title="Preferências" width="narrow">
      <Card title="Notificações" headingLevel={2}>
        <Stack>
          <Switch
            label="E-mail a cada novo lead"
            description="Enviado na hora, para o corretor responsável."
            checked={prefs.emailNovoLead}
            onCheckedChange={(v) => mudar("emailNovoLead", v)}
          />
          <Separator />
          <Switch
            label="Resumo diário"
            description="Às 8h, com os leads e visitas do dia."
            checked={prefs.resumoDiario}
            onCheckedChange={(v) => mudar("resumoDiario", v)}
          />
        </Stack>
      </Card>
      <Card title="Aparência" headingLevel={2}>
        <SegmentedControl
          label="Tema"
          labelPosition="up"
          value={prefs.tema}
          onValueChange={(v) => mudar("tema", v as Preferencias["tema"])}
          options={[
            { value: "claro", label: "Claro" },
            { value: "escuro", label: "Escuro" },
            { value: "sistema", label: "Sistema" },
          ]}
        />
      </Card>
    </PageLayout>
  )
}
```
